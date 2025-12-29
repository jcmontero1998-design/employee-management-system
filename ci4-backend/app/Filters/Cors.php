<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

class Cors implements FilterInterface
{
    private array $allowedOrigins = [
        'http://localhost:5173',
        'https://myproductionfrontend.com',
    ];

    public function before(RequestInterface $request, $arguments = null)
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

        // 1. Check if the origin is allowed
        if ($origin && in_array($origin, $this->allowedOrigins, true)) {

            $response = service('response');
            $response->setHeader('Access-Control-Allow-Origin', $origin)
                ->setHeader('Access-Control-Allow-Headers', 'X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Request-Method, Authorization')
                ->setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PATCH, PUT, DELETE')
                ->setHeader('Access-Control-Allow-Credentials', 'true')
                ->setHeader('Access-Control-Max-Age', '86400');
            // 2. Handle preflight OPTIONS request
            if (strtoupper($_SERVER['REQUEST_METHOD']) === 'OPTIONS') {
                return $response->setStatusCode(204);
            }
        }
        // Optional: else { exit('Origin not allowed'); } for strict security
    }
    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        return $response;
    }
}