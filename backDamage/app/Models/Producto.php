<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class Producto extends Model
{
    use SoftDeletes;

    protected $table = 'productos';

    protected $fillable = [
        'categoria_id',      // ← FK obligatoria (reemplaza 'categoria')
        'subcategoria_id',   // ← FK opcional
        'descripcion',
        'precio_unidad',
        'precio_docena',
        'precio_cien',
        'imagen_principal',
        'activo',
    ];

    protected $casts = [
        'precio_unidad' => 'float',
        'precio_docena' => 'float',
        'precio_cien'   => 'float',
        'activo'        => 'boolean',
    ];

    protected $dates = ['deleted_at'];

    // ─── Evento al hacer soft-delete ──────────────────────────
    protected static function booted()
    {
        static::deleting(function (Producto $producto) {
            // 1. Marcar como inactivo
            $producto->activo = false;
            $producto->save();

            // 2. Eliminar imágenes excepto la principal
            $imagenPrincipalId = $producto->imagen_principal;

            $imagenesABorrar = $producto->imagenes()
                ->when($imagenPrincipalId, function ($query) use ($imagenPrincipalId) {
                    $query->where('id', '!=', $imagenPrincipalId);
                })
                ->get();

            foreach ($imagenesABorrar as $imagen) {
                if ($imagen->imagen_path && Storage::disk('public')->exists($imagen->imagen_path)) {
                    Storage::disk('public')->delete($imagen->imagen_path);
                }
                $imagen->delete();
            }
        });
    }

    // ─── Relaciones ──────────────────────────────────────────

    public function categoria()
    {
        return $this->belongsTo(Categoria::class);
    }

    public function subcategoria()
    {
        return $this->belongsTo(Subcategoria::class);
    }

    public function imagenes()
    {
        return $this->hasMany(Imagen::class, 'producto_id');
    }

    public function imagenPrincipal()
    {
        return $this->belongsTo(Imagen::class, 'imagen_principal');
    }

    // ─── Lógica de precios ────────────────────────────────────

    public function getPrecioPorTipo(string $tipo = 'unidad'): ?float
    {
        return match($tipo) {
            'docena' => $this->precio_docena,
            'cien'   => $this->precio_cien,
            default  => $this->precio_unidad,
        };
    }

    public function tienePrecioTipo(string $tipo): bool
    {
        return !is_null($this->getPrecioPorTipo($tipo));
    }

    public function getTiposPrecioDisponibles(): array
    {
        $tipos = [];
        if (!is_null($this->precio_unidad)) $tipos['unidad'] = $this->precio_unidad;
        if (!is_null($this->precio_docena)) $tipos['docena'] = $this->precio_docena;
        if (!is_null($this->precio_cien))   $tipos['cien']   = $this->precio_cien;
        return $tipos;
    }

    public function calcularTotal(int $cantidad, string $tipo = 'unidad'): ?float
    {
        $precio = $this->getPrecioPorTipo($tipo);
        return is_null($precio) ? null : $precio * $cantidad;
    }
}
