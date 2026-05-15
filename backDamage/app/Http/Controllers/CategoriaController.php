<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use Illuminate\Http\Request;

class CategoriaController extends Controller
{
    /**
     * GET /api/categorias
     * Lista todas las categorías con sus subcategorías.
     */
    public function index()
    {
        return Categoria::with('subcategorias')->orderBy('nombre')->get();
    }

    /**
     * POST /api/categorias  (auth)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:100|unique:categorias,nombre',
        ]);

        $categoria = Categoria::create($validated);
        $categoria->load('subcategorias');

        return response()->json($categoria, 201);
    }

    /**
     * GET /api/categorias/{id}
     */
    public function show($id)
    {
        $categoria = Categoria::with('subcategorias')->find($id);

        if (!$categoria) {
            return response()->json(['error' => 'Categoría no encontrada'], 404);
        }

        return $categoria;
    }

    /**
     * PUT /api/categorias/{id}  (auth)
     */
    public function update(Request $request, $id)
    {
        $categoria = Categoria::find($id);

        if (!$categoria) {
            return response()->json(['error' => 'Categoría no encontrada'], 404);
        }

        $validated = $request->validate([
            'nombre' => 'required|string|max:100|unique:categorias,nombre,' . $id,
        ]);

        $categoria->update($validated);
        $categoria->load('subcategorias');

        return $categoria;
    }

    /**
     * DELETE /api/categorias/{id}  (auth)
     * Solo se puede eliminar si no tiene productos asociados.
     */
    public function destroy($id)
    {
        $categoria = Categoria::find($id);

        if (!$categoria) {
            return response()->json(['error' => 'Categoría no encontrada'], 404);
        }

        if ($categoria->productos()->exists()) {
            return response()->json([
                'error' => 'No se puede eliminar: la categoría tiene productos asociados.'
            ], 409);
        }

        $categoria->delete();

        return response()->json(['mensaje' => 'Categoría eliminada']);
    }
}
