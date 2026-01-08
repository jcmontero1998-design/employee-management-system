<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreatePosition extends Migration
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
            'name' => [
                'type'       => 'VARCHAR',
                'constraint' => '100',
                'null'       => true,
            ],
            'department_id' => [
                'type'       => 'VARCHAR',
                'constraint' => '11',
            ],
            'status'      => [
                'type'       => 'ENUM',
                'constraint' => ['active', 'inactive'],
                'default'    => 'active',
            ]
        ]);

        $this->forge->addKey('id', true);
        $this->forge->createTable('position');
    }

    public function down()
    {
        $this->forge->dropTable('position');
    }
}