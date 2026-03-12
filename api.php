<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Load env vars from .env file
$envPath = __DIR__ . '/.env';
if (file_exists($envPath)) {
    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        if (strpos($line, '=') !== false) {
            list($name, $value) = explode('=', $line, 2);
            $name = trim($name);
            $value = trim($value);
            // Remove quotes if present
            if (preg_match('/^"(.*)"$/', $value, $matches) || preg_match("/^'(.*)'$/", $value, $matches)) {
                $value = $matches[1];
            }
            $_ENV[$name] = $value;
        }
    }
}

$dbFile = __DIR__ . '/media.db';
$db = new SQLite3($dbFile);
$db->exec("
  CREATE TABLE IF NOT EXISTS media (
    id TEXT PRIMARY KEY,
    src TEXT NOT NULL,
    alt TEXT NOT NULL,
    type TEXT NOT NULL,
    videoUrl TEXT,
    span TEXT DEFAULT 'col-span-1 row-span-1',
    sortOrder INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
");
// Try to add sortOrder just in case
@$db->exec("ALTER TABLE media ADD COLUMN sortOrder INTEGER DEFAULT 0");

$cloud_name = $_ENV['CLOUDINARY_CLOUD_NAME'] ?? '';
$api_key = $_ENV['CLOUDINARY_API_KEY'] ?? '';
$api_secret = $_ENV['CLOUDINARY_API_SECRET'] ?? '';

// Determine route
$request_uri = $_SERVER['REQUEST_URI'];
$path = parse_url($request_uri, PHP_URL_PATH);

// Helper to return json
function jsonResponse($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

// Routes
if ($path === '/api/media' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $result = $db->query('SELECT * FROM media ORDER BY sortOrder ASC, createdAt DESC');
    $media = [];
    while ($row = $result->fetchArray(SQLITE3_ASSOC)) {
        $media[] = $row;
    }
    jsonResponse($media);
}

if ($path === '/api/upload' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $alt = $_POST['alt'] ?? '';
    $type = $_POST['type'] ?? '';
    $videoUrl = $_POST['videoUrl'] ?? '';
    $span = $_POST['span'] ?? 'col-span-1 row-span-1';
    
    $file = isset($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK ? $_FILES['file'] : null;

    if (!$file && $type !== 'video_url') {
        jsonResponse(['error' => 'No file uploaded'], 400);
    }

    $id = sprintf('%04x%04x-%04x-%04x-%04x-%04x%04x%04x', mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0x0fff) | 0x4000, mt_rand(0, 0x3fff) | 0x8000, mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff));
    $src = '';
    $finalVideoUrl = $videoUrl;

    if ($file) {
        $timestamp = time();
        $params = [
            'folder' => 'widron_gallery',
            'timestamp' => $timestamp,
        ];
        ksort($params);
        $stringToSign = urldecode(http_build_query($params));
        $signature = sha1($stringToSign . $api_secret);

        $cfile = new CURLFile($file['tmp_name'], $file['type'], $file['name']);
        
        $postData = [
            'file' => $cfile,
            'api_key' => $api_key,
            'timestamp' => $timestamp,
            'signature' => $signature,
            'folder' => 'widron_gallery'
        ];

        // Let's use auto upload
        $ch = curl_init("https://api.cloudinary.com/v1_1/{$cloud_name}/auto/upload");
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $response = curl_exec($ch);
        curl_close($ch);
        
        $json = json_decode($response, true);
        if (isset($json['secure_url'])) {
            $src = $json['secure_url'];
            if ($type === 'video') {
                $finalVideoUrl = $src;
            }
        } else {
            jsonResponse(['error' => 'Error uploading to Cloudinary', 'details' => $json], 500);
        }
    } else if ($type === 'video_url') {
        // Extract youtube ID
        preg_match('/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/', $finalVideoUrl, $matches);
        $ytId = (isset($matches[2]) && strlen($matches[2]) === 11) ? $matches[2] : null;
        if ($ytId) {
            $src = "https://img.youtube.com/vi/{$ytId}/hqdefault.jpg";
        }
    }

    $finalType = $type === 'video_url' ? 'video' : ($type ?: 'photo');

    $maxOrderRes = $db->querySingle('SELECT MAX(sortOrder) as maxOrder FROM media');
    $nextOrder = ($maxOrderRes ?? 0) + 1;

    $stmt = $db->prepare('INSERT INTO media (id, src, alt, type, videoUrl, span, sortOrder) VALUES (:id, :src, :alt, :type, :videoUrl, :span, :sortOrder)');
    $stmt->bindValue(':id', $id);
    $stmt->bindValue(':src', $src);
    $stmt->bindValue(':alt', $alt ?: 'Sin descripción');
    $stmt->bindValue(':type', $finalType);
    $stmt->bindValue(':videoUrl', $finalVideoUrl);
    $stmt->bindValue(':span', $span);
    $stmt->bindValue(':sortOrder', $nextOrder);
    $stmt->execute();

    jsonResponse(['id' => $id, 'src' => $src, 'alt' => $alt, 'type' => $finalType, 'videoUrl' => $finalVideoUrl, 'span' => $span, 'sortOrder' => $nextOrder]);
}

if (preg_match('/^\/api\/media\/([a-zA-Z0-9_\-]+)$/', $path, $matches) && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = $matches[1];
    $stmt = $db->prepare('SELECT src FROM media WHERE id = :id');
    $stmt->bindValue(':id', $id);
    $result = $stmt->execute();
    $media = $result->fetchArray(SQLITE3_ASSOC);
    
    if ($media && strpos($media['src'], 'cloudinary.com') !== false) {
        $urlParts = explode('/', parse_url($media['src'], PHP_URL_PATH));
        $fileName = end($urlParts);
        $publicId = 'widron_gallery/' . explode('.', $fileName)[0];
        
        // determine if image or video
        $resourceType = strpos($media['src'], '/video/') !== false ? 'video' : 'image';
        
        $timestamp = time();
        $params = [
            'public_id' => $publicId,
            'timestamp' => $timestamp,
        ];
        ksort($params);
        $stringToSign = urldecode(http_build_query($params));
        $signature = sha1($stringToSign . $api_secret);
        
        $ch = curl_init("https://api.cloudinary.com/v1_1/{$cloud_name}/{$resourceType}/destroy");
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
            'public_id' => $publicId,
            'api_key' => $api_key,
            'timestamp' => $timestamp,
            'signature' => $signature
        ]));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_exec($ch);
        curl_close($ch);
    }

    $delStmt = $db->prepare('DELETE FROM media WHERE id = :id');
    $delStmt->bindValue(':id', $id);
    $delStmt->execute();

    if ($db->changes() === 0) {
        jsonResponse(['error' => 'Media not found'], 404);
    }

    jsonResponse(['message' => 'Media deleted successfully']);
}

