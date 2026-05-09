<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Trabajo extends Model
{
    protected $table = 'trabajos';

    protected $fillable = [
        'descripcion',
        'nombre_cliente',
        'fecha_inicio',    // ← NUEVO
        'fecha_entrega',   // ← NUEVO
        'subtotal',
        'descuento',
        'adicional',
        'total_final',
        'pagado',
    ];

    protected $casts = [
        'fecha_inicio'  => 'date',    // ← NUEVO
        'fecha_entrega' => 'date',    // ← NUEVO
        'subtotal'      => 'float',
        'descuento'     => 'float',
        'adicional'     => 'float',
        'total_final'   => 'float',
        'pagado'        => 'float',
    ];

    // ─── RELACIONES ──────────────────────────────────────────────────────────

    public function productos()
    {
        return $this->hasMany(TrabajoProducto::class, 'trabajo_id');
    }

    public function pagos()
    {
        return $this->hasMany(Pago::class, 'trabajo_id');
    }

    // ─── ATRIBUTOS CALCULADOS ────────────────────────────────────────────────

    /** Saldo pendiente de pago */
    public function getSaldoAttribute(): float
    {
        return round($this->total_final - $this->pagado, 2);
    }

    /** ¿Está completamente pagado? */
    public function getPagadoCompletoAttribute(): bool
    {
        return $this->pagado >= $this->total_final;
    }

    // ─── LÓGICA DE NEGOCIO ───────────────────────────────────────────────────

    /**
     * Recalcula subtotal y total_final a partir de los productos asociados.
     * subtotal    = suma de (precio_unitario * cantidad)
     * total_final = subtotal - descuento + adicional
     */
    public function recalcularTotales(): void
    {
        $subtotal = $this->productos()->sum('total_linea');

        $this->subtotal    = round($subtotal, 2);
        $this->total_final = round($subtotal - $this->descuento + $this->adicional, 2);
        $this->save();
    }

    /**
     * Recalcula el campo `pagado` sumando todos los pagos reales de la BD.
     */
    public function recalcularPagado(): void
    {
        $this->pagado = round($this->pagos()->sum('monto'), 2);
        $this->save();
    }
}