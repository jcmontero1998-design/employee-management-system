<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateUserPermission extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id'          => [
                'type'           => 'INT',
                'constraint'     => 11,
                'unsigned'       => true,
                'auto_increment' => true,
            ],
            'permissions'       => [
                'type' => 'TEXT',
                'null' => true
            ],
            'status'      => [
                'type'       => 'ENUM',
                'constraint' => ['active', 'inactive'],
                'default'    => 'active',
            ]
        ]);

        $this->forge->addKey('id', true);
        $this->forge->createTable('user_permission');
    }

    public function down()
    {
        $this->forge->dropTable('user_permission');
    }
}
