<?php
// PHP Reverse Proxy for Apache XAMPP to Next.js
$requestUri = $_SERVER['REQUEST_URI'];

// Ensure target URI starts with /portfolio
if (strpos($requestUri, '/portfolio') !== 0) {
    $requestUri = '/portfolio' . $requestUri;
}

$targetUrl = 'http://127.0.0.1:3000' . $requestUri;

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $targetUrl);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HEADER, true);
curl_setopt($ch, CURLOPT_FOLLOWLOCATION, false);

// PHP consumes multipart POST bodies before this proxy runs. Rebuild the single-file
// upload from its temporary file and let cURL generate the new multipart boundary.
$method = $_SERVER['REQUEST_METHOD'];
$isMultipart = stripos($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/form-data') === 0;
$body = null;
if ($isMultipart && $method === 'POST') {
    $body = $_POST;
    foreach ($_FILES as $field => $file) {
        if (is_array($file['tmp_name']) || $file['error'] !== UPLOAD_ERR_OK) {
            http_response_code(400);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Upload rejected by PHP. Check the file and PHP upload size limits.']);
            exit;
        }
        $body[$field] = new CURLFile($file['tmp_name'], $file['type'], $file['name']);
    }
} elseif ($method !== 'GET' && $method !== 'HEAD') {
    $body = file_get_contents('php://input');
}

// Preserve the browser-facing host: Next's Origin checks must compare against
// localhost, rather than the internal upstream address 127.0.0.1:3000.
$incoming = function_exists('getallheaders') ? getallheaders() : [];
$headers = [];
foreach ($incoming as $key => $value) {
    $lower = strtolower($key);
    if (in_array($lower, ['host', 'content-length', 'connection', 'transfer-encoding', 'keep-alive', 'expect', 'proxy-authorization', 'proxy-authenticate', 'te', 'trailer', 'upgrade'], true)) continue;
    if ($isMultipart && $method === 'POST' && $lower === 'content-type') continue;
    $headers[] = "$key: $value";
}
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';
if (!preg_match('/^[a-zA-Z0-9.\-:\[\]]+$/', $host)) {
    http_response_code(400);
    exit('Invalid host');
}
$headers[] = 'Host: ' . $host;
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);
curl_setopt($ch, CURLOPT_TIMEOUT, 120);
if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
if ($method === 'HEAD') curl_setopt($ch, CURLOPT_NOBODY, true);

$response = curl_exec($ch);

// Local development recovery: restarting Apache/Windows can leave Node offline.
// Only a loopback visitor can trigger startup; no public startup endpoint exists.
if ($response === false && curl_errno($ch) === CURLE_COULDNT_CONNECT
    && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)
    && PHP_OS_FAMILY === 'Windows' && function_exists('proc_open')) {
    $node = (getenv('ProgramFiles') ?: 'C:\\Program Files') . '\\nodejs\\node.exe';
    $launcher = __DIR__ . DIRECTORY_SEPARATOR . 'scripts' . DIRECTORY_SEPARATOR . 'start-local.cjs';
    if (is_file($node) && is_file($launcher)) {
        $lock = fopen(sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'anushka-portfolio-start.lock', 'c');
        if ($lock && flock($lock, LOCK_EX)) {
            $process = proc_open([$node, $launcher, '--launch-only'], [
                0 => ['file', 'NUL', 'r'], 1 => ['file', 'NUL', 'a'], 2 => ['file', 'NUL', 'a']
            ], $pipes, __DIR__, null, ['bypass_shell' => true, 'create_process_group' => true]);
            if (is_resource($process)) proc_close($process);
            for ($attempt = 0; $attempt < 24; $attempt++) {
                usleep(500000);
                $response = curl_exec($ch);
                if ($response !== false || curl_errno($ch) !== CURLE_COULDNT_CONNECT) break;
            }
            flock($lock, LOCK_UN);
        }
        if ($lock) fclose($lock);
    }
}

if ($response === false) {
    http_response_code(502);
    echo '<!DOCTYPE html><html><head><title>Portfolio Gateway Error</title><style>body{background:#090d16;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;}.card{background:#111827;padding:2rem;border-radius:1rem;border:1px solid #374151;max-width:500px;text-align:center;}h1{color:#f43f5e;margin-top:0;}code{background:#1f2937;padding:0.2rem 0.5rem;border-radius:0.25rem;color:#06b6d4;}</style></head><body><div class="card"><h1>502 Bad Gateway</h1><p>The Next.js server is starting or offline on port 3000.</p><p>Please ensure <code>node scripts/start-local.cjs</code> is running in <code>c:\xampp\htdocs\portfolio</code>.</p></div></body></html>';
    exit;
}

$headerSize = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$headerContent = substr($response, 0, $headerSize);
$bodyContent = substr($response, $headerSize);

http_response_code($httpCode);

$headerBlocks = preg_split("/\r\n\r\n/", trim($headerContent));
$headerLines = explode("\r\n", end($headerBlocks));
foreach ($headerLines as $line) {
    if (!empty($line) && strpos($line, 'HTTP/') !== 0 && strpos(strtolower($line), 'transfer-encoding:') !== 0) {
        header($line, stripos($line, 'Set-Cookie:') !== 0);
    }
}

echo $bodyContent;
