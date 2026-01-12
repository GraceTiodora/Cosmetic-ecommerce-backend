<?php

namespace App\Filament\Resources\Cosmetic;

use App\Filament\Resources\Cosmetic\Pages\CreateCosmetic;
use App\Filament\Resources\Cosmetic\Pages\EditCosmetic;
use App\Filament\Resources\Cosmetic\Pages\ListCosmetic;
use App\Filament\Resources\Cosmetic\Schemas\CosmeticForm;
use App\Filament\Resources\Cosmetic\Tables\CosmeticTable;
use App\Filament\Resources\Cosmetic\CosmeticResource\RelationManagers\TestimonialsRelationManager;
use App\Models\Cosmetic;
use BackedEnum;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Actions\ViewAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use UnitEnum;

class CosmeticResource extends Resource
{
    protected static ?string $model = Cosmetic::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedShoppingBag;

    protected static UnitEnum|string|null $navigationGroup = 'Product';

    protected static ?string $navigationLabel = 'Cosmetics';

    protected static ?string $modelLabel = 'Cosmetic';

    protected static ?string $pluralModelLabel = 'Cosmetics';

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->schema([
                TextInput::make('name')
                    ->maxLength(255)
                    ->required(),

                FileUpload::make('thumbnail')
                    ->required()
                    ->image()
                    ->disk('public')
                    ->directory('cosmetics')
                    ->visibility('public'),

                TextInput::make('price')
                    ->required()
                    ->numeric()
                    ->prefix('Rp '),

                TextInput::make('stock')
                    ->required()
                    ->numeric()
                    ->prefix('Qtys'),

                Repeater::make('benefits')
                    ->relationship('benefits')  
                    ->schema([
                        TextInput::make('name')
                            ->required()
                    ]),

                Repeater::make('photos')
                    ->relationship('photos')
                    ->schema([
                        FileUpload::make('photo')
                            ->image()
                            ->disk('public')
                            ->directory('cosmetics/photos')
                            ->visibility('public')
                            ->required()
                    ]),

                Textarea::make('about')
                    ->required(),

                Toggle::make('is_popular')
                    ->default(false),

                Select::make('category_id')
                    ->relationship('category', 'name')
                    ->searchable()
                    ->preload()
                    ->required(),

                Select::make('brand_id')
                    ->relationship('brand', 'name')
                    ->searchable()
                    ->preload()
                    ->required(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('thumbnail')
                    ->circular(),

                TextColumn::make('name')
                    ->searchable(),

                TextColumn::make('category.name'),
                TextColumn::make('brand.name'),

                IconColumn::make('is_popular')
                    ->boolean()
                    ->trueColor('success')
                    ->falseColor('danger')
                    ->trueIcon('heroicon-o-check-circle')
                    ->falseIcon('heroicon-o-x-circle')
                    ->label('Popular'),
            ])
            ->filters([
                SelectFilter::make('category_id')
                    ->label('Category')
                    ->relationship('category', 'name'), 

                SelectFilter::make('brand_id')
                    ->label('Brand')
                    ->relationship('brand', 'name'),

                TrashedFilter::make(),
            ])
            ->recordActions([
                EditAction::make(),
                ViewAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                    RestoreBulkAction::make(),
                    ForceDeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            TestimonialsRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListCosmetic::route('/'),
            'create' => CreateCosmetic::route('/create'),
            'edit' => EditCosmetic::route('/{record}/edit'),
        ];
    }
}
