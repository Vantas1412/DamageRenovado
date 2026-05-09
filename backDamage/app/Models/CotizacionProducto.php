<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CotizacionProducto extends Model
{
    protected $table = 'cotizacion_productos';

    protected $fillable = [
        'cotizacion_id',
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

    public function cotizacion()
    {
        return $this->belongsTo(Cotizacion::class);
    }

    public function producto()
    {
        return $this->belongsTo(Producto::class);
    }

    // ─── HOOKS ───────────────────────────────────────────────────────────────

    protected static function booted(): void
    {
        static::saving(function (self $cp) {
            $cp->total_linea = round($cp->precio_unitario * $cp->cantidad, 2);
        });

        static::saved(function (self $cp) {
            $cp->cotizacion?->recalcularTotales();
        });

        static::deleted(function (self $cp) {
            $cp->cotizacion?->recalcularTotales();
        });
    }
}
