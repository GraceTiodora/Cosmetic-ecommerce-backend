<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class DiscountCode extends Model
{
    protected $fillable = [
        'code',
        'description',
        'type',
        'amount',
        'minimum_purchase',
        'max_uses',
        'used_count',
        'start_date',
        'end_date',
        'is_active',
    ];

    protected $casts = [
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'is_active' => 'boolean',
        'amount' => 'decimal:2',
        'minimum_purchase' => 'decimal:2',
    ];

    /**
     * Check if discount code is valid
     */
    public function isValid($subtotal = 0): array
    {
        // Check if active
        if (!$this->is_active) {
            return ['valid' => false, 'message' => 'Kode diskon tidak aktif'];
        }

        // Check start date
        if ($this->start_date && Carbon::now()->lt($this->start_date)) {
            return ['valid' => false, 'message' => 'Kode diskon belum aktif'];
        }

        // Check end date
        if ($this->end_date && Carbon::now()->gt($this->end_date)) {
            return ['valid' => false, 'message' => 'Kode diskon sudah kadaluarsa'];
        }

        // Check max uses
        if ($this->max_uses && $this->used_count >= $this->max_uses) {
            return ['valid' => false, 'message' => 'Kode diskon sudah mencapai batas penggunaan'];
        }

        // Check minimum purchase
        if ($subtotal < $this->minimum_purchase) {
            return ['valid' => false, 'message' => 'Minimum pembelian Rp ' . number_format($this->minimum_purchase, 0, ',', '.')];
        }

        return ['valid' => true, 'message' => 'Kode diskon valid'];
    }

    /**
     * Calculate discount amount
     */
    public function calculateDiscount($subtotal): float
    {
        if ($this->type === 'percentage') {
            return ($subtotal * $this->amount) / 100;
        }
        
        return min($this->amount, $subtotal);
    }

    /**
     * Increment used count
     */
    public function incrementUsedCount()
    {
        $this->increment('used_count');
    }
}
