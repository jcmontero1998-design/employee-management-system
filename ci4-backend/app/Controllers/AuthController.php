<?php

namespace App\Controllers;

use App\Models\UserModel;
use App\Models\UserPermissionModel;
use App\Models\EmployeeModel;
use App\Models\RefreshTokenModel;
use CodeIgniter\API\ResponseTrait;

class AuthController extends BaseController
{
    use ResponseTrait;
    protected $userModel;

    public function __construct()
    {
        $this->userModel = new UserModel();
    }

    public function index()
    {
        helper('jwt_helper');

        $allowedSortFields = [
            'name'       => 'e.lastname, e.extension, e.firstname, e.middlename',
            'email'      => 'u.email',
            'permission' => 'up.name'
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

        $token = $this->request->getCookie('access_token');
        $user = decodeAccessToken($token);
        // ---- Query Builder (SQL-safe) ----
        $result = $this->userModel->getUsers([
            'search'    => $search,
            'page'      => $page,
            'perPage'   => $perPage,
            'sortField' => $sortField,
            'sortOrder' => $sortOrder,
            'user_id'   => $user->sub,
            'allowedSortFields' => $allowedSortFields,
        ]);

        // XSS-safe output
        array_walk_recursive($result['data'], function (&$value) {
            if (is_string($value)) {
                $value = esc($value);
            }
        });

        return $this->respond($result);
    }


    public function login()
    {
        helper('jwt_helper');

        // Parse JSON request
        $data = $this->request->getJSON(true);

        // Debug: log incoming data
        log_message('debug', 'Login request data: ' . json_encode($data));

        // Check required fields
        if (empty($data['email']) || empty($data['password'])) {
            log_message('debug', 'Email or password missing');
            return $this->fail('Email or Password missing from request body');
        }

        $remember = $data['remember'] ?? false;

        $userModel = $this->userModel;
        $userPermissionModel = new UserPermissionModel();
        $refreshModel = new RefreshTokenModel();
        $employeeModel = new EmployeeModel();

        // Fetch user by email
        $user = $userModel->getUserByEmail(trim($data['email']));
        log_message('debug', 'User from DB: ' . json_encode($user));

        if (!$user) {
            log_message('debug', 'User not found');
            return $this->failUnauthorized('Invalid credentials');
        }

        $permissionData = $userPermissionModel->getPermissionsById($user['user_group_id']);
        $employeeData = $employeeModel->getEmployeeByUserId($user['employee_id']);
        #log_message('debug', json_encode(json_decode($permissionData['permissions'])));
        // Verify password against hashed password
        if (!password_verify(trim($data['password']), $user['password'])) {
            log_message('debug', 'Password verification failed');
            return $this->failUnauthorized('Invalid credentials');
        }

        // Generate tokens
        $user['permissions'] = json_decode($permissionData['permissions']);
        $accessToken = generateAccessToken($user);
        $refreshToken = bin2hex(random_bytes(40));
        $expires = $remember ? '+30 days' : '+7 days';

        // Environment-based cookie settings
        $isProd = (env('CI_ENVIRONMENT') === 'production');
        $domain = $isProd ? env('COOKIE_DOMAIN') : ""; // null for localhost
        $secure = $isProd; // false for HTTP, true for HTTPS

        // Store refresh token
        $refreshModel->insert([
            'user_id' => $user['id'],
            'token' => $refreshToken,
            'expires_at' => date('Y-m-d H:i:s', strtotime($expires))
        ]);

        // Set cookies
        $this->response->setCookie([
            'name' => 'access_token',
            'value' => $accessToken,
            'expire' => 1800, // 15 min
            'path' => '/',
            'domain' => $domain,
            'secure' => $secure,
            'httponly' => true,
            'samesite' => 'Lax'
        ]);

        $this->response->setCookie([
            'name' => 'refresh_token',
            'value' => $refreshToken,
            'expire' => strtotime($expires),
            'path' => '/',
            'domain' => $domain,
            'secure' => $secure,
            'httponly' => true,
            'samesite' => 'Lax'
        ]);

        log_message('debug', 'Login successful for user ID: ' . $user['id'] . ' EmployeeID: ' . $employeeData['id']);

        return $this->respond([
            'status' => 200,
            'message' => 'Logged in successfully',
            'user' => [
                'id' => $employeeData['id'],
                'email' => $user['email'],
                'permissions' => $user['permissions'] ?? [],
                'fullname' => $this->formatFullname($employeeData, 'default'),
                'gender' => $employeeData['gender'] ?? null,

            ],
            'access_token' => $accessToken
        ]);
    }



    public function refresh()
    {
        helper('jwt_helper');

        $refreshToken = $this->request->getCookie('refresh_token');
        if (!$refreshToken) return $this->failUnauthorized();

        $refreshModel = new RefreshTokenModel();
        $tokenData = $refreshModel->where('token', $refreshToken)->first();

        // Validate refresh token
        if (!$tokenData || strtotime($tokenData['expires_at']) < time()) {
            return $this->failUnauthorized();
        }

        // Fetch user and permissions
        $user = (new UserModel())->find($tokenData['user_id']);
        $permissionData = (new UserPermissionModel())->find($tokenData['user_id']);
        $user['permissions'] = json_decode($permissionData['permissions']);

        // Generate new access token
        $accessToken = generateAccessToken($user);

        // Generate new refresh token
        $newRefreshToken = bin2hex(random_bytes(40));
        $expiresAt = date('Y-m-d H:i:s', strtotime('+7 days'));

        // Optionally delete old refresh token
        $refreshModel->where('token', $refreshToken)->delete();

        // Save new refresh token in DB
        $refreshModel->insert([
            'user_id' => $tokenData['user_id'],
            'token' => $newRefreshToken,
            'expires_at' => $expiresAt,
        ]);

        // Environment-based settings
        $isProd = (env('CI_ENVIRONMENT') === 'production');
        $domain = $isProd ? env('COOKIE_DOMAIN') : "";
        $secure = $isProd;

        // Set access token cookie
        $this->response->setCookie([
            'name' => 'access_token',
            'value' => $accessToken,
            'expire' => 1800,        // 15 min
            'path' => '/',
            'domain' => $domain,
            'secure' => $secure,
            'httponly' => true,
            'samesite' => 'Lax'
        ]);

        // Set refresh token cookie
        $this->response->setCookie([
            'name' => 'refresh_token',
            'value' => $newRefreshToken,
            'expire' => strtotime('+7 days'),
            'path' => '/',
            'domain' => $domain,
            'secure' => $secure,
            'httponly' => true,
            'samesite' => 'Lax'
        ]);

        return $this->respond(['message' => 'Token Refreshed']);
    }


    public function logout()
    {
        try {
            $refreshToken = $this->request->getCookie('refresh_token');

            if ($refreshToken) {
                // Use the full namespace to prevent "Class not found" errors
                $refreshModel = new \App\Models\RefreshTokenModel();
                $refreshModel->where('token', $refreshToken)->delete();
            }

            $isProd = (env('CI_ENVIRONMENT') === 'production');
            $domain = $isProd ? env('COOKIE_DOMAIN') : ""; // Use null for localhost

            // 2. The "Hard Reset" (Safety)
            $expiredSettings = [
                'value'    => '',
                'expire'   => -3600, // Forces deletion across all browsers
                'path'     => '/',   // Must match your login path
                'domain'   => $domain,    // Blank for localhost
                'secure'   => $isProd,
                'httponly' => true,
                'samesite' => 'Lax'
            ];

            $this->response->setCookie(array_merge($expiredSettings, ['name' => 'access_token']));
            $this->response->setCookie(array_merge($expiredSettings, ['name' => 'refresh_token']));

            return $this->respond(['message' => 'Logged out successfully']);
        } catch (\Exception $e) {
            // This will tell you EXACTLY what is wrong in your logs
            log_message('error', '[Logout Error] ' . $e->getMessage());
            return $this->failServerError('Logout failed due to server error');
        }
    }

    public function me()
    {
        helper('jwt_helper');
        $token = $this->request->getCookie('access_token');

        if (!$token) {
            return $this->failUnauthorized('No token');
        }

        try {
            $user = decodeAccessToken($token); // decode your JWT
            return $this->respond($user);
        } catch (\Exception $e) {
            return $this->failUnauthorized('Invalid token');
        }
    }

    public function updateUser($id = null)
    {
        helper('jwt_helper');
        $token = $this->request->getCookie('access_token');
        $user = decodeAccessToken($token);
        $userModel = $this->userModel;

        $id = $id ? $id : $user->sub; #user ID
        // Parse JSON request
        $data = $this->request->getJSON(true);

        if (!$id) {
            return $this->fail('User ID is required', 400);
        }

        // Fetch existing user
        $user = $userModel->find($id);
        if (!$user) {
            return $this->failNotFound('User not found');
        }

        $updateData = [];

        // Update email if provided
        if (!empty($data['email'])) {
            $updateData['email'] = trim($data['email']);
        }

        if (!empty($data['user_group_id'])) {
            $updateData['user_group_id'] = trim($data['user_group_id']);
        }

        // Update password if provided
        if (!empty($data['password'])) {
            $updateData['password'] = password_hash(trim($data['password']), PASSWORD_DEFAULT);
        }

        if (empty($updateData)) {
            return $this->fail('No valid fields to update', 400);
        }

        try {
            $userModel->update($id, $updateData);
            return $this->respond([
                'status' => 200,
                'message' => 'User updated successfully'
            ]);
        } catch (\Exception $e) {
            log_message('error', '[Update User Error] ' . $e->getMessage());
            return $this->failServerError('Failed to update user');
        }
    }
}
