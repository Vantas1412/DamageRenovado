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

    public function cotizacion()
    {
        return $this->belongsTo(Cotizacion::class);
    }

    public function producto()
    {
        return $this->belongsTo(Producto::class);
    }

    // ─── LÓGICA DE NEGOCIO ───────────────────────────────────────────────────

    /**
     * Obtiene el precio del producto según el tipo seleccionado
     */
    public function getPrecioSegunTipo(): ?float
    {
        return $this->producto?->getPrecioPorTipo($this->tipo_precio);
    }

    /**
     * Calcula el total de la línea
     */
    public function calcularTotalLinea(): void
    {
        $this->total_linea = round($this->precio_unitario * $this->cantidad, 2);
    }

    // ─── HOOKS ───────────────────────────────────────────────────────────────

    protected static function booted(): void
    {
        static::saving(function (self $cp) {
            // Si no se proporcionó precio_unitario, obtenerlo del producto según tipo
            if (empty($cp->precio_unitario) && $cp->producto && $cp->tipo_precio) {
                $cp->precio_unitario = $cp->getPrecioSegunTipo() ?? 0;
            }
            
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