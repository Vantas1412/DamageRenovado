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
    // ─── CotizacionController.php ─────────────────────────────

public function store(Request $request)
{
    $validated = $request->validate([
        'cliente'       => 'required|string|max:255',
        'descripcion'   => 'nullable|string',
        'fecha_inicio'  => 'nullable|date',
        'fecha_entrega' => 'nullable|date',
        'descuento'     => 'nullable|numeric|min:0',
        'adicional'     => 'nullable|numeric|min:0',
        'estado'        => 'nullable|in:pendiente,aprobada,rechazada',
        'productos'     => 'nullable|array',
        'productos.*.producto_id'     => 'required|exists:productos,id',
        'productos.*.cantidad'        => 'required|integer|min:1',
        'productos.*.tipo_precio'     => 'required|in:unidad,docena,cien',
        'productos.*.precio_unitario' => 'nullable|numeric|min:0',
    ]);

    // Crear cotización
    $cotizacion = Cotizacion::create([
        'cliente'       => $validated['cliente'],
        'descripcion'   => $validated['descripcion'] ?? null,
        'fecha_inicio'  => $validated['fecha_inicio'] ?? null,
        'fecha_entrega' => $validated['fecha_entrega'] ?? null,
        'descuento'     => $validated['descuento'] ?? 0,
        'adicional'     => $validated['adicional'] ?? 0,
        'estado'        => $validated['estado'] ?? 'pendiente',
        'subtotal'      => 0,   // se recalcula después
        'total'         => 0,
    ]);

    // Productos
    if (!empty($validated['productos'])) {
        foreach ($validated['productos'] as $item) {
            $producto = Producto::find($item['producto_id']);

            // Validar que el tipo de precio existe para el producto
            if (!$producto || !$producto->tienePrecioTipo($item['tipo_precio'])) {
                return response()->json([
                    'error' => "El producto #{$item['producto_id']} no tiene precio por {$item['tipo_precio']}"
                ], 422);
            }

            $precio_unitario = $item['precio_unitario'] ?? $producto->getPrecioPorTipo($item['tipo_precio']);
            $total_linea = round($precio_unitario * $item['cantidad'], 2);

            CotizacionProducto::create([
                'cotizacion_id'   => $cotizacion->id,
                'producto_id'     => $item['producto_id'],
                'cantidad'        => $item['cantidad'],
                'tipo_precio'     => $item['tipo_precio'],      // <-- AQUÍ
                'precio_unitario' => $precio_unitario,
                'total_linea'     => $total_linea,
            ]);
        }
    }

    $cotizacion->recalcularTotales();
    $cotizacion->load('productos.producto');

    return response()->json($cotizacion, 201);
}

    // GET /api/cotizacion-productos/{id}
    public function show($id)
    {
        $cp = CotizacionProducto::with(['cotizacion', 'producto'])->find($id);
        if (!$cp) return response()->json(['error' => 'Registro no encontrado'], 404);

        // Incluir información adicional del producto
        if ($cp->producto) {
            $cp->producto->precios_disponibles = $cp->producto->getTiposPrecioDisponibles();
        }

        return response()->json($cp);
    }

    // PUT /api/cotizacion-productos/{id}
public function update(Request $request, $id)
{
    $cotizacion = Cotizacion::findOrFail($id);

    $validated = $request->validate([
        'cliente'       => 'sometimes|string|max:255',
        'descripcion'   => 'nullable|string',
        'fecha_inicio'  => 'nullable|date',
        'fecha_entrega' => 'nullable|date',
        'descuento'     => 'nullable|numeric|min:0',
        'adicional'     => 'nullable|numeric|min:0',
        'estado'        => 'nullable|in:pendiente,aprobada,rechazada',
        'productos'     => 'nullable|array',
        'productos.*.producto_id'     => 'required|exists:productos,id',
        'productos.*.cantidad'        => 'required|integer|min:1',
        'productos.*.tipo_precio'     => 'required|in:unidad,docena,cien',
        'productos.*.precio_unitario' => 'nullable|numeric|min:0',
    ]);

    // Actualizar datos generales
    $cotizacion->update($request->only([
        'cliente', 'descripcion', 'fecha_inicio', 'fecha_entrega',
        'descuento', 'adicional', 'estado'
    ]));

    // Si se envían productos, reemplazar la lista completa
    if (isset($validated['productos'])) {
        // Eliminar los productos actuales
        $cotizacion->productos()->delete();

        foreach ($validated['productos'] as $item) {
            $producto = Producto::find($item['producto_id']);

            if (!$producto || !$producto->tienePrecioTipo($item['tipo_precio'])) {
                return response()->json([
                    'error' => "El producto #{$item['producto_id']} no tiene precio por {$item['tipo_precio']}"
                ], 422);
            }

            $precio_unitario = $item['precio_unitario'] ?? $producto->getPrecioPorTipo($item['tipo_precio']);
            $total_linea = round($precio_unitario * $item['cantidad'], 2);

            CotizacionProducto::create([
                'cotizacion_id'   => $cotizacion->id,
                'producto_id'     => $item['producto_id'],
                'cantidad'        => $item['cantidad'],
                'tipo_precio'     => $item['tipo_precio'],      // <-- AQUÍ
                'precio_unitario' => $precio_unitario,
                'total_linea'     => $total_linea,
            ]);
        }
    }

    $cotizacion->recalcularTotales();
    $cotizacion->load('productos.producto');

    return response()->json($cotizacion);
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

    /**
     * Cambiar el tipo de precio de una línea de cotización
     */
    public function cambiarTipoPrecio(Request $request, $id)
    {
        $cp = CotizacionProducto::find($id);
        if (!$cp) return response()->json(['error' => 'Registro no encontrado'], 404);

        $validated = $request->validate([
            'tipo_precio' => 'required|in:unidad,docena,cien',
        ]);

        $producto = $cp->producto;
        
        if (!$producto->tienePrecioTipo($validated['tipo_precio'])) {
            return response()->json([
                'error' => "El precio por {$validated['tipo_precio']} no está disponible para este producto"
            ], 422);
        }

        $nuevoPrecio = $producto->getPrecioPorTipo($validated['tipo_precio']);
        
        $cp->update([
            'tipo_precio' => $validated['tipo_precio'],
            'precio_unitario' => $nuevoPrecio,
            'total_linea' => round($nuevoPrecio * $cp->cantidad, 2),
        ]);

        $cp->cotizacion->recalcularTotales();
        $cp->load(['cotizacion', 'producto']);

        return response()->json($cp);
    }

    /**
     * Duplicar productos de una cotización a un trabajo
     */
    public function convertirATrabajo(Request $request, $cotizacionId)
    {
        $productos = CotizacionProducto::where('cotizacion_id', $cotizacionId)->get();
        
        if ($productos->isEmpty()) {
            return response()->json(['error' => 'La cotización no tiene productos'], 404);
        }

        $validated = $request->validate([
            'trabajo_id' => 'required|exists:trabajos,id',
        ]);

        $nuevosProductos = [];
        
        foreach ($productos as $cp) {
            $nuevosProductos[] = [
                'trabajo_id' => $validated['trabajo_id'],
                'producto_id' => $cp->producto_id,
                'cantidad' => $cp->cantidad,
                'tipo_precio' => $cp->tipo_precio,
                'precio_unitario' => $cp->precio_unitario,
                'total_linea' => $cp->total_linea,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        // Insertar en trabajo_productos
        \App\Models\TrabajoProducto::insert($nuevosProductos);

        return response()->json([
            'mensaje' => 'Productos convertidos exitosamente',
            'cantidad' => count($nuevosProductos)
        ]);
    }
}