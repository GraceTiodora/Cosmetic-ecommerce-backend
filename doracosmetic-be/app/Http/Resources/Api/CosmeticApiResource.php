<?php

namespace App\Http\Resources\Api;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CosmeticApiResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $thumbnailUrl = null;
        if ($this->thumbnail) {
            if (str_contains($this->thumbnail, '/')) {
                $thumbnailUrl = asset('storage/' . $this->thumbnail);
            } else {
                $thumbnailUrl = asset('storage/cosmetics/' . $this->thumbnail);
            }
        }

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'thumbnail' => $thumbnailUrl,
            'about' => $this->about,
            'stock' => $this->stock,
            'price' => $this->price,
            'is_popular' => $this->is_popular,
            'category' => new CategoryApiResource($this->whenLoaded('category')),
            'brand' => new BrandApiResource($this->whenLoaded('brand')),
            'benefits' => $this->whenLoaded('benefits'),
            'photos' => $this->whenLoaded('photos'),
            'testimonials' => $this->whenLoaded('testimonials'),
        ];
    }
}
