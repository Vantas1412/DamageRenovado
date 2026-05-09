<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pago extends Model
{
    protected $table = 'pagos';

    protected $fillable = [
        'trabajo_id',
        'monto',
        'fecha',
        'metodo',
        'notas',
    ];

    protected $casts = [
        'monto' => 'float',
        'fecha' => 'datetime',
    ];

    // ─── RELACIONES ──────────────────────────────────────────────────────────

    public function trabajo()
    {
        return $this->belongsTo(Trabajo::class, 'trabajo_id');
    }

    // ─── HOOKS ───────────────────────────────────────────────────────────────

    /**
     * Cada vez que se crea, actualiza o elimina un pago,
     * se recalcula automáticamente el campo `pagado` en el trabajo padre.
     */
    protected static function booted(): void
    {
        static::saved(function (self $pago) {
            $pago->trabajo?->recalcularPagado();
        });

        static::deleted(function (self $pago) {
            $pago->trabajo?->recalcularPagado();
        });
    }
}
