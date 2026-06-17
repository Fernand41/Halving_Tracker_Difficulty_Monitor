<?php
define('MEMPOOL_API', 'https://mempool.space/api');
define('HALVING_INTERVAL', 210000);
define('TARGET_BLOCK_TIME', 600);
define('DIFFICULTY_EPOCH', 2016);
define('DEVIATION_THRESHOLD', 10);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}