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
            'fecha_inicio'       => 'nullable|date',     // ← NUEVO
            'fecha_entrega'      => 'nullable|date',     // ← NUEVO
            'descuento'          => 'nullable|numeric|min:0',
            'adicional'          => 'nullable|numeric|min:0',

            // Productos opcionales al crear el trabajo
            'productos'          => 'nullable|array',
            'productos.*.producto_id'     => 'required_with:productos|exists:productos,id',
            'productos.*.cantidad'        => 'required_with:productos|integer|min:1',
            'productos.*.precio_unitario' => 'nullable|numeric|min:0',
        ]);

        DB::beginTransaction();
        try {
            $trabajo = Trabajo::create([
                'descripcion'    => $validated['descripcion'] ?? null,
                'nombre_cliente' => $validated['nombre_cliente'] ?? null,
                'fecha_inicio'   => $validated['fecha_inicio'] ?? null,   // ← NUEVO
                'fecha_entrega'  => $validated['fecha_entrega'] ?? null,  // ← NUEVO
                'descuento'      => $validated['descuento']   ?? 0,
                'adicional'      => $validated['adicional']   ?? 0,
                'subtotal'       => 0,
                'total_final'    => 0,
                'pagado'         => 0,
            ]);

            // Agregar productos si vienen en el request
            if (!empty($validated['productos'])) {
                foreach ($validated['productos'] as $item) {
                    $precioUnitario = $item['precio_unitario']
                        ?? Producto::find($item['producto_id'])->precio;

                    $trabajo->productos()->create([
                        'producto_id'     => $item['producto_id'],
                        'cantidad'        => $item['cantidad'],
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
            'fecha_inicio'    => 'sometimes|nullable|date',    // ← NUEVO
            'fecha_entrega'   => 'sometimes|nullable|date',    // ← NUEVO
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
            'fecha_inicio'    => $t->fecha_inicio,    // ← NUEVO
            'fecha_entrega'   => $t->fecha_entrega,   // ← NUEVO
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