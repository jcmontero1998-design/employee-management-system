<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class UpdateAdressToEmployees extends Migration
{
    public function up()
    {
        $updateFields = [
            'address' => [ //field to be update
                'name'      => 'address', // field for updated
                'type'      => 'JSON',
                'null'      => true,
            ],
        ];

        $this->forge->modifyColumn('employees', $updateFields);
    }

    public function down()
    {
        $reverseUpdate = [
            'address' => [
                'name'       => 'address',
                'type'       => 'VARCHAR',
                'constraint' => '1000', // Revert to old size
            ],
        ];
        $this->forge->modifyColumn('users', $reverseUpdate);
    }
}