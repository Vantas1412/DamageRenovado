<?php

namespace App\Http\Controllers;

use App\Models\Imagen;
use App\Models\Producto;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class ImagenController extends Controller
{
    /**
     * Normaliza el path para que siempre inicie con productos/
     */
    private function normalizePath(string $path): string
    {
        $path = ltrim($path, '/');

        if (!str_starts_with($path, 'productos/')) {
            $path = 'productos/' . $path;
        }

        return $path;
    }

    // GET /api/imagenes
    public function index()
    {
        return Imagen::with('producto')->get()->each(function ($imagen) {
            $imagen->imagen_path = $this->normalizePath($imagen->imagen_path);
            $imagen->append('url');
        });
    }

    // POST /api/imagenes
    public function store(Request $request)
    {
        $validated = $request->validate([
            'producto_id' => 'required|exists:productos,id',
            'imagen'      => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
        ]);

        $file     = $request->file('imagen');
        $filename = time() . '_' . $file->getClientOriginalName();
        $file->move(public_path('productos'), $filename);

        $imagen = Imagen::create([
            'producto_id' => $validated['producto_id'],
            'imagen_path' => 'productos/' . $filename,
        ]);

        $imagen->load('producto');
        $imagen->append('url');

        return response()->json($imagen, 201);
    }

    // GET /api/imagenes/{id}
    public function show($id)
    {
        $imagen = Imagen::with('producto')->find($id);

        if (!$imagen) {
            return response()->json(['error' => 'Imagen no encontrada'], 404);
        }

        $imagen->imagen_path = $this->normalizePath($imagen->imagen_path);
        $imagen->append('url');

        return response()->json($imagen);
    }

    // PUT /api/imagenes/{id}
    public function update(Request $request, $id)
    {
        $imagen = Imagen::find($id);
        if (!$imagen) {
            return response()->json(['error' => 'Imagen no encontrada'], 404);
        }

        $validated = $request->validate([
            'producto_id' => 'sometimes|exists:productos,id',
            'imagen'      => 'sometimes|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
        ]);

        if ($request->hasFile('imagen')) {

            // 🔥 Eliminar archivo anterior en disco
            $oldPath = public_path($this->normalizePath($imagen->imagen_path));
            if (File::exists($oldPath)) {
                File::delete($oldPath);
            }

            $file     = $request->file('imagen');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('productos'), $filename);
            $validated['imagen_path'] = 'productos/' . $filename;
        }

        $imagen->update($validated);

        $imagen->imagen_path = $this->normalizePath($imagen->imagen_path);
        $imagen->load('producto');
        $imagen->append('url');

        return response()->json($imagen);
    }

    // DELETE /api/imagenes/{id}
    public function destroy($id)
    {
        $imagen = Imagen::find($id);
        if (!$imagen) {
            return response()->json(['error' => 'Imagen no encontrada'], 404);
        }

        // 🔥 Si era la imagen principal, dejarla en NULL
        if ($imagen->producto && $imagen->producto->imagen_principal == $imagen->id) {
            $producto = $imagen->producto;
            $producto->imagen_principal = null;
            $producto->save();
        }

        // Eliminar archivo físico
        $filePath = public_path($this->normalizePath($imagen->imagen_path));
        if (File::exists($filePath)) {
            File::delete($filePath);
        }

        $imagen->delete();

        return response()->json(['mensaje' => 'Imagen eliminada correctamente']);
    }
}