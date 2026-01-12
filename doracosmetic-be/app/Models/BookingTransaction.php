<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BookingTransaction extends Model
{
    use SoftDeletes;
    
    protected $fillable = [
        'booking_trx_id',
        'name',
        'phone',
        'email',
        'quantity',
        'proof',
        'post_code',
        'city',
        'address',
        'sub_total_amount',
        'total_amount',
        'total_tax_amount',
        'discount_amount',
        'discount_code',
        'is_paid',
    ];
    
    protected static function boot()
    {
        parent::boot();
        
        static::creating(function ($model) {
            if (empty($model->booking_trx_id)) {
                $model->booking_trx_id = $model->generateUniqueTrxId();
            }
        });
    }
    
    public function generateUniqueTrxId()
    {
        $prefix = 'Dora';
        do {
            $randomString = $prefix . mt_rand(100000, 999999);
        } while (self::where('booking_trx_id', $randomString)->exists());
        
        return $randomString;
    }
    
    public function transactionDetails(): HasMany
    {
        return $this->hasMany(TransactionDetails::class);
    }
}

