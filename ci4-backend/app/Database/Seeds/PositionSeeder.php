<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;
use App\Models\PositionModel;

class PositionSeeder extends Seeder
{
    public function run()
    {
        $model = new PositionModel();

        $department = [
            ['name' => 'Frontend', 'department_id' => 2, 'status' => 'active'],
            ['name' => 'Backend', 'department_id' => 2, 'status' => 'active'],
            ['name' => 'API Developer', 'department_id' => 2, 'status' => 'active'],
        ];

        foreach ($department as $dept) {
            $model->insert($dept);
            echo "Inserted: {$dept['name']}\n";
        }
    }
}