<?php

namespace App\Models;

use CodeIgniter\Model;

class UserModel extends Model
{
    protected $table = 'users';
    protected $primaryKey = 'id';
    protected $returnType = 'array';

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


    public function getUserByEmail($email)
    {
        return $this->where('email', $email)->first();
    }

    public function getUsers(array $params): array
    {
        $search    = $params['search']    ?? '';
        $page      = max(1, (int) ($params['page'] ?? 1));
        $perPage   = max(1, (int) ($params['perPage'] ?? 10));
        $sortField = $params['sortField'] ?? 'u.id';
        $sortOrder = strtolower($params['sortOrder'] ?? 'asc');
        $userId = $params['user_id'];

        // ---- Query Builder ----
        $builder = $this->db->table('users u');

        $builder->select('u.id, u.email, e.lastname, e.firstname, e.middlename, e.extension, up.name as permission_name')
            ->join('employees e', 'e.id = u.employee_id', 'left')
            ->join('user_permission up', 'up.id = u.user_group_id', 'left')
            ->where('e.status', 'hired')
            ->groupBy('u.id');

        if ($search !== '') {
            $builder->groupStart()
                ->like('e.lastname', $search)
                ->orLike('e.firstname', $search)
                ->orLike('e.middlename', $search)
                ->orLike('e.extension', $search)
                ->orLike('u.email', $search)
                ->groupEnd();
        }
        $builder->where('e.status =', 'hired');
        if ($userId) {
            $builder->where('u.id !=', $userId);
        }

        /* ---- Whitelist sortable fields ---- */
        $allowedSort = [
            'u.id',
            'u.email',
            'e.lastname',
            'e.firstname',
        ];

        if (!in_array($sortField, $allowedSort, true)) {
            $sortField = 'u.id';
        }

        $sortOrder = $sortOrder === 'desc' ? 'desc' : 'asc';

        /* ---- Pagination ---- */
        $offset = ($page - 1) * $perPage;

        $total = $builder->countAllResults(false);

        $data = $builder
            ->orderBy($sortField, $sortOrder)
            ->limit($perPage, $offset)
            ->get()
            ->getResultArray();

        return [
            'data'        => $data,
            'total'       => $total,
            'page'        => $page,
            'perPage'     => $perPage,
            'totalPages'  => (int) ceil($total / $perPage),
        ];
    }
}
