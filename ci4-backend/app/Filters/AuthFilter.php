<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

class AuthFilter implements FilterInterface
{
    // app/Filters/AuthFilter.php

    public function before(RequestInterface $request, $arguments = null)
    {
        // 1. Look for token in Cookie (common for web) or Header (common for mobile)
        $token = $request->getCookie('access_token') ??
            str_replace('Bearer ', '', $request->getHeaderLine('Authorization'));

        if (!$token) {
            return service('response')->setStatusCode(401)->setJSON(['error' => 'Please login']);
        }

        try {
            $key = new \Firebase\JWT\Key(getenv('JWT_SECRET'), 'HS256');
            $decoded = \Firebase\JWT\JWT::decode($token, $key);

            // Save user data into the request object for use in Controllers
            $request->user = (array) $decoded;
        } catch (\Exception $e) {
            return service('response')->setStatusCode(401)->setJSON(['error' => 'Session expired']);
        }
    }


    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null) {}
}