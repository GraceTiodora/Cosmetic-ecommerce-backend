<?php

namespace App\Filament\Resources\BookingTransaction\Pages;

use App\Filament\Resources\BookingTransaction\BookingTransactionResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListBookingTransaction extends ListRecords
{
    protected static string $resource = BookingTransactionResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
