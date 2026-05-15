<?php

namespace App\Http\Controllers;

use App\Models\Subcategoria;
use Illuminate\Http\Request;

class SubcategoriaController extends Controller
{
    /**
     * GET /api/subcategorias?categoria_id=X
     * Lista subcategorías. Filtra por categoría si se pasa el parámetro.
     */
    public function index(Request $request)
    {
        $query = Subcategoria::with('categoria')->orderBy('nombre');

        if ($request->filled('categoria_id')) {
            $query->where('categoria_id', $request->query('categoria_id'));
        }

        return $query->get();
    }

    /**
     * POST /api/subcategorias  (auth)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'categoria_id' => 'required|exists:categorias,id',
            'nombre'       => 'required|string|max:100',
        ]);

        // Nombre único dentro de la categoría
        $existe = Subcategoria::where('categoria_id', $validated['categoria_id'])
            ->where('nombre', $validated['nombre'])
            ->exists();

        if ($existe) {
            return response()->json([
                'error' => 'Ya existe una subcategoría con ese nombre en esta categoría.'
            ], 422);
        }

        $subcategoria = Subcategoria::create($validated);
        $subcategoria->load('categoria');

        return response()->json($subcategoria, 201);
    }

    /**
     * GET /api/subcategorias/{id}
     */
    public function show($id)
    {
        $subcategoria = Subcategoria::with('categoria')->find($id);

        if (!$subcategoria) {
            return response()->json(['error' => 'Subcategoría no encontrada'], 404);
        }

        return $subcategoria;
    }

    /**
     * PUT /api/subcategorias/{id}  (auth)
     */
    public function update(Request $request, $id)
    {
        $subcategoria = Subcategoria::find($id);

        if (!$subcategoria) {
            return response()->json(['error' => 'Subcategoría no encontrada'], 404);
        }

        $validated = $request->validate([
            'categoria_id' => 'sometimes|exists:categorias,id',
            'nombre'       => 'sometimes|string|max:100',
        ]);

        // Verificar unicidad si cambia nombre o categoría
        $catId  = $validated['categoria_id'] ?? $subcategoria->categoria_id;
        $nombre = $validated['nombre']        ?? $subcategoria->nombre;

        $existe = Subcategoria::where('categoria_id', $catId)
            ->where('nombre', $nombre)
            ->where('id', '!=', $id)
            ->exists();

        if ($existe) {
            return response()->json([
                'error' => 'Ya existe una subcategoría con ese nombre en esta categoría.'
            ], 422);
        }

        $subcategoria->update($validated);
        $subcategoria->load('categoria');

        return $subcategoria;
    }

    /**
     * DELETE /api/subcategorias/{id}  (auth)
     * Solo se puede eliminar si no tiene productos asociados.
     */
    public function destroy($id)
    {
        $subcategoria = Subcategoria::find($id);

        if (!$subcategoria) {
            return response()->json(['error' => 'Subcategoría no encontrada'], 404);
        }

        if ($subcategoria->productos()->exists()) {
            return response()->json([
                'error' => 'No se puede eliminar: la subcategoría tiene productos asociados.'
            ], 409);
        }

        $subcategoria->delete();

        return response()->json(['mensaje' => 'Subcategoría eliminada']);
    }
}
