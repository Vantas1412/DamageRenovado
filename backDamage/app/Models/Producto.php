<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Producto extends Model
{
    protected $table = 'productos';

    protected $fillable = [
        'categoria',
        'descripcion',
        'precio',
        'imagen_principal',
    ];

    protected $casts = [
        'precio' => 'float',
    ];

    public function imagenes()
    {
        return $this->hasMany(Imagen::class, 'producto_id');
    }

    public function imagenPrincipal()
    {
        return $this->belongsTo(Imagen::class, 'imagen_principal');
    }
}
