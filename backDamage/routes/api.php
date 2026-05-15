<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductoController;
use App\Http\Controllers\ImagenController;
use App\Http\Controllers\TrabajoController;
use App\Http\Controllers\TrabajoProductoController;
use App\Http\Controllers\PagoController;
use App\Http\Controllers\CotizacionController;
use App\Http\Controllers\CotizacionProductoController;
use App\Http\Controllers\CategoriaController;
use App\Http\Controllers\SubcategoriaController;
use Illuminate\Support\Facades\File;
use App\Http\Controllers\AuthController;

/*
|--------------------------------------------------------------------------
| RUTAS PÚBLICAS (no requieren autenticación)
|--------------------------------------------------------------------------
*/

// Autenticación
Route::post('/login', [AuthController::class, 'login']);

// Imagen de producto (para visualización)
Route::get('/storage/productos/{filename}', function ($filename) {
    $path = public_path('productos/' . basename($filename));
    if (!File::exists($path)) {
        abort(404, 'Imagen no encontrada');
    }
    return response()->file($path, [
        'Content-Type'                => File::mimeType($path),
        'Access-Control-Allow-Origin' => '*',
    ]);
})->where('filename', '.*');

// Categorías y subcategorías (lectura pública — para poblar selects en el frontend)
Route::get('categorias',                      [CategoriaController::class,    'index']);
Route::get('categorias/{id}',                 [CategoriaController::class,    'show']);
Route::get('subcategorias',                   [SubcategoriaController::class, 'index']); // acepta ?categoria_id=X
Route::get('subcategorias/{id}',              [SubcategoriaController::class, 'show']);

// Consulta de productos (cliente final)
Route::prefix('productos')->group(function () {
    Route::get('/',                              [ProductoController::class, 'index']);
    Route::get('/buscar',                        [ProductoController::class, 'search']);
    Route::get('/{id}',                          [ProductoController::class, 'show']);
    Route::get('/{id}/precios-disponibles',      [ProductoController::class, 'preciosDisponibles']);
});

/*
|--------------------------------------------------------------------------
| RUTAS PROTEGIDAS (requieren token de Sanctum)
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    // Datos del usuario y cierre de sesión
    Route::post('/logout',  [AuthController::class, 'logout']);
    Route::get('/user',     [AuthController::class, 'user']);

    // CRUD de categorías (admin)
    Route::post('categorias',         [CategoriaController::class, 'store']);
    Route::put('categorias/{id}',     [CategoriaController::class, 'update']);
    Route::delete('categorias/{id}',  [CategoriaController::class, 'destroy']);

    // CRUD de subcategorías (admin)
    Route::post('subcategorias',         [SubcategoriaController::class, 'store']);
    Route::put('subcategorias/{id}',     [SubcategoriaController::class, 'update']);
    Route::delete('subcategorias/{id}',  [SubcategoriaController::class, 'destroy']);

    // CRUD completo de productos (admin)
    Route::prefix('productos')->group(function () {
        Route::post('/',                         [ProductoController::class, 'store']);
        Route::put('/{id}',                      [ProductoController::class, 'update']);
        Route::delete('/{id}',                   [ProductoController::class, 'destroy']);
        Route::post('/{id}/restaurar',           [ProductoController::class, 'restore']);
        Route::post('/{id}/calcular-precio',     [ProductoController::class, 'calcularPrecio']);
    });

    // Imágenes (solo administración)
    Route::prefix('imagenes')->group(function () {
        Route::get('/',        [ImagenController::class, 'index']);
        Route::post('/',       [ImagenController::class, 'store']);
        Route::get('/{id}',    [ImagenController::class, 'show']);
        Route::put('/{id}',    [ImagenController::class, 'update']);
        Route::delete('/{id}', [ImagenController::class, 'destroy']);
    });

    // Trabajos
    Route::prefix('trabajos')->group(function () {
        Route::get('/',        [TrabajoController::class, 'index']);
        Route::post('/',       [TrabajoController::class, 'store']);
        Route::get('/{id}',    [TrabajoController::class, 'show']);
        Route::put('/{id}',    [TrabajoController::class, 'update']);
        Route::delete('/{id}', [TrabajoController::class, 'destroy']);
    });

    // Trabajo Productos
    Route::prefix('trabajo-productos')->group(function () {
        Route::get('/',              [TrabajoProductoController::class, 'index']);
        Route::post('/',             [TrabajoProductoController::class, 'store']);
        Route::get('/{id}',          [TrabajoProductoController::class, 'show']);
        Route::put('/{id}',          [TrabajoProductoController::class, 'update']);
        Route::delete('/{id}',       [TrabajoProductoController::class, 'destroy']);
        Route::put('/{id}/cambiar-tipo-precio', [TrabajoProductoController::class, 'cambiarTipoPrecio']);
    });

    // Pagos
    Route::prefix('pagos')->group(function () {
        Route::get('/',        [PagoController::class, 'index']);
        Route::post('/',       [PagoController::class, 'store']);
        Route::get('/{id}',    [PagoController::class, 'show']);
        Route::put('/{id}',    [PagoController::class, 'update']);
        Route::delete('/{id}', [PagoController::class, 'destroy']);
    });

    // Cotizaciones
    Route::prefix('cotizaciones')->group(function () {
        Route::get('/',                        [CotizacionController::class, 'index']);
        Route::post('/',                       [CotizacionController::class, 'store']);
        Route::get('/{id}',                    [CotizacionController::class, 'show']);
        Route::put('/{id}',                    [CotizacionController::class, 'update']);
        Route::delete('/{id}',                 [CotizacionController::class, 'destroy']);
        Route::post('/{id}/convertir-trabajo', [CotizacionController::class, 'convertirATrabajo']);
    });

    // Cotización Productos
    Route::prefix('cotizacion-productos')->group(function () {
        Route::get('/',              [CotizacionProductoController::class, 'index']);
        Route::post('/',             [CotizacionProductoController::class, 'store']);
        Route::get('/{id}',          [CotizacionProductoController::class, 'show']);
        Route::put('/{id}',          [CotizacionProductoController::class, 'update']);
        Route::delete('/{id}',       [CotizacionProductoController::class, 'destroy']);
        Route::put('/{id}/cambiar-tipo-precio', [CotizacionProductoController::class, 'cambiarTipoPrecio']);
    });
});
