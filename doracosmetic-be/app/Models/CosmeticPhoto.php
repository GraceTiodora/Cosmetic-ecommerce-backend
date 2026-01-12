<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Casts\Attribute;

class CosmeticPhoto extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'cosmetic_id',
        'photo',
    ];

    protected $appends = ['photo_url'];

    public function photoUrl(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->photo ? (
                str_contains($this->photo, '/') 
                    ? asset('storage/' . $this->photo)
                    : asset('storage/cosmetics/photos/' . $this->photo)
            ) : null,
        );
    }
}
