<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TrabajoProducto extends Model
{
    protected $table = 'trabajo_productos';

    protected $fillable = [
        'trabajo_id',
        'producto_id',
        'cantidad',
        'precio_unitario',
        'total_linea',
    ];

    protected $casts = [
        'cantidad'        => 'integer',
        'precio_unitario' => 'float',
        'total_linea'     => 'float',
    ];

    // ─── RELACIONES ──────────────────────────────────────────────────────────

    public function trabajo()
    {
        return $this->belongsTo(Trabajo::class);
    }

    public function producto()
    {
        return $this->belongsTo(Producto::class);
    }

    // ─── LÓGICA DE NEGOCIO ───────────────────────────────────────────────────

    /**
     * Recalcula total_linea = precio_unitario * cantidad
     */
    public function calcularTotalLinea(): void
    {
        $this->total_linea = round($this->precio_unitario * $this->cantidad, 2);
    }

    /**
     * Hooks: recalcular total_linea y luego los totales del trabajo padre.
     */
    protected static function booted(): void
    {
        static::saving(function (self $tp) {
            $tp->total_linea = round($tp->precio_unitario * $tp->cantidad, 2);
        });

        static::saved(function (self $tp) {
            $tp->trabajo?->recalcularTotales();
        });

        static::deleted(function (self $tp) {
            $tp->trabajo?->recalcularTotales();
        });
    }
}
