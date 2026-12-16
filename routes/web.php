<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\CampaignController;
use App\Http\Controllers\Superadmin\UserManagementController;
use App\Http\Controllers\Superadmin\CampaignManagementController;
use App\Http\Controllers\Superadmin\FinanceController;
use App\Http\Controllers\Superadmin\AllocationController;
use App\Http\Controllers\Superadmin\AuditLogController;
use App\Http\Controllers\Superadmin\TransactionController;
use App\Http\Controllers\Superadmin\DistributionController;
use App\Http\Controllers\Admin\DistributionController as AdminDistributionController;
use App\Http\Controllers\PublicTransparencyController;
use App\Http\Controllers\Superadmin\ReportController;
use App\Http\Controllers\Admin\CampaignController as AdminCampaignController;
use App\Http\Controllers\Admin\TransactionController as AdminTransactionController;
use App\Http\Controllers\Admin\DocumentationController;
use App\Http\Controllers\Superadmin\SettingsController;
use App\Http\Controllers\Superadmin\GatewayFeeController;
use App\Http\Controllers\Pensedekah\DashboardController;
use App\Http\Controllers\DonationController;
use App\Http\Controllers\DistributionDocumentController;
use App\Http\Controllers\PublicStoryController;
use App\Http\Controllers\Admin\GoodnessStoryController;
use App\Http\Controllers\Superadmin\RegionManagementController;
use App\Http\Controllers\Admin\BeneficiaryTargetController as AdminBeneficiaryTargetController;
use App\Http\Controllers\Superadmin\BeneficiaryTargetController as SuperadminBeneficiaryTargetController;
use App\Http\Controllers\Superadmin\GoodnessStoryController as SuperadminGoodnessStoryController;
use App\Http\Controllers\Superadmin\CampaignCategoryController;
use App\Http\Controllers\AccountProfileController;

// Profil Admin
Route::middleware(['auth', 'role:admin'])
    ->prefix('admin/profil')
    ->name('admin.profile.')
    ->group(function () {
        Route::get('/', [AccountProfileController::class, 'edit'])
            ->name('edit');

        Route::put('/', [AccountProfileController::class, 'update'])
            ->name('update');

        Route::put('/password', [AccountProfileController::class, 'updatePassword'])
            ->name('password');
    });

// Profil Superadmin
Route::middleware(['auth', 'role:superadmin'])
    ->prefix('superadmin/profil')
    ->name('superadmin.profile.')
    ->group(function () {
        Route::get('/', [AccountProfileController::class, 'edit'])
            ->name('edit');

        Route::put('/', [AccountProfileController::class, 'update'])
            ->name('update');

        Route::put('/password', [AccountProfileController::class, 'updatePassword'])
            ->name('password');
    });
    
