<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;

class PermissionFilter implements FilterInterface
{
    public function before($request, $arguments = null)
    {
        $permissions = $request->user['permissions'] ?? [];

        foreach ($arguments as $permission) {
            if (!in_array($permission, $permissions)) {
                return service('response')
                    ->setStatusCode(403)
                    ->setJSON(['message' => 'Permission denied']);
            }
        }
    }

    public function after($request, $response, $arguments = null) {}
}