<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\BeneficiaryTarget;
use App\Models\Region;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class BeneficiaryTargetController extends Controller
{
    public function index(Request $request)
    {
        $query = BeneficiaryTarget::with('region')
            ->withCount('campaigns');

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->status === 'active') {
            $query->where('is_active', true);
        } elseif ($request->status === 'inactive') {
            $query->where('is_active', false);
        }

        return Inertia::render('Superadmin/Beneficiaries/Index', [
            'targets' => $query->latest()->paginate(10)->withQueryString(),
            'regions' => Region::where('is_active', true)->orderBy('name')->get(),
            'filters' => $request->only('search', 'status'),
            'summary' => [
                'total' => BeneficiaryTarget::count(),
                'active' => BeneficiaryTarget::where('is_active', true)->count(),
                'inactive' => BeneficiaryTarget::where('is_active', false)->count(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('beneficiary_targets', 'name')
                    ->where('region_id', $request->region_id),
            ],
            'description' => ['nullable', 'string', 'max:2000'],
            'region_id' => ['nullable', 'uuid', 'exists:regions,id'],
        ]);

        $target = BeneficiaryTarget::create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'region_id' => [
                'nullable',
                'uuid',
                Rule::exists('regions', 'id')->where('is_active', true),
            ],
            'is_active' => true,
        ]);

        $this->writeAuditLog('beneficiary_target_created', $target);

        return back()->with('success', 'Target penerima berhasil ditambahkan.');
    }

    public function update(Request $request, $id)
    {
        $target = BeneficiaryTarget::findOrFail($id);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('beneficiary_targets', 'name')
                    ->where('region_id', $request->region_id)
                    ->ignore($target->id),
            ],
            'description' => ['nullable', 'string', 'max:2000'],
            'region_id' => [
                'nullable',
                'uuid',
                Rule::exists('regions', 'id')->where('is_active', true),
            ],
        ]);

        $target->update($validated);

        $this->writeAuditLog('beneficiary_target_updated', $target);

        return back()->with('success', 'Target penerima berhasil diperbarui.');
    }

    public function toggleStatus($id)
    {
        $target = BeneficiaryTarget::findOrFail($id);

        $target->update([
            'is_active' => !$target->is_active,
        ]);

        $this->writeAuditLog('beneficiary_target_status_changed', $target);

        return back()->with('success', 'Status target penerima berhasil diperbarui.');
    }

    private function writeAuditLog($action, $target)
    {
        DB::table('audit_logs')->insert([
            'user_id' => auth()->id(),
            'action' => $action,
            'entity_type' => 'beneficiary_target',
            'entity_id' => (string) $target->id,
            'metadata' => json_encode([
                'name' => $target->name,
                'region_id' => $target->region_id,
            ]),
            'ip_address' => request()->ip(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
