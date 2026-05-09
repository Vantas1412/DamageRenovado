<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Corrige todos los imagen_path que NO empiecen con "productos/"
     * añadiéndoles el prefijo, y quita cualquier barra inicial suelta.
     *
     * Antes:  "foto146.jpg"  o  "/foto146.jpg"
     * Después: "productos/foto146.jpg"
     */
    public function up(): void
    {
        // Registros sin prefijo "productos/" (incluyendo los que empiezan con "/")
        $imagenes = DB::table('imagenes')
            ->whereRaw("imagen_path NOT LIKE 'productos/%'")
            ->get(['id', 'imagen_path']);

        foreach ($imagenes as $img) {
            $clean = ltrim($img->imagen_path, '/');
            DB::table('imagenes')
                ->where('id', $img->id)
                ->update(['imagen_path' => 'productos/' . $clean]);
        }
    }

    public function down(): void
    {
        // Reversible: quitar el prefijo "productos/" de los paths
        $imagenes = DB::table('imagenes')
            ->whereRaw("imagen_path LIKE 'productos/%'")
            ->get(['id', 'imagen_path']);

        foreach ($imagenes as $img) {
            DB::table('imagenes')
                ->where('id', $img->id)
                ->update(['imagen_path' => substr($img->imagen_path, strlen('productos/'))]);
        }
    }
};