Route::get('/', function () {
    // Total sedekah dari donasi nyata yang sudah dibayar.
    $totalSedekah = (int) DB::table('donations')
        ->where('payment_status', 'paid')
        ->where('is_simulated', false)
        ->selectRaw('COALESCE(SUM(donation_amount + operational_support), 0) as total')
        ->value('total');

    // Penyaluran yang selesai, disetujui, dan sudah dipublikasikan.
    $distributions = DB::table('distributions')
        ->where('status', 'completed')
        ->where('report_status', 'approved')
        ->where('is_published', true)
        ->where('is_simulated', false);

    $totalDisalurkan = (int) (clone $distributions)->sum('total_cost');
    $totalPenerima = (int) (clone $distributions)->sum('actual_quantity');

    // Menghitung donatur unik dari donasi nyata yang sudah dibayar.
    $totalPensedekah = (int) DB::table('donations')
        ->where('payment_status', 'paid')
        ->where('is_simulated', false)
        ->selectRaw("
            COUNT(DISTINCT COALESCE(
                user_id,
                NULLIF(donor_email, ''),
                NULLIF(donor_phone, ''),
                donation_code
            )) as total
        ")
        ->value('total');

    // Ambil penyaluran yang sudah selesai, disetujui, dan dipublikasikan.
    $publishedDistributions = DB::table('distributions')
        ->where('status', 'completed')
        ->where('report_status', 'approved')
        ->where('is_published', true)
        ->where('is_simulated', false)
        ->get(['id', 'campaign_id', 'total_cost']);

    $reportIds = $publishedDistributions->pluck('id');

    $campaignIds = $publishedDistributions
        ->pluck('campaign_id')
        ->filter()
        ->unique()
        ->values();

    // Total dana penyaluran.
    $distributedTotal = (int) $publishedDistributions->sum('total_cost');

    // Pengeluaran tambahan yang sudah disetujui.
    $additionalExpenseTotal = (int) DB::table('expenses')
        ->whereIn('campaign_id', $campaignIds)
        ->whereNull('distribution_id')
        ->where('expense_type', 'additional')
        ->where('approval_status', 'approved')
        ->where('is_simulated', false)
        ->sum('amount');

    // Total penggunaan dana.
    $totalUse = $distributedTotal + $additionalExpenseTotal;

    // Sisa dana tidak boleh ditampilkan negatif.
    $remainingTotal = max(0, $totalSedekah - $totalUse);

    // Dukungan operasional dari donasi berhasil.
    $operationalSupportTotal = (int) DB::table('donations')
        ->where('payment_status', 'paid')
        ->where('is_simulated', false)
        ->sum('operational_support');

        // Data kampanye untuk halaman utama.
        $campaigns = DB::table('campaigns')
            ->leftJoin(
                'campaign_categories',
                'campaigns.category_id',
                '=',
                'campaign_categories.id'
            )
            ->select(
                'campaigns.id',
                'campaigns.title',
                'campaigns.slug',
                'campaigns.description',
                'campaigns.image',
                'campaigns.target_amount',
                'campaigns.target_beneficiaries',
                'campaigns.location',
                'campaigns.status',
                'campaign_categories.name as category_name'
            )
            ->selectSub(function ($query) {
                $query->from('donations')
                    ->selectRaw('COALESCE(SUM(donation_amount), 0)')
                    ->whereColumn('donations.campaign_id', 'campaigns.id')
                    ->where('donations.payment_status', 'paid')
                    ->where('donations.is_simulated', false);
            }, 'collected_amount')
            ->selectSub(function ($query) {
                $query->from('donations')
                    ->selectRaw('COUNT(*)')
                    ->whereColumn('donations.campaign_id', 'campaigns.id')
                    ->where('donations.payment_status', 'paid')
                    ->where('donations.is_simulated', false);
            }, 'donation_count')
            ->whereIn('campaigns.status', ['published', 'active'])
            ->orderByDesc('campaigns.created_at')
            ->limit(3)
            ->get();


        
    $programSettings = DB::table('settings')
    ->where('setting_group', 'homepage')
    ->pluck('setting_value', 'setting_key');

    $programCategories = DB::table('campaign_categories')
    ->join(
        'campaigns',
        'campaigns.category_id',
        '=',
        'campaign_categories.id'
    )
    ->whereIn('campaigns.status', ['published', 'active'])
    ->select(
        'campaign_categories.id',
        'campaign_categories.name'
    )
    ->selectRaw('MIN(campaigns.description) as default_description')
    ->groupBy(
        'campaign_categories.id',
        'campaign_categories.name'
    )
    ->get()
    ->map(function ($category) use ($programSettings) {
        $prefix = "program_{$category->id}_";

        $isActive = $programSettings->get(
            $prefix . 'is_active',
            '1'
        ) === '1';

        return [
            'id' => $category->id,
            'name' => $programSettings->get(
                $prefix . 'title',
                $category->name
            ),
            'description' => $programSettings->get(
                $prefix . 'description',
                $category->default_description ?? ''
            ),
            'image_path' => $programSettings->get(
                $prefix . 'image',
                null
            ),
            'sort_order' => (int) $programSettings->get(
                $prefix . 'sort_order',
                999
            ),
            'is_active' => $isActive,
        ];
    })
    ->filter(fn ($category) => $category['is_active'])
    ->sortBy('sort_order')
    ->take(3)
    ->values();

    $stories = \App\Models\GoodnessStory::query()
    ->where('status', 'published')
    ->whereNotNull('published_at')
    ->with(['distribution', 'documents'])
    ->orderByDesc('published_at')
    ->take(2)
    ->get()
    ->map(function ($story) {
        return [
            'id' => $story->id,
            'title' => $story->title,
            'content' => $story->content,
            'published_at' => $story->published_at,
            'distribution' => $story->distribution ? [
                'location' => $story->distribution->location,
            ] : null,
        ];
    });
    $documentationPhotos = \Illuminate\Support\Facades\DB::table('distribution_documents')
    ->join(
        'distributions',
        'distribution_documents.distribution_id',
        '=',
        'distributions.id'
    )
    ->leftJoin(
        'campaigns',
        'distributions.campaign_id',
        '=',
        'campaigns.id'
    )
    ->where('distribution_documents.is_public', true)
    ->where('distributions.status', 'completed')
    ->where('distributions.report_status', 'approved')
    ->where('distributions.is_published', true)
    ->where('distribution_documents.file_type', 'photo')
    ->orderByDesc('distribution_documents.created_at')
    ->take(6)
    ->select(
        'distribution_documents.id',
        'distribution_documents.caption',
        'campaigns.title as program_title'
    )
    ->get()
    ->map(function ($document) {
        return [
            'id' => $document->id,
            'caption' => $document->caption,
            'program_title' => $document->program_title,
            'url' => route('documents.public', $document->id),
        ];
    })
    ->values();
        return Inertia::render('Public/Home', [
            'campaigns' => $campaigns,
            'stats' => [
                'totalSedekah' => $totalSedekah,
                'totalDisalurkan' => $totalDisalurkan,
                'totalPenerima' => $totalPenerima,
                'totalPensedekah' => $totalPensedekah,
                
            ],

            'transparency' => [
                'donationTotal' => $totalSedekah,
                'totalUse' => $totalUse,
                'remainingTotal' => $remainingTotal,
                'operationalSupportTotal' => $operationalSupportTotal,
            ],

            'programCategories' => $programCategories,
            'stories' => $stories,
            'documentationPhotos' => $documentationPhotos,
        ]);
    })->name('home');


Route::get('/program', function () {
    $campaigns = DB::table('campaigns')
        ->leftJoin(
            'campaign_categories',
            'campaigns.category_id',
            '=',
            'campaign_categories.id'
        )
        ->select(
            'campaigns.id',
            'campaigns.title',
            'campaigns.slug',
            'campaigns.description',
            'campaigns.image',
            'campaigns.target_amount',
            'campaigns.target_beneficiaries',
            'campaigns.location',
            'campaigns.status',
            'campaign_categories.name as category_name'
        )
        ->selectSub(function ($query) {
            $query->from('donations')
                ->selectRaw('COALESCE(SUM(donation_amount), 0)')
                ->whereColumn('donations.campaign_id', 'campaigns.id')
                ->where('donations.payment_status', 'paid')
                ->where('donations.is_simulated', false);
        }, 'collected_amount')
        ->selectSub(function ($query) {
            $query->from('donations')
                ->selectRaw('COUNT(*)')
                ->whereColumn('donations.campaign_id', 'campaigns.id')
                ->where('donations.payment_status', 'paid')
                ->where('donations.is_simulated', false);
        }, 'donation_count')
        ->selectSub(function ($query) {
            $query->from('donations')
                ->join(
                    'beneficiary_targets',
                    'donations.beneficiary_target_id',
                    '=',
                    'beneficiary_targets.id'
                )
                ->selectRaw(
                    "GROUP_CONCAT(DISTINCT beneficiary_targets.name SEPARATOR '||')"
                )
                ->whereColumn('donations.campaign_id', 'campaigns.id')
                ->where('donations.payment_status', 'paid')
                ->where('donations.is_simulated', false);
        }, 'beneficiary_names')
        ->whereIn('campaigns.status', ['published', 'active'])
        ->orderByDesc('campaigns.created_at')
        ->get()
        ->map(function ($campaign) {
            $campaign->beneficiary_names = $campaign->beneficiary_names
                ? explode('||', $campaign->beneficiary_names)
                : [];

            return $campaign;
        });

    return Inertia::render('Public/Programs', [
        'campaigns' => $campaigns,
    ]);
})->name('programs.index');

Route::get('/program/{slug}', [CampaignController::class, 'show'])
    ->name('programs.show');


    Route::get('/checkout/{slug}', function ($slug) {
        $donationAccounts = DB::table('donation_accounts')
        ->where('is_active', true)
        ->orderBy('payment_method')
        ->orderBy('provider_name')
        ->orderBy('bank_name')
        ->get([
            'id',
            'payment_method',
            'provider_name',
            'bank_name',
            'account_number',
            'account_holder',
            'description',
            'qr_image',
        ]);
    
        return Inertia::render('Public/Checkout', [
            'slug' => $slug,
            'donationAccounts' => $donationAccounts,
        ]);
    })->name('checkout.show');
    

Route::get('/transparansi', [
    \App\Http\Controllers\PublicTransparencyController::class,
    'index',
])->name('transparency');

Route::get('/cerita-kebaikan', [PublicStoryController::class, 'index'])
    ->name('stories.index');

Route::get('/cerita-kebaikan/dokumentasi/{documentId}', [
    PublicStoryController::class,
    'showDocument'
])->name('public.stories.documents.show');

Route::get('/cerita-kebaikan/{id}', [
    PublicStoryController::class,
    'show'
])->name('stories.show');

Route::get('/tentang', function () {
    return Inertia::render('Public/About');
})->name('about');

Route::get('/dokumentasi/{id}', [
    DistributionDocumentController::class,
    'showPublic',
])->name('documents.public');


// Halaman login dan pendaftaran
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])
        ->name('login');

    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:5,1')
        ->name('login.store');

    Route::get('/daftar', [AuthController::class, 'showRegister'])
        ->name('register');

    Route::post('/daftar', [AuthController::class, 'register'])
        ->middleware('throttle:5,1')
        ->name('register.store');
});

