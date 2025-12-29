<?php

namespace App\Controllers;

use App\Models\UserModel;
use App\Models\RefreshTokenModel;
use CodeIgniter\API\ResponseTrait;

class AuthController extends BaseController
{
    use ResponseTrait;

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

        $userModel = new UserModel();
        $refreshModel = new RefreshTokenModel();

        // Fetch user by email
        $user = $userModel->where('email', $data['email'])->first();
        log_message('debug', 'User from DB: ' . json_encode($user));

        if (!$user) {
            log_message('debug', 'User not found');
            return $this->failUnauthorized('Invalid credentials');
        }

        // Verify password against hashed password
        if (!password_verify(trim($data['password']), $user['password'])) {
            log_message('debug', 'Password verification failed');
            return $this->failUnauthorized('Invalid credentials');
        }

        // Generate tokens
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
            'expire' => 900, // 15 min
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

        log_message('debug', 'Login successful for user ID: ' . $user['id']);

        return $this->respond([
            'status' => 200,
            'message' => 'Logged in successfully',
            'user' => [
                'id' => $user['id'],
                'email' => $user['email'],
                'permissions' => $user['permissions'] ?? []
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

        if (!$tokenData || strtotime($tokenData['expires_at']) < time()) {
            return $this->failUnauthorized();
        }

        $user = (new UserModel())->find($tokenData['user_id']);
        $accessToken = generateAccessToken($user);

        // Environment-based settings
        $isProd = (env('CI_ENVIRONMENT') === 'production');
        $domain = $isProd ? env('COOKIE_DOMAIN') : ""; // Use null for localhost
        $secure = $isProd; // Must be false for local HTTP, true for production HTTPS


        $accessToken = generateAccessToken($user);
        $refreshToken = bin2hex(random_bytes(40));
        $expires = '+7 days';

        // Set cookies for localhost
        $this->response->setCookie([
            'name' => 'access_token',
            'value' => $accessToken,
            'expire' => 900,        // 15 min
            'path' => '/',
            'domain' => $domain,          // empty for localhost
            'secure' => $secure,       // false for HTTP
            'httponly' => true,
            'samesite' => 'Lax'
        ]);
        $this->response->setCookie([
            'name' => 'refresh_token',
            'value' => $refreshToken,
            'expire' => strtotime($expires),
            'path' => '/',
            'domain' => $domain,          // empty for localhost
            'secure' => $secure,       // false for HTTP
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
}