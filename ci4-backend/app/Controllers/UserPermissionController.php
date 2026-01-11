<?php

namespace App\Controllers;

use App\Models\UserPermissionModel;

class UserPermissionController extends BaseController
{
    protected $format = 'json';
    protected $modelName = UserPermissionModel::class;

    public function index($userId = null)
    {
        $allowedSortFields = ['name', 'status'];
        $status       = (string)($this->request->getGet('status') ?? '');
        $page       = (int)($this->request->getGet('page') ?? 1);
        $perPage    = (int)($this->request->getGet('perPage') ?? 10);
        $search = trim((string) ($this->request->getGet('search') ?? ''));
        $sortField = $this->request->getGet('sortField') ?? 'id';
        $sortField = in_array($sortField, $allowedSortFields, true)
            ? $sortField
            : 'id';
        $sortOrder = strtoupper($this->request->getGet('sortOrder') ?? 'ASC');
        $sortOrder = $sortOrder === 'DESC' ? 'DESC' : 'ASC';

        // ---- Query Builder (SQL-safe) ----
        $builder = $this->model;

        if ($search !== '') {
            $builder->groupStart()
                ->like('name', $search)
                ->groupEnd();
        }

        $builder->where('id !=', '1');
        if ($status) $builder->where('status =', $status);

        // countAllResults(false) keeps the builder state
        $total = $builder->countAllResults(false);

        $data = $builder
            ->orderBy($sortField, $sortOrder)
            ->paginate($perPage, 'default', $page);

        // ---- Output encoding (XSS-safe) ----
        array_walk_recursive($data, function (&$value) {
            if (is_string($value)) {
                $value = esc($value);
            }
        });

        return $this->respond([
            'data'    => $data,
            'total'   => $total,
            'page'    => $page,
            'perPage' => $perPage,
        ]);
        return $this->respond($permissions);
    }

    public function create()
    {
        $data = $this->request->getJSON(true);

        if (
            empty($data['name']) ||
            empty($data['permissions']) ||
            empty($data['status'])
        ) {
            return $this->failValidationErrors('name, permissions and status are required');
        }

        $this->model->insert([
            'name'        => $data['name'],
            'permissions' => json_encode($data['permissions']), // ✅ REQUIRED
            'status'      => $data['status'],
        ]);

        return $this->respondCreated(['message' => 'Permission created successfully']);
    }


    public function show($id = null)
    {
        if (!$id) {
            return $this->fail('Permission ID is required', 400);
        }

        $permission = $this->model->find($id);

        if (!$permission) {
            return $this->failNotFound('Permission not found');
        }

        if (!empty($permission['permissions'])) {
            $permission['permissions'] = json_decode($permission['permissions'], true);
        } else {
            $permission['permissions'] = [];
        }

        return $this->respond($permission);
    }



    public function update($id = null)
    {
        if (!$id) {
            return $this->fail('Permission ID is required', 400);
        }

        $data = $this->request->getJSON(true);

        if (
            empty($data['name']) ||
            empty($data['permissions']) ||
            empty($data['status'])
        ) {
            return $this->failValidationErrors('name, permissions and status are required');
        }

        $updated = $this->model->update($id, [
            'name'        => $data['name'],
            'permissions' => json_encode($data['permissions']), // ✅ REQUIRED
            'status'      => $data['status'],
        ]);

        if ($updated) {
            return $this->respond(['message' => 'Permission updated successfully']);
        }

        return $this->failNotFound('Permission not found');
    }
}