// Halaman yang hanya bisa diakses setelah login
Route::middleware('auth')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout'])
        ->name('logout');

            // Notifikasi untuk semua role
    Route::get('/notifications', [
        \App\Http\Controllers\NotificationController::class,
        'index'
    ])->name('notifications.index');

    Route::patch('/notifications/{id}/read', [
        \App\Http\Controllers\NotificationController::class,
        'markAsRead'
    ])->name('notifications.read');

    Route::patch('/notifications/read-all', [
        \App\Http\Controllers\NotificationController::class,
        'markAllAsRead'
    ])->name('notifications.read-all');
    
    // Pensedekah
    Route::middleware('role:pensedekah')->group(function () {

        // Membuat transaksi donasi (wajib login Pensedekah)
        Route::post('/api/v1/donations', [
            \App\Http\Controllers\DonationController::class,
            'store'
        ])
            ->middleware('throttle:10,1')
            ->name('pensedekah.donations.store');

        // Upload bukti transfer (hanya pemilik donasi)
        Route::post('/api/v1/donations/proof', [
            \App\Http\Controllers\DonationController::class,
            'uploadProof'
        ])
            ->middleware('throttle:5,1')
            ->name('pensedekah.donations.upload-proof');
        
        Route::post('/api/v1/donations/{code}/proof/resubmit', [
                \App\Http\Controllers\DonationController::class,
                'resubmitProof'
            ])
                ->middleware('throttle:5,1')
                ->name('pensedekah.donations.resubmit-proof');
        // Dashboard Pensedekah
        Route::get('/akun', [DashboardController::class, 'index'])
            ->name('pensedekah.dashboard');

        // Riwayat donasi
        Route::get('/akun/donasi', [
            \App\Http\Controllers\Pensedekah\DonationController::class,
            'index'
        ])->name('pensedekah.donations.index');

        // Detail donasi
        Route::get('/akun/donasi/{code}', [
            \App\Http\Controllers\Pensedekah\DonationController::class,
            'show'
        ])->name('pensedekah.donations.show');

        // Lihat bukti donasi
        Route::get('/akun/donasi/{code}/bukti', [
            \App\Http\Controllers\Pensedekah\DonationController::class,
            'proof'
        ])->name('pensedekah.donations.proof');


        // Profil Saya - menampilkan data profil
        Route::get('/akun/profil', [
            \App\Http\Controllers\Pensedekah\ProfileController::class,
            'edit'
        ])->name('pensedekah.profile.edit');

        // Memperbarui data profil
        Route::put('/akun/profil', [
            \App\Http\Controllers\Pensedekah\ProfileController::class,
            'update'
        ])->name('pensedekah.profile.update');

        // Mengubah password
        Route::put('/akun/profil/password', [
            \App\Http\Controllers\Pensedekah\ProfileController::class,
            'updatePassword'
        ])->name('pensedekah.profile.password');

        // Program & Kampanye
        Route::get('/akun/program', [
            \App\Http\Controllers\Pensedekah\ProgramController::class,
            'index'
        ])->name('pensedekah.programs.index');

        // Laporan penyaluran
        Route::get('/akun/penyaluran', [
            \App\Http\Controllers\Pensedekah\DistributionReportController::class,
            'index'
        ])->name('pensedekah.reports.index');

        // Tracking penyaluran sedekah
        Route::get('/akun/tracking', [
            \App\Http\Controllers\Pensedekah\TrackingController::class,
            'index'
        ])->name('pensedekah.tracking.index');

        // Dokumentasi penyaluran
        Route::get('/akun/dokumentasi', [
            \App\Http\Controllers\Pensedekah\DocumentationController::class,
            'index'
        ])->name('pensedekah.documentation.index');
    });


    Route::get('/admin', function () {
       
$adminId = auth()->id();
$regionId = auth()->user()->region_id;

$summary = [
    'activeCampaigns' => 0,
    'verifiedFunds' => 0,
    'successfulDonations' => 0,
    'distributionSchedules' => 0,
    'pendingReports' => 0,
    'pendingExpenses' => 0,
];

if ($regionId) {
    // Kampanye aktif berdasarkan wilayah Admin.
    $summary['activeCampaigns'] = DB::table('campaigns')
        ->where('region_id', $regionId)
        ->where('status', 'published')
        ->count();

    // Dana dan donasi berhasil berdasarkan wilayah kampanye.
    $donationsQuery = DB::table('donations')
        ->join('campaigns', 'donations.campaign_id', '=', 'campaigns.id')
        ->where('campaigns.region_id', $regionId)
        ->where('donations.payment_status', 'paid')
        ->where('donations.is_simulated', false);

    $summary['verifiedFunds'] = (clone $donationsQuery)
        ->sum(DB::raw('donations.donation_amount + donations.operational_support'));

    $summary['successfulDonations'] = $donationsQuery->count();

    // Jadwal penyaluran berdasarkan wilayah.
    $summary['distributionSchedules'] = DB::table('distributions')
        ->where('region_id', $regionId)
        ->where('status', 'planned')
        ->where('is_simulated', false)
        ->count();

    // Laporan menunggu persetujuan berdasarkan wilayah.
    $summary['pendingReports'] = DB::table('distributions')
        ->where('region_id', $regionId)
        ->where('report_status', 'pending')
        ->where('is_simulated', false)
        ->count();

    // Pengeluaran menunggu persetujuan berdasarkan wilayah.
    $summary['pendingExpenses'] = DB::table('expenses')
        ->where('region_id', $regionId)
        ->where('approval_status', 'pending')
        ->where('is_simulated', false)
        ->count();
}

    
        // Aktivitas hanya milik Admin yang sedang login.
        $recentActivities = DB::table('audit_logs')
            ->leftJoin('users', 'audit_logs.user_id', '=', 'users.id')
            ->where('audit_logs.user_id', $adminId)
            ->select(
                'audit_logs.action',
                'audit_logs.entity_type',
                'audit_logs.created_at',
                'users.name as user_name'
            )
            ->latest('audit_logs.created_at')
            ->limit(6)
            ->get();
    
        return Inertia::render('Admin/Dashboard', [
            'summary' => $summary,
            'recentActivities' => $recentActivities,
        ]);
    })->middleware('role:admin')->name('admin.dashboard');
    
