<?php

namespace App\Filament\Resources\CategorySoftDeletes\Schemas;

use Filament\Schemas\Schema;

class CategorySoftDeletesForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                //
            ]);
    }
}
