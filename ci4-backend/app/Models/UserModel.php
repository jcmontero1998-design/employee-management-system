<?php

namespace App\Models;

use CodeIgniter\Model;

class UserModel extends Model
{
    protected $table = 'users';
    protected $primaryKey = 'id';

    protected $allowedFields = [
        'employee_id',
        'email',
        'password',
        'user_group_id',
    ];

    protected $casts = [
        'permissions' => 'json'
    ];
    protected $validationRules = [
        'employee_id' => 'valid_email|is_unique[users.id,id,{id}]',
    ];

    protected $validationMessages = [
        'employee_id' => [
            'is_unique' => 'Employee ID already exists',
        ]
    ];
    protected $returnType = 'array';

    public function getUserByEmail($email)
    {
        return $this->where('email', $email)->first();
    }
}
