<?php
declare(strict_types=1);

// Paylaşılan ilk on listesi, sunucunun geçici veri klasöründedir.
if (isset($_GET['scores'])) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    $isPost = $_SERVER['REQUEST_METHOD'] === 'POST';
    if ($isPost) {
        $entry = json_decode(file_get_contents('php://input', false, null, 0, 1024), true);
        if (!is_string($entry['name'] ?? null) || !preg_match('/^[\p{L}0-9 _.-]{1,16}$/uD', $entry['name'])
            || trim($entry['name']) === '' || !is_int($entry['score'] ?? null)
            || $entry['score'] < 0 || $entry['score'] % 100 !== 0
            || !is_int($entry['wave'] ?? null) || $entry['wave'] < 1 || $entry['wave'] > 5) {
            http_response_code(400);
            exit;
        }
    }
    $file = sys_get_temp_dir() . '/nexus-ox-' . substr(hash('sha256', __DIR__), 0, 16) . '.json';
    $handle = fopen($file, 'c+');
    if (!$handle || !flock($handle, LOCK_EX)) {
        http_response_code(503);
        exit;
    }
    $scores = json_decode(stream_get_contents($handle), true) ?: [];
    if ($isPost) {
        $scores[] = ['name' => trim($entry['name']), 'wave' => $entry['wave'], 'score' => $entry['score']];
        usort($scores, fn($a, $b) => $b['score'] <=> $a['score']);
        $scores = array_slice($scores, 0, 10);
        rewind($handle);
        ftruncate($handle, 0);
        fwrite($handle, json_encode($scores));
        fflush($handle);
    }
    flock($handle, LOCK_UN);
    fclose($handle);
    echo json_encode($scores);
    exit;
}
echo str_replace('<body>', '<body data-server="php">', file_get_contents(__DIR__ . '/index.html'));
