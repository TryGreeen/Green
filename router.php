<?php
/*
 * THINK 3D – Router für den eingebauten PHP-Webserver (z. B. auf HomeDroid).
 * Start:  php -S 0.0.0.0:8080 router.php   (auf HomeDroid: php84)
 * Übernimmt die Aufgaben der .htaccess, die nur Apache liest:
 * Umleitung auf www, interne Dateien sperren, eigene 404-Seite,
 * Sicherheits- und Cache-Header.
 */

$pfad = rawurldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');
$host = strtolower($_SERVER['HTTP_HOST'] ?? '');

// think3d.info ohne www -> https://www.think3d.info
if ($host === 'think3d.info') {
    header('Location: https://www.think3d.info' . ($_SERVER['REQUEST_URI'] ?? '/'), true, 301);
    exit;
}

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('X-Frame-Options: SAMEORIGIN');
header('Permissions-Policy: camera=(), microphone=(), geolocation=()');

function nicht_gefunden(): void {
    http_response_code(404);
    header('Content-Type: text/html; charset=utf-8');
    readfile(__DIR__ . '/404.html');
    exit;
}

// Interne Dateien und Ordner nicht ausliefern
if (str_contains($pfad, '..')
    || preg_match('~(^|/)\.~', $pfad)                    // .htaccess, .git, …
    || preg_match('~\.(md|py|sh|json|lock|ini)$~i', $pfad)
    || preg_match('~^/(tools|vendor)(/|$)~', $pfad)
    || $pfad === '/router.php') {
    nicht_gefunden();
}

if ($pfad === '/') $pfad = '/index.html';

// Das Kontaktformular ist das einzige PHP-Skript
if ($pfad === '/kontakt.php') {
    require __DIR__ . '/kontakt.php';
    exit;
}
if (preg_match('~\.php$~i', $pfad)) nicht_gefunden();

$datei = realpath(__DIR__ . $pfad);
if ($datei === false || !str_starts_with($datei, __DIR__ . DIRECTORY_SEPARATOR) || !is_file($datei)) {
    nicht_gefunden();
}

// Cache: HTML kurz, Bilder/Schriften/CSS/JS länger
$endung = strtolower(pathinfo($datei, PATHINFO_EXTENSION));
if ($endung === 'html') {
    header('Cache-Control: public, max-age=300');
} elseif (in_array($endung, ['css', 'js', 'webp', 'png', 'jpg', 'jpeg', 'svg', 'woff2', 'ico'], true)) {
    header('Cache-Control: public, max-age=2592000');
}

// Datei vom eingebauten Server ausliefern lassen (setzt den passenden Content-Type)
return false;
