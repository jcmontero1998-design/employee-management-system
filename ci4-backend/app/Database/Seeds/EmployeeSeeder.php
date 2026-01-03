<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;
use App\Models\EmployeeModel;

class EmployeeSeeder extends Seeder
{
    public function run()
    {
        $model = new EmployeeModel();

        $employees = [
            ['lastname' => 'Dela Cruz', 'firstname' => 'Juan', 'middlename' => 'S', 'email' => 'juan@email.com', 'status' => 'hired'],
            ['lastname' => 'Santos', 'firstname' => 'Maria', 'middlename' => '', 'email' => 'maria@email.com', 'status' => 'onboarding'],
            ['lastname' => 'Reyes', 'firstname' => 'Pedro', 'middlename' => '', 'email' => 'pedro@email.com', 'status' => 'onboarding'],
            ['lastname' => 'Lopez', 'firstname' => 'Ana', 'middlename' => '', 'email' => 'ana@email.com', 'status' => 'onboarding'],
        ];

        foreach ($employees as $emp) {
            $model->insert($emp);
        }
    }
}
