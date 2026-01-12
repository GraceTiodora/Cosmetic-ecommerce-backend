<?php

namespace App\Filament\Resources\BookingTransaction\Pages;

use App\Filament\Resources\BookingTransaction\BookingTransactionResource;
use App\Models\Cosmetic;
use Filament\Actions\EditAction;
use Filament\Forms;
use Filament\Resources\Pages\ViewRecord;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Wizard;
use Filament\Schemas\Components\Wizard\Step;
use Filament\Schemas\Schema;

class ViewBookingTransaction extends ViewRecord
{
    protected static string $resource = BookingTransactionResource::class;

    protected function getHeaderActions(): array
    {
        return [
            EditAction::make(),
        ];
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->schema([
                Wizard::make($this->getSteps())
                    ->contained(false),
            ]);
    }

    protected function getSteps(): array
    {
        return [
            Step::make('Product and Price')
                ->description('Add your product items')
                ->icon('heroicon-o-shopping-bag')
                ->schema([
                    Forms\Components\Repeater::make('transactionDetails')
                        ->relationship('transactionDetails')
                        ->schema([
                            Forms\Components\Select::make('cosmetic_id')
                                ->relationship('cosmetic', 'name')
                                ->disabled()
                                ->label('Select Product')
                                ->columnSpan(2),
                            Forms\Components\TextInput::make('price')
                                ->numeric()
                                ->disabled()
                                ->label('Price')
                                ->prefix('Rp'),
                            Forms\Components\TextInput::make('quantity')
                                ->integer()
                                ->disabled()
                                ->label('Quantity'),
                        ])
                        ->columns(4)
                        ->label('Choose Products')
                        ->columnSpanFull()
                        ->disabled()
                        ->addable(false)
                        ->deletable(false)
                        ->reorderable(false),
                    
                    Section::make('Order Summary')
                        ->schema([
                            Forms\Components\TextInput::make('sub_total_amount')
                                ->label('Sub Total Amount')
                                ->numeric()
                                ->disabled()
                                ->prefix('Rp'),
                            Forms\Components\TextInput::make('total_tax_amount')
                                ->label('Total Tax (11%)')
                                ->numeric()
                                ->disabled()
                                ->prefix('Rp'),
                            Forms\Components\TextInput::make('total_amount')
                                ->label('Total Amount')
                                ->numeric()
                                ->disabled()
                                ->prefix('Rp')
                                ->extraAttributes(['class' => 'font-bold']),
                            Forms\Components\TextInput::make('quantity')
                                ->label('Total Quantity')
                                ->numeric()
                                ->disabled()
                                ->suffix('items'),
                        ])
                        ->columns(4)
                        ->columnSpanFull(),
                ])
                ->columns(1),
            
            Step::make('Customer Information')
                ->description('For our marketing')
                ->icon('heroicon-o-user')
                ->schema([
                    Forms\Components\TextInput::make('name')
                        ->disabled()
                        ->label('Full Name'),
                    Forms\Components\TextInput::make('phone')
                        ->disabled()
                        ->label('Phone Number')
                        ->prefix('+62'),
                    Forms\Components\TextInput::make('email')
                        ->disabled()
                        ->label('Email Address')
                        ->columnSpanFull(),
                ])
                ->columns(2),
            
            Step::make('Delivery Information')
                ->description('Put your correct address')
                ->icon('heroicon-o-truck')
                ->schema([
                    Forms\Components\Textarea::make('address')
                        ->disabled()
                        ->label('Complete Address')
                        ->rows(3)
                        ->columnSpanFull(),
                    Forms\Components\TextInput::make('city')
                        ->disabled()
                        ->label('City'),
                    Forms\Components\TextInput::make('post_code')
                        ->disabled()
                        ->label('Postal Code'),
                ])
                ->columns(2),
            
            Step::make('Payment Information')
                ->description('Review your payment')
                ->icon('heroicon-o-credit-card')
                ->schema([
                    Forms\Components\TextInput::make('booking_trx_id')
                        ->label('Booking trx id')
                        ->disabled()
                        ->columnSpanFull(),
                    
                    Forms\Components\Toggle::make('is_paid')
                        ->label('Apakah sudah membayar?')
                        ->disabled()
                        ->inline(false)
                        ->columnSpanFull(),
                    
                    Forms\Components\FileUpload::make('proof')
                        ->label('Proof')
                        ->image()
                        ->disabled()
                        ->columnSpanFull(),
                ])
                ->columns(1),
        ];
    }
}
