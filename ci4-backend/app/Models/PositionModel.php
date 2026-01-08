<?php

namespace App\Models;

use CodeIgniter\Model;

class PositionModel extends Model
{
    protected $table      = 'position';
    protected $primaryKey = 'id';
    protected $allowedFields = [
        'name',
        'department_id',
        'status'
    ];

    protected $useTimestamps = false; // auto manage created_at / updated_at
    #protected $createdField  = 'created_at';
    #protected $updatedField  = 'updated_at';

    // Validation rules
    protected $validationRules = [
        'name'  => 'required|min_length[2]|max_length[100]',
        'department_id'  => 'required',
        'status' => 'required|in_list[active,inactive]',
    ];

    protected $validationMessages = [
        'name' => [
            'required' => 'Position name is required',
            'min_length' => 'Name must be at least 3 characters',
            'max_length' => 'Name cannot exceed 100 characters',
        ],
        'department_id' => [
            'required' => 'Department is required',
        ],
        'status' => [
            'required' => 'Status is required',
            'in_list' => 'Status must be either in List[active,inactive]',
        ]
    ];
}