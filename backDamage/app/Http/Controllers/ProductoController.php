<?php

namespace App\Http\Controllers;

use App\Models\Producto;
use Illuminate\Http\Request;

class ProductoController extends Controller
{
    public function index()
    {
        return Producto::with(['imagenes', 'imagenPrincipal', 'categoria', 'subcategoria'])->get();
    }

    public function search(Request $request)
    {
        $q = trim($request->query('q', ''));

        if ($q === '') {
            return response()->json([]);
        }

        return Producto::with(['imagenes', 'imagenPrincipal', 'categoria', 'subcategoria'])
            ->where(function ($query) use ($q) {
                $query->where('descripcion', 'like', "%{$q}%")
                      ->orWhereHas('categoria', fn($sq) =>
                            $sq->where('nombre', 'like', "%{$q}%")
                      )
                      ->orWhereHas('subcategoria', fn($sq) =>
                            $sq->where('nombre', 'like', "%{$q}%")
                      );
            })
            ->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'categoria_id'     => 'required|exists:categorias,id',
            'subcategoria_id'  => 'nullable|exists:subcategorias,id',
            'descripcion'      => 'required|string|max:255',
            'precio_unidad'    => 'nullable|numeric|min:0',
            'precio_docena'    => 'nullable|numeric|min:0',
            'precio_cien'      => 'nullable|numeric|min:0',
            'imagen_principal' => 'nullable|exists:imagenes,id',
        ]);

        // Validar que la subcategoría pertenezca a la categoría indicada
        if (!empty($validated['subcategoria_id'])) {
            $this->validarSubcategoriaDeCategoria(
                $validated['subcategoria_id'],
                $validated['categoria_id']
            );
        }

        // Al menos un precio
        if (empty($validated['precio_unidad']) &&
            empty($validated['precio_docena']) &&
            empty($validated['precio_cien'])) {
            return response()->json([
                'error' => 'Debe especificar al menos un tipo de precio (unidad, docena o cien)'
            ], 422);
        }

        $producto = Producto::create($validated);
        $producto->load(['imagenes', 'imagenPrincipal', 'categoria', 'subcategoria']);

        return response()->json($producto, 201);
    }

    public function show($id)
    {
        $producto = Producto::with(['imagenes', 'imagenPrincipal', 'categoria', 'subcategoria'])->find($id);

        if (!$producto) {
            return response()->json(['error' => 'Producto no encontrado'], 404);
        }

        $producto->precios_disponibles = $producto->getTiposPrecioDisponibles();

        return $producto;
    }

    public function update(Request $request, $id)
    {
        $producto = Producto::find($id);

        if (!$producto) {
            return response()->json(['error' => 'Producto no encontrado'], 404);
        }

        $validated = $request->validate([
            'categoria_id'     => 'sometimes|exists:categorias,id',
            'subcategoria_id'  => 'nullable|exists:subcategorias,id',
            'descripcion'      => 'sometimes|string|max:255',
            'precio_unidad'    => 'nullable|numeric|min:0',
            'precio_docena'    => 'nullable|numeric|min:0',
            'precio_cien'      => 'nullable|numeric|min:0',
            'imagen_principal' => 'nullable|exists:imagenes,id',
        ]);

        // Validar coherencia subcategoría ↔ categoría
        $catId  = $validated['categoria_id']    ?? $producto->categoria_id;
        $subId  = array_key_exists('subcategoria_id', $validated)
                    ? $validated['subcategoria_id']
                    : $producto->subcategoria_id;

        if ($subId) {
            $this->validarSubcategoriaDeCategoria($subId, $catId);
        }

        $producto->update($validated);
        $producto->load(['imagenes', 'imagenPrincipal', 'categoria', 'subcategoria']);

        return $producto;
    }

    public function destroy($id)
    {
        $producto = Producto::find($id);

        if (!$producto) {
            return response()->json(['error' => 'Producto no encontrado'], 404);
        }

        $producto->delete();

        return response()->json(['mensaje' => 'Producto desactivado y marcado como eliminado']);
    }

    public function restore($id)
    {
        $producto = Producto::withTrashed()->find($id);

        if (!$producto) {
            return response()->json(['error' => 'Producto no encontrado'], 404);
        }

        $producto->restore();
        $producto->activo = true;
        $producto->save();

        return response()->json(['mensaje' => 'Producto restaurado']);
    }

    public function preciosDisponibles($id)
    {
        $producto = Producto::find($id);

        if (!$producto) {
            return response()->json(['error' => 'Producto no encontrado'], 404);
        }

        $precios = $producto->getTiposPrecioDisponibles();

        if (empty($precios)) {
            return response()->json([
                'error' => 'Este producto no tiene precios configurados'
            ], 400);
        }

        return response()->json([
            'producto' => $producto->descripcion,
            'precios'  => $precios,
        ]);
    }

    // ─── Helper privado ───────────────────────────────────────

    private function validarSubcategoriaDeCategoria(int $subcategoriaId, int $categoriaId): void
    {
        $ok = \App\Models\Subcategoria::where('id', $subcategoriaId)
                ->where('categoria_id', $categoriaId)
                ->exists();

        if (!$ok) {
            abort(422, 'La subcategoría no pertenece a la categoría indicada.');
        }
    }
}
