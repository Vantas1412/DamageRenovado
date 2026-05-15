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
        'tipo_precio',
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
     * Obtiene el precio del producto según el tipo seleccionado
     */
    public function getPrecioSegunTipo(): ?float
    {
        return $this->producto?->getPrecioPorTipo($this->tipo_precio);
    }

    /**
     * Hooks: recalcular total_linea y luego los totales del trabajo padre.
     */
    protected static function booted(): void
    {
        static::saving(function (self $tp) {
            // Si no se proporcionó precio_unitario, obtenerlo del producto según tipo
            if (empty($tp->precio_unitario) && $tp->producto && $tp->tipo_precio) {
                $tp->precio_unitario = $tp->getPrecioSegunTipo() ?? 0;
            }
            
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