<?php

namespace App\Http\Controllers;

use App\Models\CotizacionProducto;
use App\Models\Producto;
use Illuminate\Http\Request;

class CotizacionProductoController extends Controller
{
    // GET /api/cotizacion-productos
    public function index()
    {
        return CotizacionProducto::with(['cotizacion', 'producto'])->get();
    }

    // POST /api/cotizacion-productos
    public function store(Request $request)
    {
        $validated = $request->validate([
            'cotizacion_id'   => 'required|exists:cotizaciones,id',
            'producto_id'     => 'required|exists:productos,id',
            'cantidad'        => 'required|integer|min:1',
            'precio_unitario' => 'nullable|numeric|min:0',
        ]);

        $precio = $validated['precio_unitario']
            ?? Producto::find($validated['producto_id'])->precio;

        $cp = CotizacionProducto::create([
            'cotizacion_id'   => $validated['cotizacion_id'],
            'producto_id'     => $validated['producto_id'],
            'cantidad'        => $validated['cantidad'],
            'precio_unitario' => $precio,
            'total_linea'     => round($precio * $validated['cantidad'], 2),
        ]);

        // Recalcular totales de la cotización padre
        $cp->cotizacion->recalcularTotales();

        $cp->load(['cotizacion', 'producto']);
        return response()->json($cp, 201);
    }

    // GET /api/cotizacion-productos/{id}
    public function show($id)
    {
        $cp = CotizacionProducto::with(['cotizacion', 'producto'])->find($id);
        if (!$cp) return response()->json(['error' => 'Registro no encontrado'], 404);

        return response()->json($cp);
    }

    // PUT /api/cotizacion-productos/{id}
    public function update(Request $request, $id)
    {
        $cp = CotizacionProducto::find($id);
        if (!$cp) return response()->json(['error' => 'Registro no encontrado'], 404);

        $validated = $request->validate([
            'cantidad'        => 'sometimes|integer|min:1',
            'precio_unitario' => 'sometimes|numeric|min:0',
        ]);

        // Recalcular total_linea con los valores actualizados
        $cantidad       = $validated['cantidad']        ?? $cp->cantidad;
        $precio         = $validated['precio_unitario'] ?? $cp->precio_unitario;
        $validated['total_linea'] = round($precio * $cantidad, 2);

        $cp->update($validated);

        // Recalcular totales de la cotización padre
        $cp->cotizacion->recalcularTotales();

        $cp->load(['cotizacion', 'producto']);
        return response()->json($cp);
    }

    // DELETE /api/cotizacion-productos/{id}
    public function destroy($id)
    {
        $cp = CotizacionProducto::with('cotizacion')->find($id);
        if (!$cp) return response()->json(['error' => 'Registro no encontrado'], 404);

        $cotizacion = $cp->cotizacion;
        $cp->delete();

        // Recalcular totales de la cotización padre tras la eliminación
        $cotizacion->recalcularTotales();

        return response()->json(['mensaje' => 'Producto eliminado de la cotización']);
    }
}