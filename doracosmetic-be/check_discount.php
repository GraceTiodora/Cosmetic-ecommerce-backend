<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

echo "=== Checking Discount Codes ===" . PHP_EOL . PHP_EOL;

$count = DB::table('discount_codes')->count();
echo "Total discount codes: " . $count . PHP_EOL . PHP_EOL;

if ($count > 0) {
    $codes = DB::table('discount_codes')->get();
    foreach ($codes as $code) {
        echo "Code: " . $code->code . PHP_EOL;
        echo "Type: " . $code->type . PHP_EOL;
        echo "Amount: " . $code->amount . PHP_EOL;
        echo "Min Purchase: " . $code->minimum_purchase . PHP_EOL;
        echo "Active: " . ($code->is_active ? 'Yes' : 'No') . PHP_EOL;
        echo "---" . PHP_EOL;
    }
} else {
    echo "No discount codes found! Run: php artisan db:seed --class=DiscountCodeSeeder" . PHP_EOL;
}
