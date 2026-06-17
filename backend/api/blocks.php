<?php
require_once '../config/config.php';

try {
    $blockHeight = file_get_contents(MEMPOOL_API . '/blocks/tip/height');
    if ($blockHeight === false) throw new Exception('Impossible de récupérer la hauteur du bloc');

    $currentHeight = (int) trim($blockHeight);

    $blocksJson = file_get_contents(MEMPOOL_API . '/v1/blocks');
    if ($blocksJson === false) throw new Exception('Impossible de récupérer les blocs récents');

    $blocks = json_decode($blocksJson, true);

    $times = [];
    for ($i = 0; $i < min(6, count($blocks) - 1); $i++) {
        $times[] = $blocks[$i]['timestamp'] - $blocks[$i + 1]['timestamp'];
    }
    $avgBlockTime = count($times) > 0 ? array_sum($times) / count($times) : TARGET_BLOCK_TIME;

    echo json_encode([
        'success' => true,
        'current_height' => $currentHeight,
        'avg_block_time' => round($avgBlockTime),
        'avg_block_time_min' => round($avgBlockTime / 60, 2),
        'last_block_time' => $blocks[0]['timestamp'] ?? null,
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}