<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class UpdateEmployees extends Migration
{
    public function up()
    {
        // 1. Define the NEW column
        $newFields = [
            'lastname' => [
                'type'       => 'VARCHAR',
                'constraint' => '255',
                'after'      => 'name',
            ],
            'middlename' => [
                'type'       => 'VARCHAR',
                'constraint' => '255',
                'null'       => true,
                'after'      => 'lastname',
            ],
            'extension' => [
                'type'       => 'VARCHAR',
                'constraint' => '255',
                'null'       => true,
                'after'      => 'middlename',
            ],
            'gender' => [
                'type'       => 'VARCHAR',
                'constraint' => '10',
                'null'       => true,
                'after'      => 'extension',
            ],
            'address' => [
                'type'       => 'VARCHAR',
                'constraint' => '1000',
                'null'       => true,
                'after'      => 'gender',
            ],
            'birthdate'     => [
                'type'      => 'DATE',
                'null'      => true,
                'after'     => 'address',
            ],
            'birthplace'     => [
                'type'      => 'VARCHAR',
                'constraint' => '1000',
                'null'      => true,
                'after'     => 'birthdate',
            ],
            'civil_status'      => [
                'type'       => 'ENUM',
                'constraint' => ['married', 'single', 'widowed', 'divorced'],
                'default'    => 'single',
                'after'     => 'birthplace',
            ],
            'contact' => [
                'type'       => 'VARCHAR',
                'constraint' => '25',
                'null'       => true,
                'after'      => 'civil_status',
            ],
        ];
        $this->forge->addColumn('employees', $newFields);

        // 2. Define the UPDATED column
        $updateFields = [
            'name' => [
                'name'       => 'firstname', // Keep the same name
                'type'       => 'VARCHAR',
                'constraint' => '255',
            ],
        ];
        $this->forge->modifyColumn('employees', $updateFields);
    }

    public function down()
    {
        // Reverse the update (optional but professional)
        /* $reverseUpdate = [
            'email' => [
                'name'       => 'email',
                'type'       => 'VARCHAR',
                'constraint' => '100', // Revert to old size
            ],
        ];
        $this->forge->modifyColumn('users', $reverseUpdate); */

        // Remove the new column
        $this->forge->dropColumn('employees', [
            'lastname',
            'firstname',
            'middlename',
            'extension',
            'gender',
            'address',
            'birthdate',
            'birthplace',
            'civil_status',
            'contact',
        ]);
    }
}
