<?php

namespace App\Http\Controllers;

use App\Models\Trabajo;
use App\Models\Producto;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TrabajoController extends Controller
{
    // GET /api/trabajos
    public function index()
    {
        return Trabajo::with(['productos.producto', 'pagos'])
            ->get()
            ->map(fn($t) => $this->formatTrabajo($t));
    }

    // POST /api/trabajos
    public function store(Request $request)
    {
        $validated = $request->validate([
            'descripcion'        => 'nullable|string|max:255',
            'nombre_cliente'     => 'nullable|string|max:255',
            'fecha_inicio'       => 'nullable|date',
            'fecha_entrega'      => 'nullable|date',
            'descuento'          => 'nullable|numeric|min:0',
            'adicional'          => 'nullable|numeric|min:0',

            // Productos opcionales al crear el trabajo
            'productos'                       => 'nullable|array',
            'productos.*.producto_id'         => 'required_with:productos|exists:productos,id',
            'productos.*.cantidad'            => 'required_with:productos|integer|min:1',
            'productos.*.tipo_precio'         => 'required_with:productos|in:unidad,docena,cien',   // ← NUEVO
            'productos.*.precio_unitario'     => 'nullable|numeric|min:0',
        ]);

        DB::beginTransaction();
        try {
            $trabajo = Trabajo::create([
                'descripcion'    => $validated['descripcion'] ?? null,
                'nombre_cliente' => $validated['nombre_cliente'] ?? null,
                'fecha_inicio'   => $validated['fecha_inicio'] ?? null,
                'fecha_entrega'  => $validated['fecha_entrega'] ?? null,
                'descuento'      => $validated['descuento']   ?? 0,
                'adicional'      => $validated['adicional']   ?? 0,
                'subtotal'       => 0,
                'total_final'    => 0,
                'pagado'         => 0,
            ]);

            // Agregar productos si vienen en el request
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
                    $precioUnitario = $item['precio_unitario']
                        ?: $producto->getPrecioPorTipo($item['tipo_precio']);

                    $trabajo->productos()->create([
                        'producto_id'     => $item['producto_id'],
                        'cantidad'        => $item['cantidad'],
                        'tipo_precio'     => $item['tipo_precio'],           // ← ¡GUARDAR!
                        'precio_unitario' => $precioUnitario,
                        'total_linea'     => round($precioUnitario * $item['cantidad'], 2),
                    ]);
                }
            }

            // Recalcular totales
            $trabajo->recalcularTotales();

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['error' => 'Error al crear trabajo: ' . $e->getMessage()], 500);
        }

        $trabajo->load(['productos.producto', 'pagos']);
        return response()->json($this->formatTrabajo($trabajo), 201);
    }

    // GET /api/trabajos/{id}
    public function show($id)
    {
        $trabajo = Trabajo::with(['productos.producto', 'pagos'])->find($id);
        if (!$trabajo) return response()->json(['error' => 'Trabajo no encontrado'], 404);

        return response()->json($this->formatTrabajo($trabajo));
    }

    // PUT /api/trabajos/{id}
    public function update(Request $request, $id)
    {
        $trabajo = Trabajo::find($id);
        if (!$trabajo) return response()->json(['error' => 'Trabajo no encontrado'], 404);

        $validated = $request->validate([
            'descripcion'     => 'sometimes|nullable|string|max:255',
            'nombre_cliente'  => 'sometimes|nullable|string|max:255',
            'fecha_inicio'    => 'sometimes|nullable|date',
            'fecha_entrega'   => 'sometimes|nullable|date',
            'descuento'       => 'sometimes|numeric|min:0',
            'adicional'       => 'sometimes|numeric|min:0',
        ]);

        $trabajo->update($validated);

        // Si cambian descuento o adicional, recalcular totales
        if (isset($validated['descuento']) || isset($validated['adicional'])) {
            $trabajo->recalcularTotales();
        }

        $trabajo->load(['productos.producto', 'pagos']);
        return response()->json($this->formatTrabajo($trabajo));
    }

    // DELETE /api/trabajos/{id}
    public function destroy($id)
    {
        $trabajo = Trabajo::find($id);
        if (!$trabajo) return response()->json(['error' => 'Trabajo no encontrado'], 404);

        $trabajo->delete();
        return response()->json(['mensaje' => 'Trabajo eliminado']);
    }

    // ─── HELPERS ─────────────────────────────────────────────────────────────

    private function formatTrabajo(Trabajo $t): array
    {
        return [
            'id'              => $t->id,
            'descripcion'     => $t->descripcion,
            'nombre_cliente'  => $t->nombre_cliente,
            'fecha_inicio'    => $t->fecha_inicio,
            'fecha_entrega'   => $t->fecha_entrega,
            'subtotal'        => $t->subtotal,
            'descuento'       => $t->descuento,
            'adicional'       => $t->adicional,
            'total_final'     => $t->total_final,
            'pagado'          => $t->pagado,
            'saldo'           => $t->saldo,
            'pagado_completo' => $t->pagado_completo,
            'productos'       => $t->productos,
            'pagos'           => $t->pagos,
            'created_at'      => $t->created_at,
            'updated_at'      => $t->updated_at,
        ];
    }
}