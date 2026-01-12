<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;
use App\Models\PositionModel;

class PositionController extends BaseController
{
    protected $modelName = PositionModel::class;
    protected $format = 'json';

    public function index()
    {
        $allowedSortFields = [
            'name'       => 'p.name',
            'department' => 'd.name',
            'status'     => 'p.status',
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

        $builder->select('p.*, d.name as department_name')
            ->from('position p')
            ->join('department d', 'd.id = p.department_id', 'left')
            ->groupBy('p.id');

        if ($search !== '') {
            $builder->groupStart()
                ->like('p.name', $search)
                ->orLike('d.name', $search)
                ->groupEnd();
        }

        // countAllResults(false) keeps the builder state
        $total = $builder->countAllResults(false);

        $data = $builder
            ->orderBy($allowedSortFields[$sortField], $sortOrder)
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
