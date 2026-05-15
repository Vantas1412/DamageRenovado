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
            'fecha_inicio'  => 'nullable|date',
            'fecha_entrega' => 'nullable|date',
            'descuento'     => 'nullable|numeric|min:0',
            'adicional'     => 'nullable|numeric|min:0',
            'estado'        => 'nullable|string|max:50',

            'productos'                       => 'nullable|array',
            'productos.*.producto_id'         => 'required_with:productos|exists:productos,id',
            'productos.*.cantidad'            => 'required_with:productos|integer|min:1',
            'productos.*.tipo_precio'         => 'required_with:productos|in:unidad,docena,cien',  // ← NUEVO
            'productos.*.precio_unitario'     => 'nullable|numeric|min:0',
        ]);

        DB::beginTransaction();
        try {
            $cotizacion = Cotizacion::create([
                'cliente'       => $validated['cliente'],
                'descripcion'   => $validated['descripcion'] ?? null,
                'fecha_inicio'  => $validated['fecha_inicio'] ?? null,
                'fecha_entrega' => $validated['fecha_entrega'] ?? null,
                'descuento'     => $validated['descuento']   ?? 0,
                'adicional'     => $validated['adicional']   ?? 0,
                'estado'        => $validated['estado']      ?? 'pendiente',
                'subtotal'      => 0,
                'total'         => 0,
            ]);

            if (!empty($validated['productos'])) {
                foreach ($validated['productos'] as $item) {
                    $producto = Producto::findOrFail($item['producto_id']);

                    // Validar que el tipo de precio exista para ese producto
                    if (!$producto->tienePrecioTipo($item['tipo_precio'])) {
                        DB::rollBack();
                        return response()->json([
                            'error' => "El producto \"{$producto->descripcion}\" no tiene precio por {$item['tipo_precio']}"
                        ], 422);
                    }

                    // Precio según tipo, o el enviado manualmente
                    $precio_unitario = $item['precio_unitario']
                        ?: $producto->getPrecioPorTipo($item['tipo_precio']);

                    $total_linea = round($precio_unitario * $item['cantidad'], 2);

                    $cotizacion->productos()->create([
                        'producto_id'     => $item['producto_id'],
                        'cantidad'        => $item['cantidad'],
                        'tipo_precio'     => $item['tipo_precio'],   // ← ¡AQUÍ SE ASIGNA!
                        'precio_unitario' => $precio_unitario,
                        'total_linea'     => $total_linea,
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
            'fecha_inicio'  => 'sometimes|nullable|date',
            'fecha_entrega' => 'sometimes|nullable|date',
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
                'nombre_cliente' => $cotizacion->cliente,
                'fecha_inicio'   => $cotizacion->fecha_inicio,
                'fecha_entrega'  => $cotizacion->fecha_entrega,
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
                    'tipo_precio'     => $cp->tipo_precio,        // ← COPIAR TIPO PRECIO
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