// Manajemen Program Admin
Route::middleware('role:admin')
    ->prefix('admin/program')
    ->name('admin.campaigns.')
    ->group(function () {

        Route::get('/', [AdminCampaignController::class, 'index'])
            ->name('index');

        Route::get('/tambah', [AdminCampaignController::class, 'create'])
            ->name('create');

        Route::post('/', [AdminCampaignController::class, 'store'])
            ->name('store');

        Route::get('/{id}/edit', [AdminCampaignController::class, 'edit'])
            ->name('edit');

        Route::put('/{id}', [AdminCampaignController::class, 'update'])
            ->name('update');

        Route::get('/{id}', [AdminCampaignController::class, 'show'])
            ->name('show');

            Route::post('/{id}/ajukan-persetujuan', [
                AdminCampaignController::class,
                'submitForApproval'
            ])->name('submit-approval');
    });

    Route::middleware('role:admin')
    ->prefix('admin/target-penerima')
    ->name('admin.beneficiaries.')
    ->group(function () {
        Route::get('/', [AdminBeneficiaryTargetController::class, 'index'])
            ->name('index');

        Route::post('/', [AdminBeneficiaryTargetController::class, 'store'])
            ->name('store');

        Route::put('/{id}', [AdminBeneficiaryTargetController::class, 'update'])
            ->name('update');

        Route::patch('/{id}/status', [AdminBeneficiaryTargetController::class, 'toggleStatus'])
            ->name('status');
    });
    Route::middleware('role:admin')
    ->prefix('admin/transaksi')
    ->name('admin.transactions.')
    ->group(function () {
        Route::get('/', [AdminTransactionController::class, 'index'])
            ->name('index');

        Route::get('/{id}', [AdminTransactionController::class, 'show'])
            ->name('show');
    });
        // Pengajuan pengeluaran oleh Admin
        Route::get('/admin/pengeluaran', [
            \App\Http\Controllers\Admin\ExpenseController::class,
            'index'
        ])->middleware('role:admin')->name('admin.expenses.index');
    
        Route::post('/admin/pengeluaran', [
            \App\Http\Controllers\Admin\ExpenseController::class,
            'store'
        ])->middleware('role:admin')->name('admin.expenses.store');

        // Pencatatan pembayaran pengeluaran oleh Admin
        Route::post('/admin/pengeluaran/{id}/bayar', [
            \App\Http\Controllers\Admin\ExpenseController::class,
            'recordPayment'
        ])->middleware('role:admin')->name('admin.expenses.payment');

        // Melihat bukti pembayaran pengeluaran
        Route::get('/admin/pengeluaran/{id}/bukti-pembayaran', [
            \App\Http\Controllers\Admin\ExpenseController::class,
            'paymentProof'
        ])->middleware('role:admin')->name('admin.expenses.payment-proof');

        // Penyaluran dana oleh Admin
        Route::middleware('role:admin')
        ->prefix('admin/penyaluran')
        ->name('admin.distributions.')
        ->group(function () {

            Route::get('/', [AdminDistributionController::class, 'index'])
                ->name('index');

            Route::get('/tambah', [AdminDistributionController::class, 'create'])
                ->name('create');
            
            Route::post('/', [AdminDistributionController::class, 'store'])
                ->name('store');
            
            Route::post('/{id}/ajukan-anggaran', [AdminDistributionController::class, 'submitBudget'])
                ->name('submit-budget');
            Route::get('/{id}', [AdminDistributionController::class, 'show'])
                ->name('show');

            Route::post('/{id}/realisasi', [AdminDistributionController::class, 'saveRealization'])
                ->name('realization');

            Route::post('/{id}/dokumentasi', [AdminDistributionController::class, 'uploadDocument'])
                ->name('documents.store');

            Route::delete('/{id}/dokumentasi/{documentId}', [AdminDistributionController::class, 'deleteDocument'])
                ->name('documents.delete');

            Route::post('/{id}/ajukan-laporan', [AdminDistributionController::class, 'submitReport'])
                ->name('submit-report');
            
            Route::get('/dokumentasi/{documentId}', [
                    DistributionDocumentController::class,
                    'showAdmin',
                ])->name('documents.show');

        });
        Route::middleware('role:admin')
        ->prefix('admin/cerita-kebaikan')
        ->name('admin.stories.')
        ->group(function () {
            Route::get('/', [GoodnessStoryController::class, 'index'])->name('index');
            Route::get('/tambah', [GoodnessStoryController::class, 'create'])->name('create');
            Route::post('/', [GoodnessStoryController::class, 'store'])->name('store');
            Route::get('/{id}/edit', [GoodnessStoryController::class, 'edit'])->name('edit');
            Route::put('/{id}', [GoodnessStoryController::class, 'update'])->name('update');
            Route::delete('/{id}', [GoodnessStoryController::class, 'destroy'])->name('destroy');
            Route::get('/dokumentasi/{documentId}', [
                GoodnessStoryController::class,
                'showDocument'
            ])->name('documents.show');
        });
        // Dokumentasi kegiatan Admin
        Route::middleware('role:admin')
            ->get('/admin/dokumentasi', [
                DocumentationController::class,
                'index'
            ])
            ->name('admin.documentation.index');

        // Laporan kegiatan Admin
        Route::middleware('role:admin')
            ->get('/admin/laporan-kegiatan', [
                \App\Http\Controllers\Admin\ReportController::class,
                'index'
            ])
            ->name('admin.reports.index');
            

    Route::get('/superadmin', function () {

        // Total dana masuk dari donasi yang sudah dibayar
       
        // Total dana masuk dari donasi riil seluruh wilayah
        $totalDanaMasuk = DB::table('donations')
            ->where('payment_status', 'paid')
            ->where('is_simulated', false)
            ->sum(DB::raw('donation_amount + operational_support'));

        // Total dana yang sudah disalurkan seluruh wilayah
        $danaDisalurkan = DB::table('distributions')
            ->where('status', 'completed')
            ->where('is_simulated', false)
            ->sum('total_cost');

        // Dana yang belum disalurkan
        // Selisih dana masuk dengan dana yang sudah disalurkan
        $danaBelumDisalurkan = $totalDanaMasuk - $danaDisalurkan;

        // Total donatur unik seluruh wilayah
        $totalDonatur = DB::table('donations')
            ->where('payment_status', 'paid')
            ->where('is_simulated', false)
            ->selectRaw("
                COUNT(DISTINCT COALESCE(
                    user_id,
                    NULLIF(donor_email, ''),
                    NULLIF(donor_phone, ''),
                    donation_code
                )) as total
            ")
            ->value('total');

        // Total transaksi berhasil seluruh wilayah
        $transaksiBerhasil = DB::table('donations')
            ->where('payment_status', 'paid')
            ->where('is_simulated', false)
            ->count();

        // Pengeluaran menunggu persetujuan seluruh wilayah
        $menungguPersetujuan = DB::table('expenses')
            ->where('approval_status', 'pending')
            ->where('is_simulated', false)
            ->count();

        // Lima aktivitas terbaru untuk Dashboard Superadmin
        $latestActivities = DB::table('audit_logs')
        ->leftJoin('users', 'audit_logs.user_id', '=', 'users.id')
        ->select(
            'audit_logs.id',
            'audit_logs.action',
            'audit_logs.entity_type',
            'audit_logs.metadata',
            'audit_logs.created_at',
            'users.name as user_name'
        )
        ->orderByDesc('audit_logs.created_at')
        ->limit(5)
        ->get()
        ->map(function ($activity) {
            $activity->metadata = json_decode(
                $activity->metadata ?? '{}',
                true
            ) ?: [];

            $activity->created_at = \Carbon\Carbon::parse(
                $activity->created_at
            )->format('d M Y, H:i');

            return $activity;
        });

        return Inertia::render('Superadmin/Dashboard', [
            'stats' => [
                'totalDanaMasuk' => (int) $totalDanaMasuk,
                'danaDisalurkan' => (int) $danaDisalurkan,
                'danaBelumDisalurkan' => (int) $danaBelumDisalurkan,
                'totalDonatur' => (int) $totalDonatur,
                'transaksiBerhasil' => (int) $transaksiBerhasil,
                'menungguPersetujuan' => (int) $menungguPersetujuan,
            ],
            'latestActivities' => $latestActivities,
        ]);
    
    })->middleware('role:superadmin')->name('superadmin.dashboard');
    
Route::middleware('role:superadmin')->prefix('superadmin')->name('superadmin.')->group(function () {

    Route::get('/pengguna', [UserManagementController::class, 'index'])
        ->name('users.index');

    Route::post('/pengguna', [UserManagementController::class, 'store'])
        ->name('users.store');

    Route::put('/pengguna/{id}', [UserManagementController::class, 'update'])
        ->name('users.update');

    Route::patch('/pengguna/{id}/status', [UserManagementController::class, 'toggleStatus'])
        ->name('users.status');

    Route::put('/pengguna/{id}/password', [UserManagementController::class, 'resetPassword'])
        ->name('users.password');

    Route::delete('/pengguna/{id}', [UserManagementController::class, 'destroy'])
        ->name('users.destroy');

    Route::get('/program', [CampaignManagementController::class, 'index'])
        ->name('campaigns.index');
    
    Route::get('/program/tambah', [CampaignManagementController::class, 'create'])
        ->name('campaigns.create');
    
    Route::post('/program', [CampaignManagementController::class, 'store'])
        ->name('campaigns.store');
        
    Route::get('/program/{id}', [CampaignManagementController::class, 'show'])
        ->name('campaigns.show');

    Route::get('/program/{id}/edit', [CampaignManagementController::class, 'edit'])
        ->name('campaigns.edit');
    
    Route::put('/program/{id}', [CampaignManagementController::class, 'update'])
        ->name('campaigns.update');
    // Persetujuan dan pengelolaan publikasi program
    Route::post('/program/{id}/setujui', [
        CampaignManagementController::class,
        'approve'
    ])->name('campaigns.approve');

    Route::post('/program/{id}/tolak', [
        CampaignManagementController::class,
        'reject'
    ])->name('campaigns.reject');

    Route::post('/program/{id}/nonaktifkan', [
        CampaignManagementController::class,
        'deactivate'
    ])->name('campaigns.deactivate');
        
    Route::delete('/program/{id}', [CampaignManagementController::class, 'destroy'])
        ->name('campaigns.destroy');

    // Manajemen Kategori Program
    Route::get('/kategori-program', [
        CampaignCategoryController::class,
        'index'
    ])->name('campaign-categories.index');

    Route::post('/kategori-program', [
        CampaignCategoryController::class,
        'store'
    ])->name('campaign-categories.store');

    Route::put('/kategori-program/{id}', [
        CampaignCategoryController::class,
        'update'
    ])->name('campaign-categories.update');

    Route::delete('/kategori-program/{id}', [
        CampaignCategoryController::class,
        'destroy'
    ])->name('campaign-categories.destroy');

    Route::get('/keuangan', [FinanceController::class, 'index'])
        ->name('finance.index');

    Route::get('/biaya-payment-gateway', [GatewayFeeController::class, 'index'])
        ->name('gateway-fees.index');

    Route::get('/alokasi-dana', [AllocationController::class, 'index'])
        ->name('allocations.index');
  
    Route::get('/transaksi', [TransactionController::class, 'index'])
        ->name('transactions.index');
       
    Route::get('/transaksi/{id}', [TransactionController::class, 'show'])
        ->name('transactions.show');

    Route::get('/transaksi/{id}/bukti', [TransactionController::class, 'proof'])
        ->name('transactions.proof');

    Route::post('/transaksi/{id}/setujui-bukti', [ TransactionController::class,'approveProof'
        ])->name('transactions.approve-proof');
        
    Route::post('/transaksi/{id}/tolak-bukti', [ TransactionController::class, 'rejectProof'
        ])->name('transactions.reject-proof');

        // Rekonsiliasi transaksi
    Route::get('/rekonsiliasi', [
        \App\Http\Controllers\Superadmin\ReconciliationController::class,
        'index'
    ])->name('reconciliation.index');

    Route::get('/penyaluran', [DistributionController::class, 'index'])
        ->name('distributions.index');

    Route::get('/penyaluran/tambah', [DistributionController::class, 'create'])
        ->name('distributions.create');

    Route::post('/penyaluran', [DistributionController::class, 'store'])
        ->name('distributions.store');

    Route::get('/penyaluran/{id}', [DistributionController::class, 'show'])
        ->name('distributions.show');

    Route::post('/penyaluran/{id}/setujui-anggaran', [
        DistributionController::class,
        'approveBudget'
    ])->name('distributions.approve-budget');
    
    Route::post('/penyaluran/{id}/tolak-anggaran', [
        DistributionController::class,
        'rejectBudget'
    ])->name('distributions.reject-budget');
    
    Route::post('/penyaluran/{id}/minta-revisi-anggaran', [
        DistributionController::class,
        'requestBudgetRevision'
    ])->name('distributions.request-budget-revision');
        
    Route::get('/penyaluran/{id}/edit', [DistributionController::class, 'edit'])
        ->name('distributions.edit');

    Route::post('/penyaluran/{id}/dokumentasi', [DistributionController::class, 'uploadDocument'
        ])->name('distributions.documents.store');

    Route::put('/penyaluran/{id}', [DistributionController::class, 'update'])
        ->name('distributions.update');

    Route::post('/penyaluran/{id}/realisasi', [DistributionController::class, 'saveRealization' ])
        ->name('distributions.realization');
    
    Route::delete('/penyaluran/{id}/dokumentasi/{documentId}', [DistributionController::class, 'deleteDocument']
        )->name('distributions.documents.delete');

    Route::post('/penyaluran/{id}/setujui-laporan', [DistributionController::class, 'approveReport'])
        ->name('distributions.approve-report');

    Route::post('/penyaluran/{id}/minta-revisi', [DistributionController::class, 'requestRevision'])
        ->name('distributions.request-revision');
   
    Route::post('/penyaluran/{id}/publikasikan', [DistributionController::class, 'publish'])
        ->name('distributions.publish');
    
    Route::post('/penyaluran/{id}/sembunyikan', [DistributionController::class, 'unpublish'])
        ->name('distributions.unpublish');
    
        Route::get('/pengeluaran', [
            \App\Http\Controllers\Superadmin\ExpenseApprovalController::class,
            'index'
        ])->name('expenses.index');
        
        Route::post('/pengeluaran/{id}/setujui', [
            \App\Http\Controllers\Superadmin\ExpenseApprovalController::class,
            'approve'
        ])->name('expenses.approve');
        
        Route::post('/pengeluaran/{id}/tolak', [
            \App\Http\Controllers\Superadmin\ExpenseApprovalController::class,
            'reject'
        ])->name('expenses.reject');

        Route::get('/pengeluaran/{id}/bukti-pembayaran', [
            \App\Http\Controllers\Superadmin\ExpenseApprovalController::class,
            'paymentProof'
        ])->name('expenses.payment-proof');

    Route::get('/audit-log', [AuditLogController::class, 'index'])
        ->name('audit.index');

    Route::get('/laporan', [ReportController::class, 'index'])
        ->name('reports.index');

    Route::get('/laporan/pdf', [ReportController::class, 'exportPdf'])
        ->name('reports.pdf');

    Route::get('/laporan/excel', [ReportController::class, 'exportExcel'])
        ->name('reports.excel');

    // Pengelolaan rekening donasi
    Route::get('/rekening-donasi', [
        \App\Http\Controllers\Superadmin\DonationAccountController::class,
        'index'
    ])->name('donation-accounts.index');

    Route::get('/rekening-donasi/tambah', [
        \App\Http\Controllers\Superadmin\DonationAccountController::class,
        'create'
    ])->name('donation-accounts.create');

    Route::post('/rekening-donasi', [
        \App\Http\Controllers\Superadmin\DonationAccountController::class,
        'store'
    ])->name('donation-accounts.store');

    Route::get('/rekening-donasi/{id}/edit', [
        \App\Http\Controllers\Superadmin\DonationAccountController::class,
        'edit'
    ])->name('donation-accounts.edit');

    Route::put('/rekening-donasi/{id}', [
        \App\Http\Controllers\Superadmin\DonationAccountController::class,
        'update'
    ])->name('donation-accounts.update');

    Route::patch('/rekening-donasi/{id}/status', [
        \App\Http\Controllers\Superadmin\DonationAccountController::class,
        'toggleStatus'
    ])->name('donation-accounts.status');

    Route::delete('/rekening-donasi/{id}', [
        \App\Http\Controllers\Superadmin\DonationAccountController::class,
        'destroy'
    ])->name('donation-accounts.destroy');

    Route::get('/pengaturan', [SettingsController::class, 'index'])
        ->name('settings.index');
    
    Route::put('/pengaturan', [SettingsController::class, 'update'])
        ->name('settings.update');

    Route::get('/dokumentasi/{documentId}', [
            DistributionDocumentController::class,
            'showSuperadmin',
        ])->name('documents.show');
        
    Route::patch(
            '/penyaluran/{id}/dokumentasi/{documentId}/visibility',
            [DistributionController::class, 'toggleDocumentVisibility']
        )->name('distributions.documents.visibility');

        // Manajemen Cerita Kebaikan
Route::get('/cerita-kebaikan', [
    SuperadminGoodnessStoryController::class,
    'index'
])->name('stories.index');

Route::get('/cerita-kebaikan/{id}', [
    SuperadminGoodnessStoryController::class,
    'show'
])->name('stories.show');

Route::post('/cerita-kebaikan/{id}/setujui', [
    SuperadminGoodnessStoryController::class,
    'approve'
])->name('stories.approve');

Route::post('/cerita-kebaikan/{id}/tolak', [
    SuperadminGoodnessStoryController::class,
    'reject'
])->name('stories.reject');

Route::post('/cerita-kebaikan/{id}/publikasikan', [
    SuperadminGoodnessStoryController::class,
    'publish'
])->name('stories.publish');

Route::get('/cerita-kebaikan/dokumentasi/{documentId}', [
    SuperadminGoodnessStoryController::class,
    'showDocument'
])->name('stories.documents.show');

     // Manajemen Wilayah
     Route::get('/wilayah', [RegionManagementController::class, 'index'])
     ->name('regions.index');
 
     Route::post('/wilayah', [RegionManagementController::class, 'store'])
     ->name('regions.store');


     Route::put('/wilayah/{id}', [RegionManagementController::class, 'update'])
     ->name('regions.update');
 
     Route::patch('/wilayah/{id}/status', [RegionManagementController::class, 'toggleStatus'])
     ->name('regions.status');

    // Manajemen Target Penerima
        Route::get('/target-penerima', [SuperadminBeneficiaryTargetController::class, 'index'])
        ->name('beneficiaries.index');

        Route::post('/target-penerima', [SuperadminBeneficiaryTargetController::class, 'store'])
        ->name('beneficiaries.store');

        Route::put('/target-penerima/{id}', [SuperadminBeneficiaryTargetController::class, 'update'])
        ->name('beneficiaries.update');

        Route::patch('/target-penerima/{id}/status', [SuperadminBeneficiaryTargetController::class, 'toggleStatus'])
        ->name('beneficiaries.status');
    });

});