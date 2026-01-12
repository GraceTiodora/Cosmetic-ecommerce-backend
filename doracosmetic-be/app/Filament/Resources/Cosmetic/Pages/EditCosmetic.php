<?php

namespace App\Filament\Resources\Cosmetic\Pages;

use App\Filament\Resources\Cosmetic\CosmeticResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditCosmetic extends EditRecord
{
    protected static string $resource = CosmeticResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
