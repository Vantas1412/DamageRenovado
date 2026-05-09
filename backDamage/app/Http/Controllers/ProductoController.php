<?php

namespace App\Http\Controllers;

use App\Models\Producto;
use Illuminate\Http\Request;

class ProductoController extends Controller
{
    public function index()
    {
        return Producto::with(['imagenes', 'imagenPrincipal'])->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'categoria' => 'required|string|max:255',
            'descripcion' => 'required|string|max:255',
            'precio' => 'required|numeric|min:0',
            'imagen_principal' => 'nullable|exists:imagenes,id'
        ]);

        $producto = Producto::create($validated);
        $producto->load(['imagenes', 'imagenPrincipal']);

        return response()->json($producto, 201);
    }

    public function show($id)
    {
        $producto = Producto::with(['imagenes', 'imagenPrincipal'])->find($id);

        if (!$producto) {
            return response()->json(['error' => 'Producto no encontrado'], 404);
        }

        return $producto;
    }

    public function update(Request $request, $id)
    {
        $producto = Producto::find($id);

        if (!$producto) {
            return response()->json(['error' => 'Producto no encontrado'], 404);
        }

        $validated = $request->validate([
            'categoria' => 'sometimes|string|max:255',
            'descripcion' => 'sometimes|string|max:255',
            'precio' => 'sometimes|numeric|min:0',
            'imagen_principal' => 'nullable|exists:imagenes,id'
        ]);

        $producto->update($validated);
        $producto->load(['imagenes', 'imagenPrincipal']);

        return $producto;
    }

    public function destroy($id)
    {
        $producto = Producto::find($id);
        if (!$producto) {
            return response()->json(['error' => 'Producto no encontrado'], 404);
        }

        $producto->delete();

        return response()->json(['mensaje' => 'Producto eliminado']);
    }
}