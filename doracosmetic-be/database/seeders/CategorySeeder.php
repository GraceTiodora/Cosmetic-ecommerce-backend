<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Skincare',
                'slug' => 'skincare',
                'photo' => null,
            ],
            [
                'name' => 'Makeup',
                'slug' => 'makeup',
                'photo' => null,
            ],
            [
                'name' => 'Face Care',
                'slug' => 'face-care',
                'photo' => null,
            ],
            [
                'name' => 'Body Care',
                'slug' => 'body-care',
                'photo' => null,
            ],
            [
                'name' => 'Hair Care',
                'slug' => 'hair-care',
                'photo' => null,
            ],
            [
                'name' => 'Lip Care',
                'slug' => 'lip-care',
                'photo' => null,
            ],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}
