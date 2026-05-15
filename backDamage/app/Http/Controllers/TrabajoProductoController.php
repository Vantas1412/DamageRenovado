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
            'nombre_cliente' => 'nullable|string|max:255',
            'descripcion'    => 'nullable|string',
            'fecha_inicio'   => 'nullable|date',
            'fecha_entrega'  => 'nullable|date',
            'descuento'      => 'nullable|numeric|min:0',
            'adicional'      => 'nullable|numeric|min:0',
            'productos'      => 'nullable|array',
            'productos.*.producto_id'     => 'required|exists:productos,id',
            'productos.*.cantidad'        => 'required|integer|min:1',
            'productos.*.tipo_precio'     => 'required|in:unidad,docena,cien',   // ← AÑADIDO
            'productos.*.precio_unitario' => 'nullable|numeric|min:0',
        ]);

        $trabajo = Trabajo::create([
            'nombre_cliente' => $validated['nombre_cliente'] ?? null,
            'descripcion'    => $validated['descripcion'] ?? null,
            'fecha_inicio'   => $validated['fecha_inicio'] ?? null,
            'fecha_entrega'  => $validated['fecha_entrega'] ?? null,
            'descuento'      => $validated['descuento'] ?? 0,
            'adicional'      => $validated['adicional'] ?? 0,
            'subtotal'       => 0,
            'total_final'    => 0,
            'pagado'         => 0,
        ]);

        if (!empty($validated['productos'])) {
            foreach ($validated['productos'] as $item) {
                $producto = Producto::find($item['producto_id']);

                if (!$producto || !$producto->tienePrecioTipo($item['tipo_precio'])) {
                    return response()->json([
                        'error' => "El producto #{$item['producto_id']} no tiene precio por {$item['tipo_precio']}"
                    ], 422);
                }

                $precio_unitario = $item['precio_unitario'] ?? $producto->getPrecioPorTipo($item['tipo_precio']);
                $total_linea = round($precio_unitario * $item['cantidad'], 2);

                TrabajoProducto::create([
                    'trabajo_id'      => $trabajo->id,
                    'producto_id'     => $item['producto_id'],
                    'cantidad'        => $item['cantidad'],
                    'tipo_precio'     => $item['tipo_precio'],      // ← GUARDADO
                    'precio_unitario' => $precio_unitario,
                    'total_linea'     => $total_linea,
                ]);
            }
        }

        $trabajo->recalcularTotales();
        $trabajo->load('productos.producto');

        return response()->json($trabajo, 201);
    }

    // GET /api/trabajo-productos/{id}
    public function show($id)
    {
        $tp = TrabajoProducto::with(['trabajo', 'producto'])->find($id);
        if (!$tp) return response()->json(['error' => 'Registro no encontrado'], 404);

        // Incluir información adicional del producto
        $tp->producto->precios_disponibles = $tp->producto->getTiposPrecioDisponibles();

        return response()->json($tp);
    }

    // PUT /api/trabajo-productos/{id}
    public function update(Request $request, $id)
    {
        $trabajo = Trabajo::findOrFail($id);

        $validated = $request->validate([
            'nombre_cliente' => 'nullable|string|max:255',
            'descripcion'    => 'nullable|string',
            'fecha_inicio'   => 'nullable|date',
            'fecha_entrega'  => 'nullable|date',
            'descuento'      => 'nullable|numeric|min:0',
            'adicional'      => 'nullable|numeric|min:0',
            'productos'      => 'nullable|array',
            'productos.*.producto_id'     => 'required|exists:productos,id',
            'productos.*.cantidad'        => 'required|integer|min:1',
            'productos.*.tipo_precio'     => 'required|in:unidad,docena,cien',   // ← AÑADIDO
            'productos.*.precio_unitario' => 'nullable|numeric|min:0',
        ]);

        $trabajo->update($request->only([
            'nombre_cliente', 'descripcion', 'fecha_inicio', 'fecha_entrega',
            'descuento', 'adicional'
        ]));

        if (isset($validated['productos'])) {
            // Eliminar productos actuales
            $trabajo->productos()->delete();

            foreach ($validated['productos'] as $item) {
                $producto = Producto::find($item['producto_id']);

                if (!$producto || !$producto->tienePrecioTipo($item['tipo_precio'])) {
                    return response()->json([
                        'error' => "El producto #{$item['producto_id']} no tiene precio por {$item['tipo_precio']}"
                    ], 422);
                }

                $precio_unitario = $item['precio_unitario'] ?? $producto->getPrecioPorTipo($item['tipo_precio']);
                $total_linea = round($precio_unitario * $item['cantidad'], 2);

                TrabajoProducto::create([
                    'trabajo_id'      => $trabajo->id,
                    'producto_id'     => $item['producto_id'],
                    'cantidad'        => $item['cantidad'],
                    'tipo_precio'     => $item['tipo_precio'],      // ← GUARDADO
                    'precio_unitario' => $precio_unitario,
                    'total_linea'     => $total_linea,
                ]);
            }
        }

        $trabajo->recalcularTotales();
        $trabajo->load('productos.producto');

        return response()->json($trabajo);
    }


    // DELETE /api/trabajo-productos/{id}
    public function destroy($id)
    {
        $tp = TrabajoProducto::with('trabajo')->find($id);
        if (!$tp) return response()->json(['error' => 'Registro no encontrado'], 404);

        $trabajo = $tp->trabajo;
        $tp->delete();

        // Recalcular totales después de eliminar
        $trabajo->recalcularTotales();

        return response()->json(['mensaje' => 'Producto eliminado del trabajo']);
    }

    /**
     * Cambiar el tipo de precio de una línea existente
     */
    public function cambiarTipoPrecio(Request $request, $id)
    {
        $tp = TrabajoProducto::find($id);
        if (!$tp) return response()->json(['error' => 'Registro no encontrado'], 404);

        $validated = $request->validate([
            'tipo_precio' => 'required|in:unidad,docena,cien',
        ]);

        $producto = $tp->producto;
        
        if (!$producto->tienePrecioTipo($validated['tipo_precio'])) {
            return response()->json([
                'error' => "El precio por {$validated['tipo_precio']} no está disponible para este producto"
            ], 422);
        }

        $nuevoPrecio = $producto->getPrecioPorTipo($validated['tipo_precio']);
        
        $tp->update([
            'tipo_precio' => $validated['tipo_precio'],
            'precio_unitario' => $nuevoPrecio,
            'total_linea' => round($nuevoPrecio * $tp->cantidad, 2),
        ]);

        $tp->trabajo->recalcularTotales();
        $tp->load(['trabajo', 'producto']);

        return response()->json($tp);
    }
}