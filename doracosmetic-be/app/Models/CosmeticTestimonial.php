<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Casts\Attribute;

class CosmeticTestimonial extends Model
{
    use SoftDeletes;
    protected $fillable = [
        'name',
        'message',
        'photo',
        'rating',
        'cosmetic_id',
    ];

    protected $appends = ['photo_url'];

    public function photoUrl(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->photo ? (
                str_contains($this->photo, '/') 
                    ? asset('storage/' . $this->photo)
                    : asset('storage/testimonials/' . $this->photo)
            ) : null,
        );
    }

    public function cosmetic(): BelongsTo
    {
        return $this->belongsTo(Cosmetic::class, cosmestic_id);
    }
}
