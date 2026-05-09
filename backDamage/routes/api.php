<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| CONTROLADORES
|--------------------------------------------------------------------------
*/

use App\Http\Controllers\ProductoController;
use App\Http\Controllers\ImagenController;
use App\Http\Controllers\TrabajoController;
use App\Http\Controllers\TrabajoProductoController;
use App\Http\Controllers\PagoController;
use App\Http\Controllers\CotizacionController;
use App\Http\Controllers\CotizacionProductoController;
use Illuminate\Support\Facades\File;    
/*
|--------------------------------------------------------------------------
| PRODUCTOS
|--------------------------------------------------------------------------
*/
Route::prefix('productos')->group(function () {
    Route::get('/',         [ProductoController::class, 'index']);
    Route::post('/',        [ProductoController::class, 'store']);
    Route::get('/buscar',   [ProductoController::class, 'search']);
    Route::get('/{id}',     [ProductoController::class, 'show']);
    Route::put('/{id}',     [ProductoController::class, 'update']);
    Route::delete('/{id}',  [ProductoController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| IMÁGENES
|--------------------------------------------------------------------------
*/
Route::prefix('imagenes')->group(function () {
    Route::get('/',        [ImagenController::class, 'index']);
    Route::post('/',       [ImagenController::class, 'store']);
    Route::get('/{id}',    [ImagenController::class, 'show']);
    Route::put('/{id}',    [ImagenController::class, 'update']);
    Route::delete('/{id}', [ImagenController::class, 'destroy']);
});
Route::get('/storage/productos/{filename}', function ($filename) {
    $path = public_path('productos/' . basename($filename));

    if (!File::exists($path)) {
        abort(404, 'Imagen no encontrada');
    }

    return response()->file($path, [
        'Content-Type' => File::mimeType($path),
        'Access-Control-Allow-Origin' => '*',
    ]);
})->where('filename', '.*');

/*
|--------------------------------------------------------------------------
| TRABAJOS
|--------------------------------------------------------------------------
*/
Route::prefix('trabajos')->group(function () {
    Route::get('/',        [TrabajoController::class, 'index']);
    Route::post('/',       [TrabajoController::class, 'store']);
    Route::get('/{id}',    [TrabajoController::class, 'show']);
    Route::put('/{id}',    [TrabajoController::class, 'update']);
    Route::delete('/{id}', [TrabajoController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| TRABAJO PRODUCTOS
|--------------------------------------------------------------------------
*/
Route::prefix('trabajo-productos')->group(function () {
    Route::get('/',        [TrabajoProductoController::class, 'index']);
    Route::post('/',       [TrabajoProductoController::class, 'store']);
    Route::get('/{id}',    [TrabajoProductoController::class, 'show']);
    Route::put('/{id}',    [TrabajoProductoController::class, 'update']);
    Route::delete('/{id}', [TrabajoProductoController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| PAGOS
|--------------------------------------------------------------------------
*/
Route::prefix('pagos')->group(function () {
    Route::get('/',        [PagoController::class, 'index']);
    Route::post('/',       [PagoController::class, 'store']);
    Route::get('/{id}',    [PagoController::class, 'show']);
    Route::put('/{id}',    [PagoController::class, 'update']);
    Route::delete('/{id}', [PagoController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| COTIZACIONES
|--------------------------------------------------------------------------
*/
Route::prefix('cotizaciones')->group(function () {
    Route::get('/',                          [CotizacionController::class, 'index']);
    Route::post('/',                         [CotizacionController::class, 'store']);
    Route::get('/{id}',                      [CotizacionController::class, 'show']);
    Route::put('/{id}',                      [CotizacionController::class, 'update']);
    Route::delete('/{id}',                   [CotizacionController::class, 'destroy']);
    Route::post('/{id}/convertir-trabajo',   [CotizacionController::class, 'convertirATrabajo']);
});

/*
|--------------------------------------------------------------------------
| COTIZACION PRODUCTOS
|--------------------------------------------------------------------------
*/
Route::prefix('cotizacion-productos')->group(function () {
    Route::get('/',        [CotizacionProductoController::class, 'index']);
    Route::post('/',       [CotizacionProductoController::class, 'store']);
    Route::get('/{id}',    [CotizacionProductoController::class, 'show']);
    Route::put('/{id}',    [CotizacionProductoController::class, 'update']);
    Route::delete('/{id}', [CotizacionProductoController::class, 'destroy']);
});
