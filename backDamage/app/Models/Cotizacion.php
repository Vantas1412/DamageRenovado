<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cotizacion extends Model
{
    protected $table = 'cotizaciones';

    protected $fillable = [
        'cliente',
        'descripcion',
        'fecha_inicio',    // ← NUEVO
        'fecha_entrega',   // ← NUEVO
        'subtotal',
        'descuento',
        'adicional',
        'total',
        'estado',
    ];

    protected $casts = [
        'fecha_inicio'  => 'date',    // ← NUEVO
        'fecha_entrega' => 'date',    // ← NUEVO
        'subtotal'      => 'float',
        'descuento'     => 'float',
        'adicional'     => 'float',
        'total'         => 'float',
    ];

    // ─── RELACIONES ──────────────────────────────────────────────────────────

    public function productos()
    {
        return $this->hasMany(CotizacionProducto::class, 'cotizacion_id');
    }

    // ─── LÓGICA DE NEGOCIO ───────────────────────────────────────────────────

    /**
     * Recalcula subtotal y total a partir de los productos asociados.
     * subtotal = suma de total_linea de cotizacion_productos
     * total    = subtotal - descuento + adicional
     */
    public function recalcularTotales(): void
    {
        $subtotal = $this->productos()->sum('total_linea');

        $this->subtotal = round($subtotal, 2);
        $this->total    = round($subtotal - ($this->descuento ?? 0) + ($this->adicional ?? 0), 2);
        $this->save();
    }
}