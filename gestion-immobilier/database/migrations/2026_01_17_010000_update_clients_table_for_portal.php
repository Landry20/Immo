<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            $table->enum('client_type', ['proprietaire', 'locataire'])->after('password')->nullable();
            $table->unsignedBigInteger('proprietaire_id')->after('client_type')->nullable();
            $table->unsignedBigInteger('lokataire_id')->after('proprietaire_id')->nullable();

            $table->foreign('proprietaire_id')->references('id')->on('proprietaires')->onDelete('cascade');
            $table->foreign('lokataire_id')->references('id')->on('lokataires')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            $table->dropForeign(['proprietaire_id']);
            $table->dropForeign(['lokataire_id']);
            $table->dropColumn(['client_type', 'proprietaire_id', 'lokataire_id']);
        });
    }
};
