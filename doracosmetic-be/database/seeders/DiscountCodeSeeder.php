<?php

namespace Database\Seeders;

use App\Models\DiscountCode;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class DiscountCodeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $discountCodes = [
            [
                'code' => 'WELCOME10',
                'description' => 'Diskon 10% untuk pelanggan baru',
                'type' => 'percentage',
                'amount' => 10,
                'minimum_purchase' => 100000,
                'max_uses' => 100,
                'start_date' => Carbon::now(),
                'end_date' => Carbon::now()->addMonths(3),
                'is_active' => true,
            ],
            [
                'code' => 'NEWYEAR2026',
                'description' => 'Diskon Tahun Baru 2026 - 15%',
                'type' => 'percentage',
                'amount' => 15,
                'minimum_purchase' => 200000,
                'max_uses' => 50,
                'start_date' => Carbon::now(),
                'end_date' => Carbon::parse('2026-01-31'),
                'is_active' => true,
            ],
            [
                'code' => 'DORA50K',
                'description' => 'Potongan Rp 50.000',
                'type' => 'fixed',
                'amount' => 50000,
                'minimum_purchase' => 300000,
                'max_uses' => 200,
                'start_date' => Carbon::now(),
                'end_date' => Carbon::now()->addMonths(6),
                'is_active' => true,
            ],
            [
                'code' => 'BEAUTY20',
                'description' => 'Diskon 20% untuk semua produk',
                'type' => 'percentage',
                'amount' => 20,
                'minimum_purchase' => 500000,
                'max_uses' => null,
                'start_date' => Carbon::now(),
                'end_date' => null,
                'is_active' => true,
            ],
            [
                'code' => 'FREESHIP',
                'description' => 'Gratis Ongkir - Potongan Rp 25.000',
                'type' => 'fixed',
                'amount' => 25000,
                'minimum_purchase' => 150000,
                'max_uses' => null,
                'start_date' => Carbon::now(),
                'end_date' => Carbon::now()->addYear(),
                'is_active' => true,
            ],
            [
                'code' => 'FLASH30',
                'description' => 'Flash Sale - Diskon 30%',
                'type' => 'percentage',
                'amount' => 30,
                'minimum_purchase' => 400000,
                'max_uses' => 30,
                'start_date' => Carbon::now(),
                'end_date' => Carbon::now()->addDays(7),
                'is_active' => true,
            ],
        ];

        foreach ($discountCodes as $code) {
            DiscountCode::create($code);
        }
    }
}
