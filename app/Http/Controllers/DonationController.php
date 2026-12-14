<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use App\Models\Campaign;
use App\Models\DonationAccount;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Storage;
use App\Models\User;
use App\Notifications\DonationProofSubmitted;
use App\Notifications\DonationProofReceived;

class DonationController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'campaign_id' => 'required|exists:campaigns,id',
            'beneficiary_target_id' => 'nullable|integer|exists:beneficiary_targets,id',

            'donor.name' => 'required|string|max:120',
            'donor.email' => 'nullable|email|max:190',
            'donor.phone' => 'nullable|string|max:30',

            'donation_amount' => 'required|integer|min:5000|max:100000000',
            'operational_support' => 'nullable|integer|min:0|max:10000000',

            'is_anonymous' => 'required|boolean',
            'message' => 'nullable|string|max:500',

            'payment_method' => 'required|in:bank_transfer,qris,ewallet',
            'donation_account_id' => 'required|uuid|exists:donation_accounts,id',
        ]);

        // Pastikan kampanye tersedia.
        $campaign = Campaign::whereKey($data['campaign_id'])
            ->whereIn('status', ['published', 'active'])
            ->firstOrFail();

        // Pastikan target penerima terhubung dengan kampanye.
        if (!empty($data['beneficiary_target_id'])) {
            $targetExists = $campaign->beneficiaryTargets()
                ->where(
                    'beneficiary_targets.id',
                    $data['beneficiary_target_id']
                )
                ->where('beneficiary_targets.is_active', true)
                ->exists();

            if (!$targetExists) {
                throw ValidationException::withMessages([
                    'beneficiary_target_id' =>
                        'Target penerima tidak tersedia atau tidak terhubung dengan kampanye ini.',
                ]);
            }
        }

        $donation = DB::transaction(function () use ($data, $campaign, $request) {

            // Pastikan rekening yang dipilih masih aktif.
            $account = DonationAccount::whereKey(
                $data['donation_account_id']
            )
                ->where('is_active', true)
                ->lockForUpdate()
                ->first();

            if (!$account) {
                throw ValidationException::withMessages([
                    'donation_account_id' =>
                        'Rekening yang dipilih sudah tidak tersedia. Silakan pilih rekening lain.',
                ]);
            }
            if ($account->payment_method !== $data['payment_method']) {
                throw ValidationException::withMessages([
                    'donation_account_id' =>
                        'Metode pembayaran tidak sesuai dengan tujuan pembayaran yang dipilih.',
                ]);
            }
            // Buat kode donasi unik.
            $donationCode = 'SB-' . now()->format('Ymd') . '-' .
                strtoupper(Str::random(8));

            // Hitung total pembayaran.
            $totalAmount = $data['donation_amount'] +
                ($data['operational_support'] ?? 0);

            // Simpan data donasi beserta snapshot rekening.
            $donation = Donation::create([
                'donation_code' => $donationCode,
                'campaign_id' => $campaign->id,
                'beneficiary_target_id' =>
                    $data['beneficiary_target_id'] ?? null,

                'donor_name' => $data['donor']['name'],
                'donor_email' => $data['donor']['email'] ?? null,
                'donor_phone' => $data['donor']['phone'] ?? null,

                'donation_amount' => $data['donation_amount'],
                'operational_support' =>
                    $data['operational_support'] ?? 0,

                'is_anonymous' => $data['is_anonymous'],
                'message' => $data['message'] ?? null,

                'payment_status' => 'pending',
                'user_id' => $request->user()->id,

                // Rekening tujuan transfer.
                'donation_account_id' => $account->id,
                'bank_name' => $account->bank_name,
                'bank_account_number' => $account->account_number,
                'bank_account_holder' => $account->account_holder,
            ]);

            // Catat transaksi transfer bank manual.
            DB::table('payment_transactions')->insert([
                'id' => (string) Str::uuid(),
                'donation_id' => $donation->id,
                'provider' => 'manual_' . $data['payment_method'],
                'order_id' => $donationCode,
                'gross_amount' => $totalAmount,
                'gateway_fee' => 0,
                'status' => 'pending',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return $donation;
        });

        // Kembalikan informasi rekening untuk halaman sukses.
        return response()->json([
            'success' => true,
            'data' => [
                'donation_code' => $donation->donation_code,

                'total_amount' =>
                    $donation->donation_amount +
                    $donation->operational_support,

                'payment_status' => 'pending',
                'payment_method' => $data['payment_method'],

                'bank_account' => [
                    'bank_name' => $donation->bank_name,
                    'account_number' =>
                        $donation->bank_account_number,
                    'account_holder' =>
                        $donation->bank_account_holder,
                ],
            ],
        ], 201);
    }

    public function uploadProof(Request $request)
    {
        $user = $request->user();
    
        if (!$user || $user->role?->name !== 'pensedekah') {
            abort(403, 'Anda tidak memiliki akses untuk mengunggah bukti pembayaran.');
        }
    
        $data = $request->validate([
            'campaign_id' => 'required|exists:campaigns,id',
            'beneficiary_target_id' => 'nullable|integer|exists:beneficiary_targets,id',
    
            'donor.name' => 'required|string|max:120',
            'donor.email' => 'nullable|email|max:190',
            'donor.phone' => 'nullable|string|max:30',
    
            'donation_amount' => 'required|integer|min:5000|max:100000000',
            'operational_support' => 'nullable|integer|min:0|max:10000000',
    
            'is_anonymous' => 'required|boolean',
            'message' => 'nullable|string|max:500',
    
            'payment_method' => 'required|in:bank_transfer,qris,ewallet',
            'donation_account_id' => 'required|uuid|exists:donation_accounts,id',
    
            'proof' => 'required|image|mimes:jpg,jpeg,png|max:2048',
        ], [
            'proof.required' => 'Bukti pembayaran wajib diunggah.',
            'proof.image' => 'File harus berupa gambar.',
            'proof.mimes' => 'Format bukti pembayaran harus JPG, JPEG, atau PNG.',
            'proof.max' => 'Ukuran bukti Pembayaran maksimal 2 MB.',
        ]);
    
        $campaign = Campaign::whereKey($data['campaign_id'])
            ->whereIn('status', ['published', 'active'])
            ->firstOrFail();
    
        if (!empty($data['beneficiary_target_id'])) {
            $targetExists = $campaign->beneficiaryTargets()
                ->where('beneficiary_targets.id', $data['beneficiary_target_id'])
                ->where('beneficiary_targets.is_active', true)
                ->exists();
    
            if (!$targetExists) {
                throw ValidationException::withMessages([
                    'beneficiary_target_id' =>
                        'Target penerima tidak tersedia atau tidak terhubung dengan kampanye ini.',
                ]);
            }
        }
    
        $newPath = null;
    
        try {
            $donation = DB::transaction(function () use (
                $data,
                $campaign,
                $user,
                &$newPath
            ) {
                // Pastikan rekening masih aktif.
                $account = DonationAccount::whereKey(
                    $data['donation_account_id']
                )
                    ->where('is_active', true)
                    ->lockForUpdate()
                    ->first();
    
                if (!$account) {
                    throw ValidationException::withMessages([
                        'donation_account_id' =>
                            'Rekening yang dipilih sudah tidak tersedia. Silakan pilih rekening lain.',
                    ]);
                }
                if ($account->payment_method !== $data['payment_method']) {
                    throw ValidationException::withMessages([
                        'donation_account_id' =>
                            'Metode pembayaran tidak sesuai dengan tujuan pembayaran yang dipilih.',
                    ]);
                }
                // Simpan foto bukti transfer secara privat.
                $newPath = Storage::disk('local')->putFile(
                    'donation-proofs',
                    $data['proof']
                );
    
                if (!$newPath) {
                    throw new \RuntimeException(
                        'Gagal menyimpan bukti pembayaran.'
                    );
                }
    
                // Buat kode donasi unik.
                $donationCode = 'SB-' . now()->format('Ymd') . '-' .
                    strtoupper(Str::random(8));
    
                $operationalSupport = $data['operational_support'] ?? 0;
    
                $totalAmount = $data['donation_amount'] +
                    $operationalSupport;
    
                // Buat data donasi setelah bukti berhasil diterima.
                $donation = Donation::create([
                    'donation_code' => $donationCode,
                    'campaign_id' => $campaign->id,
                    'beneficiary_target_id' =>
                        $data['beneficiary_target_id'] ?? null,
    
                    'donor_name' => $data['donor']['name'],
                    'donor_email' => $data['donor']['email'] ?? null,
                    'donor_phone' => $data['donor']['phone'] ?? null,
    
                    'donation_amount' => $data['donation_amount'],
                    'operational_support' => $operationalSupport,
    
                    'is_anonymous' => $data['is_anonymous'],
                    'message' => $data['message'] ?? null,
    
                    'payment_status' => 'pending',
                    'user_id' => $user->id,
    
                    'donation_account_id' => $account->id,
                    'bank_name' => $account->bank_name,
                    'bank_account_number' => $account->account_number,
                    'bank_account_holder' => $account->account_holder,
    
                    'transfer_proof' => $newPath,
                    'proof_status' => 'pending',
                    'proof_uploaded_at' => now(),
                ]);
    
                // Buat transaksi pembayaran yang terhubung dengan donasi.
                DB::table('payment_transactions')->insert([
                    'id' => (string) Str::uuid(),
                    'donation_id' => $donation->id,
                    'provider' => 'manual_' . $data['payment_method'],
                    'order_id' => $donationCode,
                    'gross_amount' => $totalAmount,
                    'gateway_fee' => 0,
                    'status' => 'pending',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
    
                return $donation;
            });
            // Kirim notifikasi kepada Pensedekah yang mengunggah bukti.
            try {
                $user->notify(
                    new DonationProofReceived($donation)
                );
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::error(
                    'Gagal mengirim notifikasi bukti pembayaran kepada Pensedekah: ' .
                    $e->getMessage()
                );
            }
                    // Kirim notifikasi kepada seluruh Superadmin.
        try {
            $superadmins = User::whereHas('role', function ($query) {
                $query->where('name', 'superadmin');
            })->get();

            foreach ($superadmins as $superadmin) {
                $superadmin->notify(
                    new DonationProofSubmitted(
                        $donation,
                        $data['payment_method']
                    )
                );
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error(
                'Gagal mengirim notifikasi bukti pembayaran: ' . $e->getMessage()
            );
        }
        
            return response()->json([
                'success' => true,
                'message' => 'Bukti pembayaran berhasil dikirim. Donasi menunggu verifikasi admin.',
                'data' => [
                    'donation_code' => $donation->donation_code,
                    'payment_status' => $donation->payment_status,
                    'proof_status' => $donation->proof_status,
                    'proof_uploaded_at' => $donation->proof_uploaded_at,
                ],
            ], 201);
    
        } catch (\Throwable $e) {
            // Hapus file jika penyimpanan transaksi gagal.
            if ($newPath && Storage::disk('local')->exists($newPath)) {
                Storage::disk('local')->delete($newPath);
            }
    
            throw $e;
        }
    }
    public function resubmitProof(Request $request, string $code)
{
    $user = $request->user();

    $data = $request->validate([
        'proof' => 'required|image|mimes:jpg,jpeg,png|max:2048',
    ], [
        'proof.required' => 'Bukti pembayaran wajib diunggah.',
        'proof.image' => 'File harus berupa gambar.',
        'proof.mimes' => 'Format bukti harus JPG, JPEG, atau PNG.',
        'proof.max' => 'Ukuran bukti maksimal 2 MB.',
    ]);

    $donation = Donation::where('donation_code', $code)
        ->where('user_id', $user->id)
        ->where('is_simulated', false)
        ->where('proof_status', 'rejected')
        ->where('payment_status', 'pending')
        ->firstOrFail();

    $newPath = Storage::disk('local')->putFile(
        'donation-proofs',
        $data['proof']
    );

    if (!$newPath) {
        throw new \RuntimeException('Gagal menyimpan bukti pembayaran.');
    }

    try {
        $oldPath = DB::transaction(function () use ($donation, $newPath) {
            $lockedDonation = Donation::whereKey($donation->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (
                $lockedDonation->proof_status !== 'rejected' ||
                $lockedDonation->payment_status !== 'pending'
            ) {
                throw ValidationException::withMessages([
                    'proof' => 'Donasi ini tidak dapat mengunggah ulang bukti.',
                ]);
            }

            $oldPath = $lockedDonation->transfer_proof;

            $lockedDonation->update([
                'transfer_proof' => $newPath,
                'proof_status' => 'pending',
                'proof_uploaded_at' => now(),
                'verified_by' => null,
                'verified_at' => null,
                'verification_note' => null,
            ]);

            return $oldPath;
        });

        if ($oldPath && Storage::disk('local')->exists($oldPath)) {
            Storage::disk('local')->delete($oldPath);
        }
        // Kirim notifikasi bukti pembayaran ulang kepada seluruh Superadmin.
        try {
            $payment = DB::table('payment_transactions')
                ->where('donation_id', $donation->id)
                ->orderByDesc('created_at')
                ->first(['provider']);

            $paymentMethod = str_replace(
                'manual_',
                '',
                $payment->provider ?? 'manual_bank_transfer'
            );

            $donation->refresh();

            $superadmins = User::whereHas('role', function ($query) {
                $query->where('name', 'superadmin');
            })->get();

            foreach ($superadmins as $superadmin) {
                $superadmin->notify(
                    new DonationProofSubmitted(
                        $donation,
                        $paymentMethod
                    )
                );
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error(
                'Gagal mengirim notifikasi bukti pembayaran ulang: ' .
                $e->getMessage()
            );
        }
        return response()->json([
            'success' => true,
            'message' => 'Bukti pembayaran berhasil diunggah ulang.',
            'data' => [
                'donation_code' => $donation->donation_code,
                'proof_status' => 'pending',
            ],
        ]);
    } catch (\Throwable $e) {
        if (Storage::disk('local')->exists($newPath)) {
            Storage::disk('local')->delete($newPath);
        }

        throw $e;
    }
}
    public function status(string $code)
    {
        $donation = Donation::where('donation_code', $code)
            ->firstOrFail();

        return response()->json([
            'donation_code' => $donation->donation_code,
            'payment_status' => $donation->payment_status,
        ]);
    }
}
