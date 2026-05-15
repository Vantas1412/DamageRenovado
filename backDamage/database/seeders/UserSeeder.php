<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;

class UserSeeder extends Seeder
{
    public function run(): void
    {   User::truncate();
        User::create([
            'name'     => 'Damage',
            'email'    => 'damage@example.com',
            'password' => '75857639',       // ← texto plano
        ]);

        User::create([
            'name'     => 'Vantas',
            'email'    => 'vantas@example.com',
            'password' => 'Aaron1412.',     // ← texto plano
        ]);
    }
}