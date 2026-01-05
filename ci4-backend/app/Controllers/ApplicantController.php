<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;
use App\Models\ApplicantModel;

class ApplicantController extends ResourceController
{
    protected $modelName = ApplicantModel::class;
    protected $format = 'json';

    public function index()
    {
        $allowedSortFields = ['id', 'name', 'email', 'created_at'];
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
                ->like('lastname', $search)
                ->orLike('firstname', $search)
                ->orLike('middlename', $search)
                ->orLike('extension', $search)
                ->orLike('email', $search)
                ->groupEnd();
        }

        $builder->where('status =', 'onboarding');

        // countAllResults(false) keeps the builder state
        $total = $builder->countAllResults(false);

        $employees = $builder
            ->orderBy($sortField, $sortOrder)
            ->paginate($perPage, 'group1', $page);

        // ---- Output encoding (XSS-safe) ----
        array_walk_recursive($employees, function (&$value) {
            if (is_string($value)) {
                $value = esc($value);
            }
        });

        return $this->respond([
            'data'    => $employees,
            'total'   => $total,
            'page'    => $page,
            'perPage' => $perPage,
        ]);
    }

    public function show($id = null)
    {
        $userData = session()->get('user');

        $employee = $this->model->find($id);
        if (!$employee) {
            return $this->failNotFound('Employee not found');
        }

        #log_message('debug', "test" . var_dump($userId) . "id:" . $id);
        // Permission check
        if (false && $userData['sub'] !== $id) { #temporary false add checking if its admin
            return $this->failForbidden('You cannot view this employee');
        }

        if (isset($employee['address'])) {
            $employee['address'] = json_decode($employee['address'], true);
        }

        return $this->respond($employee);
    }


    public function create()
    {
        $data = $this->request->getJSON(true);
        if (!$data) {
            return $this->failValidationErrors('Invalid data');
        }

        if (isset($data['address'])) {
            // Ensure address is valid JSON
            $data['address'] = json_encode(json_decode($data['address'], true));
        }

        $id = $this->model->insert($data);
        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Employee created successfully',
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

        if (isset($data['address'])) {
            // Ensure address is valid JSON
            $data['address'] = json_encode(json_decode($data['address'], true));
        }
        // Debug: log the data to check before updating
        #log_message('debug', 'Updating employee: ' . $id . ' ' . print_r($data, true));

        $employeeBefore = $this->model->find($id);
        log_message('debug', 'Before update: ' . print_r($employeeBefore, true));

        $rules = [
            'email' => 'required|valid_email|is_unique[employees.email,id,' . $id . ']'
        ];
        $this->model->setValidationRules($rules);
        $this->model->update($id, $data);

        $employeeAfter = $this->model->find($id);
        log_message('debug', 'After update: ' . print_r($employeeAfter, true));


        return $this->respond(['message' => 'Employee updated']);
    }


    public function delete($id = null)
    {
        if (!$id) {
            return $this->fail('Invalid ID', 400);
        }

        $this->model->delete($id);
        return $this->respondDeleted(['message' => 'Employee deleted']);
    }
}