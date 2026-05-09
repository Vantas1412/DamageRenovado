<?php

namespace App\Http\Controllers;

use App\Models\Cotizacion;
use App\Models\Producto;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CotizacionController extends Controller
{
    // GET /api/cotizaciones
    public function index()
    {
        return Cotizacion::with('productos.producto')->get();
    }

    // POST /api/cotizaciones
    public function store(Request $request)
    {
        $validated = $request->validate([
            'cliente'       => 'required|string|max:255',
            'descripcion'   => 'nullable|string|max:255',
            'fecha_inicio'  => 'nullable|date',    // ← NUEVO
            'fecha_entrega' => 'nullable|date',    // ← NUEVO
            'descuento'     => 'nullable|numeric|min:0',
            'adicional'     => 'nullable|numeric|min:0',
            'estado'        => 'nullable|string|max:50',

            'productos'                       => 'nullable|array',
            'productos.*.producto_id'         => 'required_with:productos|exists:productos,id',
            'productos.*.cantidad'            => 'required_with:productos|integer|min:1',
            'productos.*.precio_unitario'     => 'nullable|numeric|min:0',
        ]);

        DB::beginTransaction();
        try {
            $cotizacion = Cotizacion::create([
                'cliente'       => $validated['cliente'],
                'descripcion'   => $validated['descripcion'] ?? null,
                'fecha_inicio'  => $validated['fecha_inicio'] ?? null,   // ← NUEVO
                'fecha_entrega' => $validated['fecha_entrega'] ?? null,  // ← NUEVO
                'descuento'     => $validated['descuento']   ?? 0,
                'adicional'     => $validated['adicional']   ?? 0,
                'estado'        => $validated['estado']      ?? 'pendiente',
                'subtotal'      => 0,
                'total'         => 0,
            ]);

            if (!empty($validated['productos'])) {
                foreach ($validated['productos'] as $item) {
                    $precio = $item['precio_unitario']
                        ?? Producto::find($item['producto_id'])->precio;

                    $cotizacion->productos()->create([
                        'producto_id'     => $item['producto_id'],
                        'cantidad'        => $item['cantidad'],
                        'precio_unitario' => $precio,
                        'total_linea'     => round($precio * $item['cantidad'], 2),
                    ]);
                }
            }

            $cotizacion->recalcularTotales();

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['error' => 'Error al crear cotización: ' . $e->getMessage()], 500);
        }

        $cotizacion->load('productos.producto');
        return response()->json($cotizacion, 201);
    }

    // GET /api/cotizaciones/{id}
    public function show($id)
    {
        $cotizacion = Cotizacion::with('productos.producto')->find($id);
        if (!$cotizacion) return response()->json(['error' => 'Cotización no encontrada'], 404);

        return response()->json($cotizacion);
    }

    // PUT /api/cotizaciones/{id}
    public function update(Request $request, $id)
    {
        $cotizacion = Cotizacion::find($id);
        if (!$cotizacion) return response()->json(['error' => 'Cotización no encontrada'], 404);

        $validated = $request->validate([
            'cliente'       => 'sometimes|string|max:255',
            'descripcion'   => 'sometimes|nullable|string|max:255',
            'fecha_inicio'  => 'sometimes|nullable|date',    // ← NUEVO
            'fecha_entrega' => 'sometimes|nullable|date',    // ← NUEVO
            'descuento'     => 'sometimes|numeric|min:0',
            'adicional'     => 'sometimes|numeric|min:0',
            'estado'        => 'sometimes|string|max:50',
        ]);

        $cotizacion->update($validated);

        if (isset($validated['descuento']) || isset($validated['adicional'])) {
            $cotizacion->recalcularTotales();
        }

        $cotizacion->load('productos.producto');
        return response()->json($cotizacion);
    }

    // DELETE /api/cotizaciones/{id}
    public function destroy($id)
    {
        $cotizacion = Cotizacion::find($id);
        if (!$cotizacion) return response()->json(['error' => 'Cotización no encontrada'], 404);

        $cotizacion->delete();
        return response()->json(['mensaje' => 'Cotización eliminada']);
    }

    // POST /api/cotizaciones/{id}/convertir-trabajo
    public function convertirATrabajo($id)
    {
        $cotizacion = Cotizacion::with('productos')->find($id);
        if (!$cotizacion) return response()->json(['error' => 'Cotización no encontrada'], 404);

        if ($cotizacion->estado === 'convertida') {
            return response()->json(['error' => 'Esta cotización ya fue convertida'], 422);
        }

        DB::beginTransaction();
        try {
            $trabajo = \App\Models\Trabajo::create([
                'descripcion'    => $cotizacion->descripcion ?? 'Cotización #' . $cotizacion->id,
                'nombre_cliente' => $cotizacion->cliente,           // opcional: heredar cliente
                'fecha_inicio'   => $cotizacion->fecha_inicio,      // ← NUEVO
                'fecha_entrega'  => $cotizacion->fecha_entrega,     // ← NUEVO
                'descuento'      => $cotizacion->descuento,
                'adicional'      => $cotizacion->adicional,
                'subtotal'       => 0,
                'total_final'    => 0,
                'pagado'         => 0,
            ]);

            foreach ($cotizacion->productos as $cp) {
                $trabajo->productos()->create([
                    'producto_id'     => $cp->producto_id,
                    'cantidad'        => $cp->cantidad,
                    'precio_unitario' => $cp->precio_unitario,
                    'total_linea'     => $cp->total_linea,
                ]);
            }

            $trabajo->recalcularTotales();

            $cotizacion->update(['estado' => 'convertida']);

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['error' => 'Error al convertir: ' . $e->getMessage()], 500);
        }

        return response()->json([
            'mensaje'    => 'Cotización convertida a trabajo exitosamente',
            'trabajo_id' => $trabajo->id,
            'trabajo'    => $trabajo->load(['productos.producto', 'pagos']),
        ], 201);
    }
}