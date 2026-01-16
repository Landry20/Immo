<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('devis_items')) {
            Schema::create('devis_items', function (Blueprint $table) {
                $table->id();
                $table->foreignId('devis_id')->constrained('devis')->onDelete('cascade');
                $table->string('item');
                $table->decimal('prix', 10, 2);
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('devis_items');
    }
};

