<?php

namespace App\Models;

use CodeIgniter\Model;

class EmployeeModel extends Model
{
    protected $table      = 'employees';
    protected $primaryKey = 'id';
    protected $allowedFields = [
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
        'email',
        'department_id',
        'position_id',
        'status'
    ];

    protected $useTimestamps = false; // auto manage created_at / updated_at
    #protected $createdField  = 'created_at';
    #protected $updatedField  = 'updated_at';

    // Validation rules
    protected $validationRules = [
        'lastname'  => 'required|min_length[2]|max_length[255]',
        'firstname'  => 'required|min_length[2]|max_length[255]',
        'email' => 'required|valid_email|is_unique[employees.email,id,{id}]',
        'status' => 'required|in_list[hired,resigned,terminated,onboarding]',
    ];

    protected $validationMessages = [
        'lastname' => [
            'required' => 'Last name is required',
            'min_length' => 'Name must be at least 3 characters',
            'max_length' => 'Name cannot exceed 100 characters',
        ],
        'firstname' => [
            'required' => 'First name is required',
            'min_length' => 'Name must be at least 3 characters',
            'max_length' => 'Name cannot exceed 100 characters',
        ],
        'email' => [
            'required' => 'Email is required',
            'valid_email' => 'Invalid email format',
            'is_unique' => 'Email already exists',
        ],
        'status' => [
            'required' => 'Status is required',
            'in_list' => 'Status must be either in List[hired,resigned,terminated,onboarding]',
        ]
    ];

    public function getEmployeeByUserId($userId)
    {
        return $this->where('id', $userId)->first();
    }

    public function getTotal()
    {
        $builder = $this->db->table('employees');

        $builder->select([
            "COUNT(CASE WHEN status = 'hired' THEN 1 END) AS total_employees",
            "COUNT(CASE WHEN status = 'onboarding' THEN 1 END) AS total_applicants",
        ]);

        $result = $builder->get()->getRowArray();

        return [
            'total_employees'  => (int) $result['total_employees'],
            'total_applicants' => (int) $result['total_applicants'],
        ];
    }
}
