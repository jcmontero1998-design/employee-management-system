<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;
use App\Models\EmployeeModel;

class EmployeeController extends BaseController
{
    protected $modelName = EmployeeModel::class;
    protected $format = 'json';

    public function index()
    {
        $allowedSortFields = [
            'name'       => 'e.lastname, e.extension, e.firstname, e.middlename',
            'email'      => 'e.email',
            'department' => 'd.name',
            'position'   => 'p.name',
            'status'     => 'e.status',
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

        $builder->select('e.*, d.name as department_name, p.name as position_name');
        $builder->from('employees e');
        $builder->join('department d', 'd.id = e.department_id', 'left');
        $builder->join('position p', 'p.id = e.position_id', 'left');

        if ($search !== '') {
            $builder->groupStart()
                ->like('e.lastname', $search)
                ->orLike('e.firstname', $search)
                ->orLike('e.middlename', $search)
                ->orLike('e.extension', $search)
                ->orLike('e.email', $search)
                ->orLike('p.name', $search)
                ->orLike('d.name', $search)
                ->groupEnd();
        }

        $builder->where('e.status !=', 'onboarding');
        $builder->groupBy('e.id');

        // countAllResults(false) keeps the builder state
        $total = $builder->countAllResults(false);

        $employees = $builder
            ->orderBy($allowedSortFields[$sortField], $sortOrder)
            ->paginate($perPage, 'default', $page);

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

    public function getTotal()
    {
        return $this->respond($this->model->getTotal());
    }
}
