<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class UpdateEmployee extends Migration
{
    public function up()
    {
        // 1. Define the NEW column
        $newFields = [
            'department_id' => [
                'type'       => 'VARCHAR',
                'constraint' => '11',
                'email'      => 'name',
            ],
            'position_id' => [
                'type'       => 'VARCHAR',
                'constraint' => '11',
                'after'      => 'department_id',
            ],
        ];
        $this->forge->addColumn('employees', $newFields);
    }

    public function down()
    {
        // Remove the new column
        $this->forge->dropColumn('employees', [
            'department_id',
            'position_id',
        ]);
    }
}