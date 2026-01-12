<?php

namespace App\Filament\Resources\Cosmetic\Pages;

use App\Filament\Resources\Cosmetic\CosmeticResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListCosmetic extends ListRecords
{
    protected static string $resource = CosmeticResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
