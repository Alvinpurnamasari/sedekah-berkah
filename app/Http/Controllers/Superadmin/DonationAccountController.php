<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\DonationAccount;
use App\Models\Donation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class DonationAccountController extends Controller
{
    /**
     * Menampilkan seluruh tujuan pembayaran.
     */
    public function index(Request $request)
    {
        $query = DonationAccount::query();

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('bank_name', 'like', "%{$search}%")
                    ->orWhere('account_number', 'like', "%{$search}%")
                    ->orWhere('account_holder', 'like', "%{$search}%")
                    ->orWhere('provider_name', 'like', "%{$search}%")
                    ->orWhere('payment_method', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where(
                'is_active',
                $request->status === 'active'
            );
        }

        if ($request->filled('payment_method')) {
            $query->where(
                'payment_method',
                $request->payment_method
            );
        }

        $accounts = $query
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Superadmin/DonationAccounts/Index', [
            'accounts' => $accounts,
            'filters' => $request->only(
                'search',
                'status',
                'payment_method'
            ),
        ]);
    }

    /**
     * Form tambah tujuan pembayaran.
     */
    public function create()
    {
        return Inertia::render('Superadmin/DonationAccounts/Form', [
            'account' => null,
        ]);
    }

    /**
     * Menyimpan tujuan pembayaran baru.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'payment_method' => [
                'required',
                'in:bank_transfer,qris,ewallet',
            ],

            'bank_name' => [
                'nullable',
                'required_if:payment_method,bank_transfer',
                'string',
                'max:100',
            ],

            'account_number' => [
                'nullable',
                'required_if:payment_method,bank_transfer,ewallet',
                'string',
                'max:50',
            ],

            'account_holder' => [
                'nullable',
                'required_if:payment_method,bank_transfer,ewallet',
                'string',
                'max:150',
            ],

            'provider_name' => [
                'nullable',
                'required_if:payment_method,ewallet',
                'string',
                'max:100',
            ],

            'qr_image' => [
                'required_if:payment_method,qris',
                'nullable',
                'image',
                'mimes:jpg,jpeg,png',
                'max:2048',
            ],

            'description' => [
                'nullable',
                'string',
                'max:2000',
            ],

            'is_active' => [
                'nullable',
                'boolean',
            ],
        ]);

        $data = $this->normalizePaymentData($data);

        $data['is_active'] = $request->boolean('is_active', true);

        if ($request->hasFile('qr_image')) {
            $data['qr_image'] = $request->file('qr_image')
                ->store('donation-qris', 'public');
        }

        try {
            DB::transaction(function () use ($data, $request) {
                $account = DonationAccount::create($data);

                $this->writeAudit(
                    $request,
                    'donation_account_created',
                    $account,
                    $account->only([
                        'payment_method',
                        'provider_name',
                        'bank_name',
                        'account_number',
                        'account_holder',
                        'qr_image',
                        'is_active',
                    ])
                );
            });
        } catch (\Throwable $e) {
            if (!empty($data['qr_image'])) {
                Storage::disk('public')->delete($data['qr_image']);
            }

            throw $e;
        }

        return redirect()
            ->route('superadmin.donation-accounts.index')
            ->with('success', 'Tujuan pembayaran berhasil ditambahkan.');
    }

    /**
     * Form edit tujuan pembayaran.
     */
    public function edit(string $id)
    {
        $account = DonationAccount::findOrFail($id);

        return Inertia::render('Superadmin/DonationAccounts/Form', [
            'account' => $account,
        ]);
    }

    /**
     * Memperbarui tujuan pembayaran.
     */
    public function update(Request $request, string $id)
    {
        $account = DonationAccount::findOrFail($id);

        $data = $request->validate([
            'payment_method' => [
                'required',
                'in:bank_transfer,qris,ewallet',
            ],

            'bank_name' => [
                'nullable',
                'required_if:payment_method,bank_transfer',
                'string',
                'max:100',
            ],

            'account_number' => [
                'nullable',
                'required_if:payment_method,bank_transfer',
                'string',
                'max:50',
            ],

            'account_holder' => [
                'nullable',
                'required_if:payment_method,bank_transfer',
                'string',
                'max:150',
            ],

            'provider_name' => [
                'nullable',
                'required_if:payment_method,ewallet',
                'string',
                'max:100',
            ],

            'qr_image' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png',
                'max:2048',
            ],

            'description' => [
                'nullable',
                'string',
                'max:2000',
            ],

            'is_active' => [
                'required',
                'boolean',
            ],
        ]);

        if (
            $data['payment_method'] === 'qris'
            && !$request->hasFile('qr_image')
            && !$account->qr_image
        ) {
            throw ValidationException::withMessages([
                'qr_image' => 'Gambar QRIS wajib diunggah.',
            ]);
        }

        $data = $this->normalizePaymentData($data);

        $oldQrImage = $account->qr_image;
        $newQrImage = null;

        if ($request->hasFile('qr_image')) {
            $newQrImage = $request->file('qr_image')
                ->store('donation-qris', 'public');

            $data['qr_image'] = $newQrImage;
        } elseif ($data['payment_method'] !== 'qris') {
            $data['qr_image'] = null;
        }

        try {
            DB::transaction(function () use (
                $account,
                $data,
                $request
            ) {
                $before = $account->only([
                    'payment_method',
                    'provider_name',
                    'bank_name',
                    'account_number',
                    'account_holder',
                    'qr_image',
                    'description',
                    'is_active',
                ]);

                $account->update($data);

                $this->writeAudit(
                    $request,
                    'donation_account_updated',
                    $account,
                    [
                        'before' => $before,
                        'after' => $account->only([
                            'payment_method',
                            'provider_name',
                            'bank_name',
                            'account_number',
                            'account_holder',
                            'qr_image',
                            'description',
                            'is_active',
                        ]),
                    ]
                );
            });
        } catch (\Throwable $e) {
            if ($newQrImage) {
                Storage::disk('public')->delete($newQrImage);
            }

            throw $e;
        }

        if (
            $oldQrImage
            && $oldQrImage !== $account->qr_image
        ) {
            Storage::disk('public')->delete($oldQrImage);
        }

        return redirect()
            ->route('superadmin.donation-accounts.index')
            ->with('success', 'Tujuan pembayaran berhasil diperbarui.');
    }

    /**
     * Mengosongkan kolom yang tidak relevan dengan metode pembayaran.
     */
    private function normalizePaymentData(array $data): array
{
    $method = $data['payment_method'];

    // Bank name hanya digunakan untuk transfer bank.
    if ($method !== 'bank_transfer') {
        $data['bank_name'] = null;
    }

    // Nomor akun dan pemilik tetap disimpan untuk E-Wallet.
    if ($method === 'qris') {
        $data['account_number'] = null;
        $data['account_holder'] = null;
    }

    // Provider hanya digunakan untuk E-Wallet.
    if ($method !== 'ewallet') {
        $data['provider_name'] = null;
    }

    // Gambar hanya digunakan untuk QRIS.
    if ($method !== 'qris' && !isset($data['qr_image'])) {
        $data['qr_image'] = null;
    }

    return $data;
}

    /**
     * Mengaktifkan atau menonaktifkan tujuan pembayaran.
     */
    public function toggleStatus(Request $request, string $id)
    {
        $account = DonationAccount::findOrFail($id);

        DB::transaction(function () use ($account, $request) {
            $oldStatus = $account->is_active;

            $account->update([
                'is_active' => !$oldStatus,
            ]);

            $this->writeAudit(
                $request,
                $account->is_active
                    ? 'donation_account_activated'
                    : 'donation_account_deactivated',
                $account,
                [
                    'payment_method' => $account->payment_method,
                    'provider_name' => $account->provider_name,
                    'bank_name' => $account->bank_name,
                    'old_status' => $oldStatus,
                    'new_status' => $account->is_active,
                ]
            );
        });

        return redirect()
            ->route('superadmin.donation-accounts.index')
            ->with('success', 'Status tujuan pembayaran berhasil diperbarui.');
    }

    /**
     * Menghapus tujuan pembayaran.
     */
    public function destroy(Request $request, string $id)
    {
        $result = DB::transaction(function () use ($request, $id) {
            $account = DonationAccount::whereKey($id)
                ->lockForUpdate()
                ->firstOrFail();

            $hasDonations = Donation::where(
                'donation_account_id',
                $account->id
            )->exists();

            if ($hasDonations) {
                return false;
            }

            $metadata = $account->only([
                'payment_method',
                'provider_name',
                'bank_name',
                'account_number',
                'account_holder',
                'qr_image',
                'is_active',
            ]);

            $this->writeAudit(
                $request,
                'donation_account_deleted',
                $account,
                $metadata
            );

            $account->delete();

            return $metadata;
        });

        if (!$result) {
            return redirect()
                ->route('superadmin.donation-accounts.index')
                ->with(
                    'error',
                    'Tujuan pembayaran tidak dapat dihapus karena sudah digunakan dalam transaksi donasi. Silakan nonaktifkan.'
                );
        }

        if (!empty($result['qr_image'])) {
            Storage::disk('public')->delete($result['qr_image']);
        }

        return redirect()
            ->route('superadmin.donation-accounts.index')
            ->with('success', 'Tujuan pembayaran berhasil dihapus.');
    }

    /**
     * Mencatat aktivitas ke Audit Log.
     */
    private function writeAudit(
        Request $request,
        string $action,
        DonationAccount $account,
        array $metadata
    ): void {
        DB::table('audit_logs')->insert([
            'user_id' => $request->user()->id,
            'action' => $action,
            'entity_type' => 'donation_account',
            'entity_id' => $account->id,
            'metadata' => json_encode($metadata),
            'ip_address' => $request->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
