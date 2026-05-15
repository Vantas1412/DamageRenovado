<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('pagos', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('trabajo_id');
            $table->decimal('monto', 10, 2);
            $table->timestamp('fecha')->useCurrent();
            $table->string('metodo', 100)->nullable();
            $table->text('notas')->nullable();
            $table->timestamps();

            $table->foreign('trabajo_id')
                  ->references('id')->on('trabajos')
                  ->onDelete('cascade')
                  ->onUpdate('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('pagos');
    }
};