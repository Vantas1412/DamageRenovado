<?php

namespace App\Http\Controllers;

use App\Models\Pago;
use App\Models\Trabajo;
use Illuminate\Http\Request;

class PagoController extends Controller
{
    // GET /api/pagos
    public function index()
    {
        return Pago::with('trabajo')->get();
    }

    // POST /api/pagos
    // Registra un pago y recalcula automáticamente el campo `pagado` del trabajo.
    public function store(Request $request)
    {
        $validated = $request->validate([
            'trabajo_id' => 'required|exists:trabajos,id',
            'monto'      => 'required|numeric|min:0.01',
            'metodo'     => 'nullable|string|max:100',
            'notas'      => 'nullable|string',
        ]);

        // Validar que no se pague más de lo que se debe
        $trabajo = Trabajo::find($validated['trabajo_id']);
        $saldo   = round($trabajo->total_final - $trabajo->pagado, 2);

        if ($validated['monto'] > $saldo) {
            return response()->json([
                'error'  => 'El monto excede el saldo pendiente.',
                'saldo'  => $saldo,
                'monto'  => $validated['monto'],
            ], 422);
        }

        $pago = Pago::create($validated);
        // El hook `saved` en Pago llama automáticamente recalcularPagado()

        $pago->load('trabajo');
        return response()->json([
            'pago'         => $pago,
            'trabajo_saldo' => $pago->trabajo->saldo,
            'pagado_completo' => $pago->trabajo->pagado_completo,
        ], 201);
    }

    // GET /api/pagos/{id}
    public function show($id)
    {
        $pago = Pago::with('trabajo')->find($id);
        if (!$pago) return response()->json(['error' => 'Pago no encontrado'], 404);

        return response()->json($pago);
    }

    // PUT /api/pagos/{id}
    public function update(Request $request, $id)
    {
        $pago = Pago::find($id);
        if (!$pago) return response()->json(['error' => 'Pago no encontrado'], 404);

        $validated = $request->validate([
            'monto'  => 'sometimes|numeric|min:0.01',
            'metodo' => 'sometimes|nullable|string|max:100',
            'notas'  => 'sometimes|nullable|string',
        ]);

        $pago->update($validated);
        // El hook `saved` recalcula pagado en el trabajo

        $pago->load('trabajo');
        return response()->json($pago);
    }

    // DELETE /api/pagos/{id}
    public function destroy($id)
    {
        $pago = Pago::find($id);
        if (!$pago) return response()->json(['error' => 'Pago no encontrado'], 404);

        $pago->delete();
        // El hook `deleted` recalcula pagado en el trabajo

        return response()->json(['mensaje' => 'Pago eliminado']);
    }
}
