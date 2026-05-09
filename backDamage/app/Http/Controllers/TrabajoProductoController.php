<?php

namespace App\Http\Controllers;

use App\Models\TrabajoProducto;
use App\Models\Producto;
use Illuminate\Http\Request;

class TrabajoProductoController extends Controller
{
    // GET /api/trabajo-productos
    public function index()
    {
        return TrabajoProducto::with(['trabajo', 'producto'])->get();
    }

    // POST /api/trabajo-productos
    public function store(Request $request)
    {
        $validated = $request->validate([
            'trabajo_id'      => 'required|exists:trabajos,id',
            'producto_id'     => 'required|exists:productos,id',
            'cantidad'        => 'required|integer|min:1',
            'precio_unitario' => 'nullable|numeric|min:0',
        ]);

        // Resolve unit price from product catalog if not provided
        $precio = $validated['precio_unitario']
            ?? Producto::find($validated['producto_id'])->precio;

        $tp = TrabajoProducto::create([
            'trabajo_id'      => $validated['trabajo_id'],
            'producto_id'     => $validated['producto_id'],
            'cantidad'        => $validated['cantidad'],
            'precio_unitario' => $precio,
            'total_linea'     => round($precio * $validated['cantidad'], 2),
        ]);

        // Explicit recalculation — does not rely on model hooks
        $tp->trabajo->recalcularTotales();

        $tp->load(['trabajo', 'producto']);
        return response()->json($tp, 201);
    }

    // GET /api/trabajo-productos/{id}
    public function show($id)
    {
        $tp = TrabajoProducto::with(['trabajo', 'producto'])->find($id);
        if (!$tp) return response()->json(['error' => 'Registro no encontrado'], 404);

        return response()->json($tp);
    }

    // PUT /api/trabajo-productos/{id}
    public function update(Request $request, $id)
    {
        $tp = TrabajoProducto::find($id);
        if (!$tp) return response()->json(['error' => 'Registro no encontrado'], 404);

        $validated = $request->validate([
            'cantidad'        => 'sometimes|integer|min:1',
            'precio_unitario' => 'sometimes|numeric|min:0',
        ]);

        // Recompute total_linea using the final merged values
        $cantidad = $validated['cantidad']        ?? $tp->cantidad;
        $precio   = $validated['precio_unitario'] ?? $tp->precio_unitario;
        $validated['total_linea'] = round($precio * $cantidad, 2);

        $tp->update($validated);

        // Explicit recalculation — does not rely on model hooks
        $tp->trabajo->recalcularTotales();

        $tp->load(['trabajo', 'producto']);
        return response()->json($tp);
    }

    // DELETE /api/trabajo-productos/{id}
    public function destroy($id)
    {
        // Eagerly load trabajo BEFORE deleting so the relation is still accessible
        $tp = TrabajoProducto::with('trabajo')->find($id);
        if (!$tp) return response()->json(['error' => 'Registro no encontrado'], 404);

        $trabajo = $tp->trabajo;
        $tp->delete();

        // Explicit recalculation after the row is gone
        $trabajo->recalcularTotales();

        return response()->json(['mensaje' => 'Producto eliminado del trabajo']);
    }
}