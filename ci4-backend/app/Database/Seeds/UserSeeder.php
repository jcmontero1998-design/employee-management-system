<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;
use App\Models\UserModel;

class UserSeeder extends Seeder
{
    public function run()
    {
        $model = new UserModel();

        $defaultPasswordHash = password_hash('password123', PASSWORD_DEFAULT);
        $users = [
            ['email' => 'admin@sample.com', 'password' => $defaultPasswordHash, 'user_group_id' => '1'], #admin
            ['email' => 'maria@email.com', 'password' => $defaultPasswordHash, 'user_group_id' => '2'], #supervisor
            ['email' => 'pedro@email.com', 'password' => $defaultPasswordHash, 'user_group_id' => '3'], #staff/employee
        ];

        foreach ($users as $user) {
            $model->insert($user);
        }
    }
}
