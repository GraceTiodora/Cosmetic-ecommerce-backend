<?php

namespace App\Http\Controllers;

use App\Models\DiscountCode;
use Illuminate\Http\Request;

class DiscountCodeController extends Controller
{
    /**
     * Validate and apply discount code
     */
    public function apply(Request $request)
    {
        // Log untuk debugging
        \Log::info('Discount Code Request', [
            'code' => $request->code,
            'subtotal' => $request->subtotal,
            'total' => $request->total,
            'all_data' => $request->all()
        ]);

        // Terima 'subtotal' atau 'total' (untuk kompatibilitas dengan frontend)
        $request->validate([
            'code' => 'required|string',
        ]);

        // Frontend bisa kirim 'subtotal' atau 'total'
        $subtotal = $request->subtotal ?? $request->total ?? 0;
        
        if ($subtotal <= 0) {
            return response()->json([
                'success' => false,
                'message' => 'Subtotal atau total harus diisi dan lebih dari 0',
            ], 400);
        }

        $code = strtoupper(trim($request->code));

        // Find discount code
        $discountCode = DiscountCode::where('code', $code)->first();

        if (!$discountCode) {
            return response()->json([
                'success' => false,
                'message' => 'Kode diskon tidak valid',
            ], 404);
        }

        // Validate discount code
        $validation = $discountCode->isValid($subtotal);

        if (!$validation['valid']) {
            return response()->json([
                'success' => false,
                'message' => $validation['message'],
            ], 400);
        }

        // Calculate discount
        $discountAmount = $discountCode->calculateDiscount($subtotal);

        return response()->json([
            'success' => true,
            'message' => 'Kode diskon berhasil diterapkan',
            'data' => [
                'code' => $discountCode->code,
                'description' => $discountCode->description,
                'type' => $discountCode->type,
                'amount' => $discountCode->amount,
                'discount_amount' => $discountAmount,
                'subtotal' => $subtotal,
                'total' => max(0, $subtotal - $discountAmount),
            ],
        ]);
    }

    /**
     * Remove discount code
     */
    public function remove(Request $request)
    {
        return response()->json([
            'success' => true,
            'message' => 'Kode diskon berhasil dihapus',
        ]);
    }

    /**
     * Get all active discount codes
     */
    public function index()
    {
        $discountCodes = DiscountCode::where('is_active', true)
            ->where(function ($query) {
                $query->whereNull('end_date')
                    ->orWhere('end_date', '>', now());
            })
            ->where(function ($query) {
                $query->whereNull('start_date')
                    ->orWhere('start_date', '<=', now());
            })
            ->where(function ($query) {
                $query->whereNull('max_uses')
                    ->orWhereRaw('used_count < max_uses');
            })
            ->get();

        return response()->json([
            'success' => true,
            'data' => $discountCodes,
        ]);
    }
}
