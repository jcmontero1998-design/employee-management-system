<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class UpdatePermission extends Migration
{
    public function up()
    {
        // 1. Define the NEW column
        $newFields = [
            'name' => [
                'type'       => 'VARCHAR',
                'constraint' => '255',
                'after'      => 'id',
            ],
        ];
        $this->forge->addColumn('user_permission', $newFields);
    }

    public function down()
    {
        $this->forge->dropColumn('user_permission', [
            'name',
        ]);
    }
}
