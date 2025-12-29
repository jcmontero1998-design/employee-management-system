<?php

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

function generateAccessToken(array $user)
{
    return JWT::encode([
        'sub'         => $user['id'],
        'email'       => $user['email'],
        'permissions' => $user['permissions'] ?? [],
        'iat'         => time(),
        'exp'         => time() + 900 // 15 minutes
    ], env('JWT_SECRET'), 'HS256');
}

function generateRefreshToken(): string
{
    return bin2hex(random_bytes(40));
}

function decodeAccessToken(string $token)
{
    return JWT::decode($token, new Key(env('JWT_SECRET'), 'HS256'));
}