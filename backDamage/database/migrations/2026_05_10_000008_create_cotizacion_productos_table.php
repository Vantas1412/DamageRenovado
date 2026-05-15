<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('cotizacion_productos', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('cotizacion_id');
            $table->unsignedBigInteger('producto_id');
            $table->integer('cantidad')->default(1);
            $table->enum('tipo_precio', ['unidad', 'docena', 'cien'])->default('unidad')->comment('Tipo de precio aplicado');
            $table->decimal('precio_unitario', 10, 2)->comment('Precio según tipo seleccionado');
            $table->decimal('total_linea', 10, 2);
            $table->timestamps();

            $table->foreign('cotizacion_id')
                  ->references('id')->on('cotizaciones')
                  ->onDelete('cascade')
                  ->onUpdate('cascade');

            $table->foreign('producto_id')
                  ->references('id')->on('productos')
                  ->onDelete('restrict')
                  ->onUpdate('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('cotizacion_productos');
    }
};