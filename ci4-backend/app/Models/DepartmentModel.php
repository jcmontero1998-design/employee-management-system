<?php

namespace App\Models;

use CodeIgniter\Model;

class DepartmentModel extends Model
{
    protected $table      = 'department';
    protected $primaryKey = 'id';
    protected $allowedFields = [
        'name',
        'status'
    ];

    protected $useTimestamps = false; // auto manage created_at / updated_at
    #protected $createdField  = 'created_at';
    #protected $updatedField  = 'updated_at';

    // Validation rules
    protected $validationRules = [
        'name'  => 'required|min_length[2]|max_length[100]',
        'status' => 'required|in_list[active,inactive]',
    ];

    protected $validationMessages = [
        'name' => [
            'required' => 'Department name is required',
            'min_length' => 'Name must be at least 3 characters',
            'max_length' => 'Name cannot exceed 100 characters',
        ],
        'status' => [
            'required' => 'Status is required',
            'in_list' => 'Status must be either in List[active,inactive]',
        ]
    ];
}