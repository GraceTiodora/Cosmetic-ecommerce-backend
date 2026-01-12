<?php

namespace App\Filament\Resources\Brand;

use App\Filament\Resources\Brand\Pages\CreateBrand;
use App\Filament\Resources\Brand\Pages\EditBrand;
use App\Filament\Resources\Brand\Pages\ListBrand;
use App\Filament\Resources\Brand\Schemas\BrandForm;
use App\Filament\Resources\Brand\Tables\BrandTable;
use App\Models\Brand;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\FileUpload;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Actions\ViewAction;
use UnitEnum;

class BrandResource extends Resource
{
    protected static ?string $model = Brand::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBuildingOffice;

    protected static UnitEnum|string|null $navigationGroup = 'Partnership';

    protected static ?string $navigationLabel = 'Brands';

    protected static ?string $modelLabel = 'Brand';

    protected static ?string $pluralModelLabel = 'Brands';

    public static function form(Schema $schema): Schema
    {
        return $schema
          ->schema([

            TextInput::make('name')
            ->required()
            ->maxLength(255),

            FileUpload::make('photo')
            ->image()
            ->disk('public')
            ->directory('brands')
            ->visibility('public')
            ->required(),
          ]);
    }

    public static function table(Table $table): Table
    {
        return $table 
        ->columns([
            ImageColumn::make('photo')
            ->circular(),
            TextColumn::make('name')
            ->sortable()
            ->searchable(),
        ])
        ->filters([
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
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListBrand::route('/'),
            'create' => CreateBrand::route('/create'),
            'edit' => EditBrand::route('/{record}/edit'),
        ];
    }
}
