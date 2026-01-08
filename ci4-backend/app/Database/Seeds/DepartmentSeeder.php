<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;
use App\Models\DepartmentModel;

class DepartmentSeeder extends Seeder
{
    public function run()
    {
        $model = new DepartmentModel();

        $department = [
            ['name' => 'Human Resource', 'status' => 'active'],
            ['name' => 'Information Technology', 'status' => 'active'],
            ['name' => 'Finance', 'status' => 'active'],
        ];

        foreach ($department as $dept) {
            $model->insert($dept);
            echo "Inserted: {$dept['name']}\n";
        }
    }
}