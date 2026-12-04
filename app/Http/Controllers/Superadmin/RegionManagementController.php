<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\Region;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class RegionManagementController extends Controller
{
    public function index()
    {
        $regions = Region::withCount(['users', 'distributions'])
            ->orderBy('name')
            ->get();

        return Inertia::render('Superadmin/Regions/Index', [
            'regions' => $regions,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:regions,name'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        Region::create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'is_active' => true,
        ]);

        return back()->with('success', 'Wilayah berhasil ditambahkan.');
    }

    public function update(Request $request, string $id)
    {
        $region = Region::findOrFail($id);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('regions', 'name')->ignore($region->id),
            ],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $region->update($validated);

        return back()->with('success', 'Wilayah berhasil diperbarui.');
    }

    public function toggleStatus(string $id)
    {
        $region = Region::findOrFail($id);

        $region->update([
            'is_active' => !$region->is_active,
        ]);

        return back()->with('success', 'Status wilayah berhasil diperbarui.');
    }
}
