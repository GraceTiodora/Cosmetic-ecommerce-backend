<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\CosmeticController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\BrandController;
use App\Http\Controllers\Api\BookingTransactionController;
use App\Http\Controllers\DiscountCodeController;


Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');


Route::get('/cosmetic/{cosmetic:slug}',[CosmeticController::class,'show']);
Route::apiResource('/cosmetics',CosmeticController::class);

Route::get('/category/{category:slug}', [CategoryController::class, 'show']);
Route::apiResource('/categories', CategoryController::class);

Route::get('/brand/{brand:slug}', [BrandController::class, 'show']);
Route::apiResource('/brands', BrandController::class);

Route::post('/booking-transaction', [BookingTransactionController::class, 'store']);
Route::post('/check-booking', [BookingTransactionController::class, 'booking_details']);
Route::get('/booking-transaction/{booking_trx_id}', [BookingTransactionController::class, 'show']);

// Discount Code Routes
Route::get('/discount-codes', [DiscountCodeController::class, 'index']);
Route::post('/discount-codes/apply', [DiscountCodeController::class, 'apply']);
Route::post('/discount-codes/remove', [DiscountCodeController::class, 'remove']);

// Alias untuk frontend yang menggunakan nama validate-discount
Route::post('/validate-discount', [DiscountCodeController::class, 'apply']);
