<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;
use App\Models\DepartmentModel;

class DepartmentController extends BaseController
{
    protected $modelName = DepartmentModel::class;
    protected $format = 'json';

    public function index()
    {
        $allowedSortFields = [
            'name'       => 'name',
            'status'     => 'status',
        ];
        $page       = (int)($this->request->getGet('page') ?? 1);
        $perPage    = (int)($this->request->getGet('perPage') ?? 10);
        $search = trim((string) ($this->request->getGet('search') ?? ''));
        $sortField = $this->request->getGet('sortField') ?? 'name';
        $sortOrder = strtoupper($this->request->getGet('sortOrder') ?? 'ASC');
        $sortOrder = $sortOrder === 'DESC' ? 'DESC' : 'ASC';
        if (!array_key_exists($sortField, $allowedSortFields)) {
            $sortField = 'name';
        }

        // ---- Query Builder (SQL-safe) ----
        $builder = $this->model;

        if ($search !== '') {
            $builder->groupStart()
                ->like('name', $search)
                ->groupEnd();
        }

        // countAllResults(false) keeps the builder state
        $total = $builder->countAllResults(false);

        $data = $builder
            ->orderBy($allowedSortFields[$sortField], $sortOrder)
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
            return $this->failNotFound('Department not found');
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
            'message' => 'Department created successfully',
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
        return $this->respond(['message' => 'Department updated']);
    }


    public function delete($id = null)
    {
        if (!$id) {
            return $this->fail('Invalid ID', 400);
        }

        $this->model->delete($id);
        return $this->respondDeleted(['message' => 'Department deleted']);
    }
}
