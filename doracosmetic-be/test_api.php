<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make('Illuminate\Contracts\Http\Kernel');

// Simulate API request
$request = Illuminate\Http\Request::create(
    '/api/validate-discount',  // Frontend menggunakan endpoint ini
    'POST',
    [],
    [],
    [],
    ['CONTENT_TYPE' => 'application/json'],
    json_encode([
        'code' => 'NEWYEAR2026',
        'subtotal' => 258000
    ])
);

$response = $kernel->handle($request);

echo "Status Code: " . $response->getStatusCode() . PHP_EOL;
echo "Response Body: " . $response->getContent() . PHP_EOL;

$kernel->terminate($request, $response);
