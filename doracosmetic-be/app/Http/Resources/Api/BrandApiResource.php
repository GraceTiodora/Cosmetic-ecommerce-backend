<?php

namespace App\Http\Resources\Api;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BrandApiResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $photoUrl = null;
        if ($this->photo) {
            if (str_contains($this->photo, '/')) {
                $photoUrl = asset('storage/' . $this->photo);
            } else {
                $photoUrl = asset('storage/brands/' . $this->photo);
            }
        }

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'photo' => $photoUrl,
            'cosmetics_count' => $this->when($this->cosmetics_count !== null, $this->cosmetics_count),
            'cosmetics' => CosmeticApiResource::collection($this->whenLoaded('cosmetics')),
            'popular_cosmetics' => CosmeticApiResource::collection($this->whenLoaded('popularCosmetics')),
        ];
    }
}
