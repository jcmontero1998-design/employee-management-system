<?php

namespace App\Models;

use CodeIgniter\Model;

class UserPermissionModel extends Model
{
    protected $table = 'user_permission';
    protected $primaryKey = 'id';

    protected $allowedFields = [
        'name',
        'permissions',
        'status'
    ];

    protected $casts = [
        'permissions' => 'json'
    ];

    protected $returnType = 'array';

    public function getPermissionsById($id)
    {
        return $this->where('id', $id)->first();
    }
}
