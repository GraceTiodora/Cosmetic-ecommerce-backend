<?php

namespace App\Filament\Resources\BookingTransaction\Pages;

use App\Filament\Resources\BookingTransaction\BookingTransactionResource;
use App\Models\Cosmetic;
use Filament\Forms;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Wizard\Step;
use Filament\Resources\Pages\CreateRecord;

class CreateBookingTransaction extends CreateRecord
{
    use CreateRecord\Concerns\HasWizard;

    protected static string $resource = BookingTransactionResource::class;

    public static function updateTotals($get, $set): void
    {
        $selectedCosmetics = collect($get('transactionDetails'))->filter(fn($item)
        => !empty($item['cosmetic_id']) && !empty($item['quantity']));

        $prices = Cosmetic::find($selectedCosmetics->pluck('cosmetic_id'))->pluck('price', 'id');

        $subtotal = $selectedCosmetics->reduce(function ($subtotal, $item) use ($prices) {
            return $subtotal + ($prices[$item['cosmetic_id']] * $item['quantity']);
        }, 0);

        $total_tax_amount = round($subtotal * 0.11);

        $total_amount = round($subtotal + $total_tax_amount);

        $total_quantity = $selectedCosmetics->sum('quantity');

        $set('total_amount', number_format($total_amount, 0, '.', ''));
        $set('total_tax_amount', number_format($total_tax_amount, 0, '.', ''));
        $set('sub_total_amount', number_format($subtotal, 0, '.', ''));
        $set('total_quantity_display', $total_quantity);
    }

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        // Calculate and set the quantity from transactionDetails
        $data['quantity'] = collect($data['transactionDetails'] ?? [])
            ->sum('quantity');
        
        return $data;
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
                                ->searchable()
                                ->preload()
                                ->required()
                                ->label('Select Product')
                                ->live()
                                ->afterStateUpdated(function ($state, callable $set, callable $get) {
                                    if ($state) {
                                        $cosmetic = Cosmetic::find($state);
                                        $set('price', $cosmetic ? $cosmetic->price : 0);
                                    }
                                    self::updateTotals($get, $set);
                                })
                                ->columnSpan(2),
                            Forms\Components\TextInput::make('price')
                                ->required()
                                ->numeric()
                                ->readOnly()
                                ->label('Price')
                                ->prefix('Rp')
                                ->hint('Auto-filled'),
                            Forms\Components\TextInput::make('quantity')
                                ->integer()
                                ->default(1)
                                ->required()
                                ->label('Quantity')
                                ->minValue(1)
                                ->live()
                                ->afterStateUpdated(function (callable $get, callable $set) {
                                    self::updateTotals($get, $set);
                                }),
                        ])
                        ->columns(4)
                        ->label('Choose Products')
                        ->addActionLabel('+ Add Product')
                        ->columnSpanFull()
                        ->defaultItems(1)
                        ->reorderable(false)
                        ->addAction(
                            fn($action) => $action->after(fn(callable $get, callable $set) => self::updateTotals($get, $set))
                        )
                        ->deleteAction(
                            fn($action) => $action->after(fn(callable $get, callable $set) => self::updateTotals($get, $set))
                        ),
                    
                    Section::make('Order Summary')
                        ->schema([
                            Forms\Components\TextInput::make('sub_total_amount')
                                ->label('Sub Total Amount')
                                ->numeric()
                                ->readOnly()
                                ->prefix('Rp')
                                ->default(0),
                            Forms\Components\TextInput::make('total_tax_amount')
                                ->label('Total Tax (11%)')
                                ->numeric()
                                ->readOnly()
                                ->prefix('Rp')
                                ->default(0),
                            Forms\Components\TextInput::make('total_amount')
                                ->label('Total Amount')
                                ->numeric()
                                ->readOnly()
                                ->prefix('Rp')
                                ->default(0)
                                ->extraAttributes(['class' => 'font-bold']),
                            Forms\Components\TextInput::make('total_quantity_display')
                                ->label('Total Quantity')
                                ->numeric()
                                ->readOnly()
                                ->suffix('items')
                                ->default(0),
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
                        ->required()
                        ->maxLength(255)
                        ->label('Full Name')
                        ->placeholder('Enter customer full name'),
                    Forms\Components\TextInput::make('phone')
                        ->tel()
                        ->required()
                        ->maxLength(255)
                        ->label('Phone Number')
                        ->placeholder('+62 812 3456 7890')
                        ->prefix('+62'),
                    Forms\Components\TextInput::make('email')
                        ->email()
                        ->required()
                        ->maxLength(255)
                        ->label('Email Address')
                        ->placeholder('customer@example.com')
                        ->columnSpanFull(),
                ])
                ->columns(2),
            
            Step::make('Delivery Information')
                ->description('Put your correct address')
                ->icon('heroicon-o-truck')
                ->schema([
                    Forms\Components\Textarea::make('address')
                        ->required()
                        ->label('Complete Address')
                        ->placeholder('Enter street address, building, apartment, etc.')
                        ->rows(3)
                        ->columnSpanFull(),
                    Forms\Components\TextInput::make('city')
                        ->required()
                        ->maxLength(255)
                        ->label('City')
                        ->placeholder('Enter city name'),
                    Forms\Components\TextInput::make('post_code')
                        ->required()
                        ->maxLength(255)
                        ->label('Postal Code')
                        ->placeholder('12345')
                        ->numeric(),
                ])
                ->columns(2),
            
            Step::make('Payment Information')
                ->description('Review your payment')
                ->icon('heroicon-o-credit-card')
                ->schema([
                    Forms\Components\TextInput::make('booking_trx_id')
                        ->label('Booking trx id')
                        ->placeholder('Will be generated automatically')
                        ->disabled()
                        ->dehydrated(false)
                        ->columnSpanFull(),
                    
                    Forms\Components\Toggle::make('is_paid')
                        ->label('Apakah sudah membayar?')
                        ->default(false)
                        ->inline(false)
                        ->columnSpanFull(),
                    
                    Forms\Components\FileUpload::make('proof')
                        ->label('Proof')
                        ->image()
                        ->imageEditor()
                        ->imageEditorAspectRatios([
                            '16:9',
                            '4:3',
                            '1:1',
                        ])
                        ->maxSize(2048)
                        ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/jpg'])
                        ->columnSpanFull()
                        ->helperText('Upload payment proof (Max: 2MB, Format: JPG, PNG)'),
                ])
                ->columns(1),
        ];
    }
}
