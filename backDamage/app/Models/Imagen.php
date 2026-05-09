<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Imagen extends Model
{
    protected $table = 'imagenes';

    protected $fillable = [
        'producto_id',
        'imagen_path',
    ];

    protected $appends = ['url'];

    public function producto()
    {
        return $this->belongsTo(Producto::class, 'producto_id');
    }

    public function getUrlAttribute(): string
    {
        return asset($this->imagen_path);
    }
}
