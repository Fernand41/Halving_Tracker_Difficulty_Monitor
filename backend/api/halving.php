<?php
require_once '../config/config.php';

try {
    $blockHeight = file_get_contents(MEMPOOL_API . '/blocks/tip/height');
    if ($blockHeight === false) throw new Exception('Impossible de récupérer la hauteur du bloc');
    $currentHeight = (int) trim($blockHeight);

    $halvingNumber    = floor($currentHeight / HALVING_INTERVAL) + 1;
    $nextHalvingBlock = $halvingNumber * HALVING_INTERVAL;
    $blocksRemaining  = $nextHalvingBlock - $currentHeight;

    $blocksJson = file_get_contents(MEMPOOL_API . '/v1/blocks');
    $blocks     = json_decode($blocksJson, true);

    $times = [];
    for ($i = 0; $i < min(144, count($blocks) - 1); $i++) {
        $times[] = $blocks[$i]['timestamp'] - $blocks[$i + 1]['timestamp'];
    }
    $avgBlockTime = count($times) > 0 ? array_sum($times) / count($times) : TARGET_BLOCK_TIME;

    $secondsRemaining   = $blocksRemaining * $avgBlockTime;
    $estimatedTimestamp = time() + $secondsRemaining;
    $estimatedDate      = date('Y-m-d H:i:s', $estimatedTimestamp);

    $theoreticalSeconds   = $blocksRemaining * TARGET_BLOCK_TIME;
    $theoreticalTimestamp = time() + $theoreticalSeconds;
    $theoreticalDate      = date('Y-m-d H:i:s', $theoreticalTimestamp);

    $currentReward = 50 / pow(2, $halvingNumber - 1);
    $nextReward    = $currentReward / 2;

    echo json_encode([
        'success'            => true,
        'current_height'     => $currentHeight,
        'next_halving_block' => $nextHalvingBlock,
        'halving_number'     => $halvingNumber,
        'blocks_remaining'   => $blocksRemaining,
        'avg_block_time_sec' => round($avgBlockTime),
        'seconds_remaining'  => round($secondsRemaining),
        'estimated_date'     => $estimatedDate,
        'theoretical_date'   => $theoreticalDate,
        'current_reward_btc' => $currentReward,
        'next_reward_btc'    => $nextReward,
        'early_or_late'      => $secondsRemaining < $theoreticalSeconds ? 'early' : 'late',
        'diff_days'          => round(abs($secondsRemaining - $theoreticalSeconds) / 86400, 1),
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}