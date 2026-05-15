<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // ──────────────────────────────────────────────────────────────
        // PASO 1: Migrar los valores de texto existentes en 'categoria'
        //         a la nueva tabla 'categorias', y guardar el mapeo.
        // Si tu tabla está vacía, este bloque no hace nada y es seguro.
        // ──────────────────────────────────────────────────────────────
        $categorias = DB::table('productos')
            ->select('categoria')
            ->distinct()
            ->whereNotNull('categoria')
            ->pluck('categoria');

        $mapa = []; // ['nombre' => id]

        foreach ($categorias as $nombre) {
            $id = DB::table('categorias')->insertGetId([
                'nombre'     => $nombre,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $mapa[$nombre] = $id;
        }

        // ──────────────────────────────────────────────────────────────
        // PASO 2: Añadir columnas nuevas (aún nullable para poder poblar)
        // ──────────────────────────────────────────────────────────────
        Schema::table('productos', function (Blueprint $table) {
            $table->unsignedBigInteger('categoria_id')
                  ->nullable()          // temporal, se volverá NOT NULL abajo
                  ->after('id');
            $table->unsignedBigInteger('subcategoria_id')
                  ->nullable()
                  ->after('categoria_id');
        });

        // ──────────────────────────────────────────────────────────────
        // PASO 3: Rellenar categoria_id con el mapeo
        // ──────────────────────────────────────────────────────────────
        foreach ($mapa as $nombre => $catId) {
            DB::table('productos')
                ->where('categoria', $nombre)
                ->update(['categoria_id' => $catId]);
        }

        // ──────────────────────────────────────────────────────────────
        // PASO 4: Hacer categoria_id NOT NULL y añadir FKs
        // ──────────────────────────────────────────────────────────────
        Schema::table('productos', function (Blueprint $table) {
            // Convertir a NOT NULL
            $table->unsignedBigInteger('categoria_id')->nullable(false)->change();

            // Claves foráneas
            $table->foreign('categoria_id')
                  ->references('id')->on('categorias')
                  ->restrictOnDelete();

            $table->foreign('subcategoria_id')
                  ->references('id')->on('subcategorias')
                  ->nullOnDelete();
        });

        // ──────────────────────────────────────────────────────────────
        // PASO 5: Eliminar la columna de texto antigua
        // ──────────────────────────────────────────────────────────────
        Schema::table('productos', function (Blueprint $table) {
            $table->dropColumn('categoria');
        });
    }

    public function down(): void
    {
        Schema::table('productos', function (Blueprint $table) {
            // Restaurar columna texto
            $table->string('categoria', 100)->after('id')->default('');

            // Rellenar desde la FK (best-effort)
            DB::statement('
                UPDATE productos p
                JOIN categorias c ON c.id = p.categoria_id
                SET p.categoria = c.nombre
            ');

            // Quitar FKs y columnas nuevas
            $table->dropForeign(['subcategoria_id']);
            $table->dropForeign(['categoria_id']);
            $table->dropColumn(['categoria_id', 'subcategoria_id']);
        });
    }
};
