<?php
require_once '../config/config.php';

try {
    $historyJson = file_get_contents(MEMPOOL_API . '/v1/mining/difficulty-adjustments/3m');
    if ($historyJson === false) throw new Exception('Impossible de récupérer l\'historique de difficulté');

    $rawData = json_decode($historyJson, true);

    if (!is_array($rawData)) {
        throw new Exception('Format de données inattendu');
    }

    $history = [];
    foreach ($rawData as $entry) {
        if (is_array($entry) && count($entry) >= 4) {
            $history[] = [
                'timestamp'  => $entry[0],
                'date'       => date('d/m', $entry[0]),
                'height'     => $entry[1],
                'difficulty' => $entry[2],
                'adjustment' => round($entry[3], 2),
            ];
        }
    }

    $history = array_slice($history, -12);

    echo json_encode([
        'success' => true,
        'count'   => count($history),
        'history' => $history,
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}