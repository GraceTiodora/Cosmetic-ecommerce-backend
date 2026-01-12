<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BrandSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $brands = [
            [
                'name' => 'L\'Oréal Paris',
                'slug' => 'loreal-paris',
                'photo' => null,
            ],
            [
                'name' => 'Maybelline',
                'slug' => 'maybelline',
                'photo' => null,
            ],
            [
                'name' => 'Wardah',
                'slug' => 'wardah',
                'photo' => null,
            ],
            [
                'name' => 'Pixy',
                'slug' => 'pixy',
                'photo' => null,
            ],
            [
                'name' => 'Emina',
                'slug' => 'emina',
                'photo' => null,
            ],
            [
                'name' => 'The Body Shop',
                'slug' => 'the-body-shop',
                'photo' => null,
            ],
            [
                'name' => 'Innisfree',
                'slug' => 'innisfree',
                'photo' => null,
            ],
            [
                'name' => 'SKINTIFIC',
                'slug' => 'skintific',
                'photo' => null,
            ],
        ];

        foreach ($brands as $brand) {
            Brand::create($brand);
        }
    }
}
