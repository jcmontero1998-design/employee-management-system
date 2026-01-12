<?php

namespace App\Controllers;

use App\Models\ApplicantModel;
use App\Models\UserModel;

class ApplicantController extends BaseController
{
    protected $modelName = ApplicantModel::class;
    protected $userModel;
    protected $format = 'json';

    public function __construct()
    {
        $this->userModel = new UserModel(); // instantiate once

    }

    public function index()
    {
        $allowedSortFields = [
            'name'       => 'lastname, extension, firstname, middlename',
            'email'      => 'email',
            'contact'    => 'contact',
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
            ->orderBy($allowedSortFields[$sortField], $sortOrder)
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

        return $this->handleTransaction(function () use ($id, $data) {
            $this->db->transBegin();

            $status = $data['status'] ?? "";
            if (isset($data['address'])) {
                $data['address'] = json_encode(json_decode($data['address'], true));
            }
            #log_message('debug', 'data: ' . $data['status']);
            $this->model->setValidationRules([
                'email' => 'required|valid_email|is_unique[employees.email,id,' . $id . ']'
            ]);
            if ($status == "hired") {
                $userData = array(
                    'employee_id' => $id,
                    'email' => $this->formatFullname($data, 'initial') . "@domain.com",
                    'password' => password_hash('password123', PASSWORD_DEFAULT),
                    'user_group_id' => '1'
                );
                $this->userModel->setValidationRules([
                    'email' => 'required|valid_email'
                ]);
                $userId = $this->userModel->insert($userData);
                if (!$userId) {
                    return $this->respond(['message' => 'User Not Created, Therefore cannot proceed to hired.']);
                }
            }

            $this->model->update($id, $data);
            $this->db->transCommit();

            return $this->respond(['message' => 'Employee updated']);
        });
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
