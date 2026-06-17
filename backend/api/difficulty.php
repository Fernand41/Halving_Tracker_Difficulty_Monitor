<?php
require_once '../config/config.php';

try {
    $blockHeight   = file_get_contents(MEMPOOL_API . '/blocks/tip/height');
    $currentHeight = (int) trim($blockHeight);

    $blocksIntoEpoch   = $currentHeight % DIFFICULTY_EPOCH;
    $blocksUntilAdjust = DIFFICULTY_EPOCH - $blocksIntoEpoch;
    $epochNumber       = floor($currentHeight / DIFFICULTY_EPOCH);

    $diffJson = file_get_contents(MEMPOOL_API . '/v1/difficulty-adjustment');
    $diffData = json_decode($diffJson, true);

    $blocksJson = file_get_contents(MEMPOOL_API . '/v1/blocks');
    $blocks     = json_decode($blocksJson, true);

    $sampleSize = min($blocksIntoEpoch, 144, count($blocks) - 1);
    $times = [];
    for ($i = 0; $i < $sampleSize; $i++) {
        $times[] = $blocks[$i]['timestamp'] - $blocks[$i + 1]['timestamp'];
    }
    $avgBlockTime = count($times) > 0 ? array_sum($times) / count($times) : TARGET_BLOCK_TIME;

    $deviationPercent = (($avgBlockTime - TARGET_BLOCK_TIME) / TARGET_BLOCK_TIME) * 100;
    $estimatedAdjustment = -(($avgBlockTime - TARGET_BLOCK_TIME) / TARGET_BLOCK_TIME) * 100;
    $alertTriggered = abs($deviationPercent) >= DEVIATION_THRESHOLD;

    echo json_encode([
        'success'               => true,
        'current_height'        => $currentHeight,
        'epoch_number'          => $epochNumber,
        'blocks_into_epoch'     => $blocksIntoEpoch,
        'blocks_until_adjust'   => $blocksUntilAdjust,
        'avg_block_time_sec'    => round($avgBlockTime),
        'avg_block_time_min'    => round($avgBlockTime / 60, 2),
        'target_block_time_sec' => TARGET_BLOCK_TIME,
        'deviation_percent'     => round($deviationPercent, 2),
        'estimated_adjustment'  => round($estimatedAdjustment, 2),
        'alert_triggered'       => $alertTriggered,
        'alert_threshold'       => DEVIATION_THRESHOLD,
        'difficulty_data'       => $diffData,
        'direction'             => $avgBlockTime < TARGET_BLOCK_TIME ? 'faster' : 'slower',
        'message'               => $avgBlockTime < TARGET_BLOCK_TIME
            ? "Blocs plus rapides que prévu → difficulté va monter"
            : "Blocs plus lents que prévu → difficulté va baisser",
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}