<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;

class EmployeeController extends ResourceController
{
    protected $modelName = 'App\Models\EmployeeModel';
    protected $format = 'json';

    // GET /employees
    public function index()
    {
        return $this->respond($this->model->findAll());
    }

    // GET /employees/{id}
    public function show($id = null)
    {
        $employee = $this->model->find($id);
        if (!$employee) {
            return $this->failNotFound('Employee not found');
        }
        return $this->respond($employee);
    }

    // POST /employees
    public function create()
    {
        $data = $this->request->getJSON(true);
        $this->model->insert($data);
        return $this->respondCreated($data);
    }

    // PUT /employees/{id}
    public function update($id = null)
    {
        $data = $this->request->getJSON(true);
        $this->model->update($id, $data);
        return $this->respond($data);
    }

    // DELETE /employees/{id}
    public function delete($id = null)
    {
        $this->model->delete($id);
        return $this->respondDeleted(['id' => $id]);
    }
}