if ($path === '/api/media/reorder' && $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    if (!isset($data['items']) || !is_array($data['items'])) {
        jsonResponse(['error' => 'Invalid items array'], 400);
    }
    
    $db->exec('BEGIN TRANSACTION');
    $stmt = $db->prepare('UPDATE media SET sortOrder = :sortOrder WHERE id = :id');
    foreach ($data['items'] as $item) {
        $stmt->bindValue(':sortOrder', $item['sortOrder']);
        $stmt->bindValue(':id', $item['id']);
        $stmt->execute();
    }
    $db->exec('COMMIT');
    
    jsonResponse(['message' => 'Order updated successfully']);
}

if (preg_match('/^\/api\/media\/([a-zA-Z0-9_\-]+)$/', $path, $matches) && $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id = $matches[1];
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    $alt = $data['alt'] ?? '';
    $span = $data['span'] ?? '';

    $stmt = $db->prepare('UPDATE media SET alt = :alt, span = :span WHERE id = :id');
    $stmt->bindValue(':alt', $alt);
    $stmt->bindValue(':span', $span);
    $stmt->bindValue(':id', $id);
    $stmt->execute();

    if ($db->changes() === 0) {
        jsonResponse(['error' => 'Media not found'], 404);
    }

    jsonResponse(['id' => $id, 'alt' => $alt, 'span' => $span]);
}

jsonResponse(['error' => 'Not found'], 404);
