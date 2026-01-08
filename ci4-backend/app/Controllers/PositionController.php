<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;
use App\Models\PositionModel;

class PositionController extends ResourceController
{
    protected $modelName = PositionModel::class;
    protected $format = 'json';

    public function index()
    {
        $allowedSortFields = ['name', 'status'];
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

        $builder->select('position.*, department.name as department_name');
        $builder->join('department', 'department.id = position.department_id', 'left');

        if ($search !== '') {
            $builder->groupStart()
                ->like('name', $search)
                ->orLike('department.name', $search)
                ->groupEnd();
        }

        // countAllResults(false) keeps the builder state
        $total = $builder->countAllResults(false);

        $data = $builder
            ->orderBy($sortField, $sortOrder)
            ->paginate($perPage, 'group1', $page);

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
    }

    public function show($id = null)
    {
        $data = $this->model->find($id);
        if (!$data) {
            return $this->failNotFound('Position not found');
        }

        return $this->respond($data);
    }


    public function create()
    {
        $data = $this->request->getJSON(true);
        if (!$data) {
            return $this->failValidationErrors('Invalid data');
        }

        $id = $this->model->insert($data);
        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Position created successfully',
            'data'    => [
                'id' => $id
            ]
        ]);
    }

    public function update($id = null)
    {
        $data = $this->request->getJSON(true);

        if (!$id || !$data) {
            return $this->failValidationErrors('Invalid data');
        }
        $this->model->update($id, $data);
        return $this->respond(['message' => 'Position updated']);
    }


    public function delete($id = null)
    {
        if (!$id) {
            return $this->fail('Invalid ID', 400);
        }

        $this->model->delete($id);
        return $this->respondDeleted(['message' => 'Position deleted']);
    }
}