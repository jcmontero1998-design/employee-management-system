<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;
use App\Models\UserPermissionModel;

class UserPermissionSeeder extends Seeder
{
    public function run()
    {
        $model = new UserPermissionModel();

        $defaultPermissionJson = json_encode(["viewEmployee", "updateEmployee", "viewInvoice"]);
        $userPermission = [
            ['permissions' => $defaultPermissionJson, 'status' => 'active'], #admin
        ];

        foreach ($userPermission as $permission) {
            $model->insert($permission);
        }
    }
}
