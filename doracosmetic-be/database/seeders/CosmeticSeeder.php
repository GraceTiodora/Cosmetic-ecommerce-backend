<?php

namespace Database\Seeders;

use App\Models\Cosmetic;
use App\Models\CosmeticBenefit;
use App\Models\CosmeticPhoto;
use App\Models\CosmeticTestimonial;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CosmeticSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // L'Oréal Paris Products
        $product1 = Cosmetic::create([
            'name' => 'L\'Oréal Paris Revitalift Crystal Micro-Essence',
            'slug' => 'loreal-paris-revitalift-crystal-micro-essence',
            'thumbnail' => null,
            'about' => 'Serum wajah yang mengandung Micro-Essence untuk memberikan kulit tampak lebih cerah, kenyal, dan sehat bercahaya. Diperkaya dengan Salicylic Acid untuk membantu mengangkat sel kulit mati.',
            'stock' => 100,
            'price' => 285000,
            'is_popular' => true,
            'category_id' => 1, // Skincare
            'brand_id' => 1, // L'Oréal Paris
        ]);

        CosmeticBenefit::create([
            'cosmetic_id' => $product1->id,
            'name' => 'Mencerahkan Kulit',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product1->id,
            'name' => 'Mengangkat Sel Kulit Mati',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product1->id,
            'name' => 'Melembabkan',
        ]);

        CosmeticPhoto::create([
            'cosmetic_id' => $product1->id,
            'photo' => null,
        ]);
        CosmeticPhoto::create([
            'cosmetic_id' => $product1->id,
            'photo' => null,
        ]);

        // Maybelline Product
        $product2 = Cosmetic::create([
            'name' => 'Maybelline Fit Me Matte + Poreless Foundation',
            'slug' => 'maybelline-fit-me-matte-poreless-foundation',
            'thumbnail' => null,
            'about' => 'Foundation dengan formula ringan yang memberikan hasil akhir matte natural, membantu mengontrol minyak berlebih dan menyamarkan pori-pori. Tersedia dalam berbagai shade untuk kulit Indonesia.',
            'stock' => 150,
            'price' => 129000,
            'is_popular' => true,
            'category_id' => 2, // Makeup
            'brand_id' => 2, // Maybelline
        ]);

        CosmeticBenefit::create([
            'cosmetic_id' => $product2->id,
            'name' => 'Mengontrol Minyak',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product2->id,
            'name' => 'Menyamarkan Pori-pori',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product2->id,
            'name' => 'Tahan Lama',
        ]);

        CosmeticPhoto::create([
            'cosmetic_id' => $product2->id,
            'photo' => null,
        ]);

        // Wardah Product
        $product3 = Cosmetic::create([
            'name' => 'Wardah Lightening Face Serum',
            'slug' => 'wardah-lightening-face-serum',
            'thumbnail' => null,
            'about' => 'Serum pencerah wajah dengan Niacinamide dan Vitamin C yang membantu mencerahkan kulit wajah secara merata. Formula halal dan aman untuk kulit sensitif.',
            'stock' => 200,
            'price' => 65000,
            'is_popular' => true,
            'category_id' => 1, // Skincare
            'brand_id' => 3, // Wardah
        ]);

        CosmeticBenefit::create([
            'cosmetic_id' => $product3->id,
            'name' => 'Mencerahkan Kulit',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product3->id,
            'name' => 'Meratakan Warna Kulit',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product3->id,
            'name' => 'Halal & Aman',
        ]);

        CosmeticPhoto::create([
            'cosmetic_id' => $product3->id,
            'photo' => null,
        ]);
        CosmeticPhoto::create([
            'cosmetic_id' => $product3->id,
            'photo' => null,
        ]);

        // Emina Product
        $product4 = Cosmetic::create([
            'name' => 'Emina Sun Protection SPF 30 PA+++',
            'slug' => 'emina-sun-protection-spf-30',
            'thumbnail' => null,
            'about' => 'Sunscreen dengan SPF 30 PA+++ yang melindungi kulit dari sinar UVA dan UVB. Tekstur ringan, tidak lengket, dan cocok untuk kulit remaja.',
            'stock' => 180,
            'price' => 35000,
            'is_popular' => false,
            'category_id' => 3, // Face Care
            'brand_id' => 5, // Emina
        ]);

        CosmeticBenefit::create([
            'cosmetic_id' => $product4->id,
            'name' => 'Melindungi dari UV',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product4->id,
            'name' => 'Ringan & Tidak Lengket',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product4->id,
            'name' => 'Cocok untuk Remaja',
        ]);

        CosmeticPhoto::create([
            'cosmetic_id' => $product4->id,
            'photo' => null,
        ]);

        // SKINTIFIC Product
        $product5 = Cosmetic::create([
            'name' => 'SKINTIFIC 5X Ceramide Barrier Repair Moisture Gel',
            'slug' => 'skintific-5x-ceramide-barrier-repair',
            'thumbnail' => null,
            'about' => 'Moisturizer dengan 5X Ceramide yang membantu memperbaiki skin barrier dan melembabkan kulit secara intensif. Cocok untuk kulit kering dan sensitif.',
            'stock' => 120,
            'price' => 89000,
            'is_popular' => true,
            'category_id' => 1, // Skincare
            'brand_id' => 8, // SKINTIFIC
        ]);

        CosmeticBenefit::create([
            'cosmetic_id' => $product5->id,
            'name' => 'Memperbaiki Skin Barrier',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product5->id,
            'name' => 'Melembabkan Intensif',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product5->id,
            'name' => 'Cocok Kulit Sensitif',
        ]);

        CosmeticPhoto::create([
            'cosmetic_id' => $product5->id,
            'photo' => null,
        ]);
        CosmeticPhoto::create([
            'cosmetic_id' => $product5->id,
            'photo' => null,
        ]);

        // The Body Shop Product
        $product6 = Cosmetic::create([
            'name' => 'The Body Shop Tea Tree Oil',
            'slug' => 'the-body-shop-tea-tree-oil',
            'thumbnail' => null,
            'about' => 'Tea Tree Oil murni yang membantu mengatasi jerawat dan menenangkan kulit. Dapat digunakan sebagai spot treatment untuk jerawat.',
            'stock' => 80,
            'price' => 199000,
            'is_popular' => false,
            'category_id' => 3, // Face Care
            'brand_id' => 6, // The Body Shop
        ]);

        CosmeticBenefit::create([
            'cosmetic_id' => $product6->id,
            'name' => 'Mengatasi Jerawat',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product6->id,
            'name' => 'Menenangkan Kulit',
        ]);
        CosmeticBenefit::create([
            'cosmetic_id' => $product6->id,
            'name' => '100% Natural',
        ]);

        CosmeticPhoto::create([
            'cosmetic_id' => $product6->id,
            'photo' => null,
        ]);

        // Testimonials for product 1
        CosmeticTestimonial::create([
            'cosmetic_id' => $product1->id,
            'name' => 'Siti Nurhaliza',
            'message' => 'Setelah pakai serum ini selama 2 minggu, kulit wajah saya terasa lebih lembut dan cerah. Sangat recommended!',
            'photo' => null,
            'rating' => '5',
        ]);

        CosmeticTestimonial::create([
            'cosmetic_id' => $product3->id,
            'name' => 'Rina Wijaya',
            'message' => 'Produk halal yang kualitasnya bagus. Kulit saya jadi lebih cerah dan merata dalam 3 minggu pemakaian.',
            'photo' => null,
            'rating' => '5',
        ]);

        CosmeticTestimonial::create([
            'cosmetic_id' => $product5->id,
            'name' => 'Dewi Lestari',
            'message' => 'Moisturizer terbaik untuk kulit sensitif saya. Tidak menimbulkan iritasi dan melembabkan dengan sempurna.',
            'photo' => null,
            'rating' => '5',
        ]);
    }
}
