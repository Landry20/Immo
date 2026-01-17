<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasColumn('proprietaires', 'email')) {
            Schema::table('proprietaires', function (Blueprint $table) {
                $table->string('email')->nullable()->after('nom_complet');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('proprietaires', 'email')) {
            Schema::table('proprietaires', function (Blueprint $table) {
                $table->dropColumn('email');
            });
        }
    }
};
