<?php

namespace App\Filament\Resources\BookingTransaction;

use App\Filament\Resources\BookingTransaction\Pages\CreateBookingTransaction;
use App\Filament\Resources\BookingTransaction\Pages\EditBookingTransaction;
use App\Filament\Resources\BookingTransaction\Pages\ListBookingTransaction;
use App\Filament\Resources\BookingTransaction\Pages\ViewBookingTransaction;
use App\Filament\Resources\BookingTransaction\Schemas\BookingTransactionForm;
use App\Filament\Resources\BookingTransaction\Tables\BookingTransactionTable;
use App\Models\BookingTransaction;
use App\Models\Cosmetic;
use BackedEnum;
use Filament\Forms;
use Filament\Forms\Get;
use Filament\Forms\Set;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use UnitEnum;

class BookingTransactionResource extends Resource
{
    protected static ?string $model = BookingTransaction::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCreditCard;

    protected static UnitEnum|string|null $navigationGroup = 'Customer';

    public static function updateTotals(Get $get, Set $set): void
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
    $set('quantity', $total_quantity);
}

    protected static ?string $navigationLabel = 'Booking Transactions';

    protected static ?string $modelLabel = 'Booking Transaction';

    protected static ?string $pluralModelLabel = 'Booking Transactions';

    public static function form(Schema $schema): Schema
    {
        return $schema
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
                            ->afterStateUpdated(function ($state, callable $set, Get $get) {
                                if ($state) {
                                    $cosmetic = Cosmetic::find($state);
                                    $set('price', $cosmetic ? $cosmetic->price : 0);
                                }
                                self::updateTotals($get, $set);
                            }),
                        Forms\Components\TextInput::make('price')
                            ->required()
                            ->numeric()
                            ->readOnly()
                            ->label('Price')
                            ->hint('Price will be filled automatically based on product selection'),
                        Forms\Components\TextInput::make('quantity')
                            ->integer()
                            ->default(1)
                            ->required()
                            ->label('Quantity')
                            ->live(onBlur: true)
                            ->afterStateUpdated(function (Get $get, Set $set) {
                                self::updateTotals($get, $set);
                            }),
                    ])
                    ->columns(3)
                    ->label('Choose Products')
                    ->addActionLabel('Add to choose Products')
                    ->columnSpanFull()
                    ->live()
                    ->afterStateUpdated(function (Get $get, Set $set) {
                        self::updateTotals($get, $set);
                    })
                    ->deleteAction(
                        fn($action) => $action->after(fn(Get $get, Set $set) => self::updateTotals($get, $set))
                    ),
                
                Forms\Components\TextInput::make('sub_total_amount')
                    ->label('Sub Total Amount')
                    ->numeric()
                    ->readOnly()
                    ->default(0),
                Forms\Components\TextInput::make('total_amount')
                    ->label('Total Amount')
                    ->numeric()
                    ->readOnly()
                    ->default(0),
                Forms\Components\TextInput::make('total_tax_amount')
                    ->label('Total Tax (11%)')
                    ->numeric()
                    ->readOnly()
                    ->default(0),
                Forms\Components\TextInput::make('quantity')
                    ->label('Total Quantity')
                    ->numeric()
                    ->readOnly()
                    ->default(0),
                
                Forms\Components\TextInput::make('name')
                    ->required()
                    ->maxLength(255)
                    ->columnSpanFull(),
                Forms\Components\TextInput::make('phone')
                    ->tel()
                    ->required()
                    ->maxLength(255)
                    ->columnSpanFull(),
                Forms\Components\TextInput::make('email')
                    ->email()
                    ->required()
                    ->maxLength(255)
                    ->columnSpanFull(),
                Forms\Components\Textarea::make('address')
                    ->required()
                    ->columnSpanFull(),
                Forms\Components\TextInput::make('city')
                    ->required()
                    ->maxLength(255)
                    ->columnSpanFull(),
                Forms\Components\TextInput::make('post_code')
                    ->required()
                    ->maxLength(255)
                    ->columnSpanFull(),
                Forms\Components\FileUpload::make('proof')
                    ->image()
                    ->columnSpanFull(),
                Forms\Components\Toggle::make('is_paid')
                    ->default(false)
                    ->columnSpanFull(),
            ])
            ->columns(4);
    }

    public static function table(Table $table): Table
    {
        return BookingTransactionTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListBookingTransaction::route('/'),
            'create' => CreateBookingTransaction::route('/create'),
            'view' => ViewBookingTransaction::route('/{record}'),
            'edit' => EditBookingTransaction::route('/{record}/edit'),
        ];
    }
}
