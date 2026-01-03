<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

class AuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        $token = $request->getCookie('access_token') ??
            str_replace('Bearer ', '', $request->getHeaderLine('Authorization'));

        if (!$token) {
            return service('response')
                ->setStatusCode(401)
                ->setJSON(['error' => 'Please login']);
        }

        try {
            $key = new \Firebase\JWT\Key(getenv('JWT_SECRET'), 'HS256');
            $decoded = \Firebase\JWT\JWT::decode($token, $key);

            // Attach user to CI4 request safely
            // Store in session or use request property carefully
            // Here we use session (safe)
            session()->set('user', $decoded->user ?? (array)$decoded);
            log_message('debug', print_r($decoded, true));
        } catch (\Exception $e) {
            return service('response')
                ->setStatusCode(401)
                ->setJSON(['error' => 'Session expired']);
        }
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        // nothing to do
    }
}