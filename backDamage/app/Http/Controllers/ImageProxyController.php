<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class ImageProxyController extends Controller
{
    public function show($path)
    {
        $filename = basename($path);
        $filePath = public_path('productos/' . $filename);

        // Línea de depuración (opcional, solo para comprobar)
        // \Log::info('Proxy buscando: ' . $filePath);

        if (!file_exists($filePath)) {
            abort(404, 'Imagen no encontrada: ' . $filename);
        }

        $mimeType = mime_content_type($filePath);

        return response()->file($filePath, [
            'Content-Type' => $mimeType,
            'Access-Control-Allow-Origin' => '*',
        ]);
    }
}