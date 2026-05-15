<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('productos', function (Blueprint $table) {
            $table->id();
            $table->string('categoria', 100);
            $table->string('descripcion', 255);
            
            // Todos los precios son nullable
            $table->decimal('precio_unidad', 10, 2)->nullable()->comment('Precio por unidad');
            $table->decimal('precio_docena', 10, 2)->nullable()->comment('Precio por docena');
            $table->decimal('precio_cien', 10, 2)->nullable()->comment('Precio por 100 unidades');
            
            $table->unsignedBigInteger('imagen_principal')->nullable()->comment('FK imagen principal');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('productos');
    }
};