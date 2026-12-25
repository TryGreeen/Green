<?php
/*
 * THINK 3D – Versand des Kontaktformulars.
 * Schickt die Anfrage samt Dateianhängen per E-Mail an EMPFAENGER.
 * Es wird nichts auf dem Server gespeichert.
 *
 * Versandweg:
 *  - Ist SMTP_PASS gesetzt (Umgebungsvariable), geht die Mail per SMTP raus,
 *    z. B. über das Gmail-Konto mit einem App-Passwort (für HomeDroid).
 *      SMTP_USER   Konto, Standard: EMPFAENGER
 *      SMTP_PASS   App-Passwort (nie ins Repo schreiben!)
 *      SMTP_HOST   Standard: smtp.gmail.com
 *      SMTP_PORT   Standard: 465
 *      SMTP_SECURE ssl (Standard), tls (STARTTLS) oder none (nur zum Testen)
 *  - Sonst über PHP mail() (klassisches Webhosting).
 */

const EMPFAENGER    = 'think3dshop@gmail.com';
const MAX_DATEIEN   = 5;
const MAX_PRO_DATEI = 10 * 1024 * 1024;   // 10 MB
const MAX_GESAMT    = 20 * 1024 * 1024;   // 20 MB
const ENDUNGEN      = ['jpg','jpeg','png','gif','webp','heic','pdf','svg','dxf','ai','eps',
                       'stl','obj','3mf','step','stp','zip','txt'];

function antwort(bool $ok, string $text, int $code = 200): void {
    $json = stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
    if ($json) {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $text], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: kontakt.html?' . ($ok ? 'gesendet=1' : 'fehler=' . rawurlencode($text)) . '#anfrage', true, 303);
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: kontakt.html', true, 303);
    exit;
}

// Spam-Schutz: verstecktes Feld muss leer sein, Formular darf nicht in unter 3 Sekunden ausgefüllt sein
if (!empty($_POST['website'])) antwort(true, 'Danke!');
$start = (int)($_POST['t'] ?? 0);
if ($start > 0 && (time() * 1000 - $start) < 3000) antwort(false, 'Bitte versuchen Sie es noch einmal.', 400);

$feld = fn(string $n, int $max = 200) => trim(mb_substr((string)($_POST[$n] ?? ''), 0, $max));
$name      = $feld('name');
$email     = $feld('email');
$telefon   = $feld('telefon', 60);
$leistung  = $feld('leistung', 80);
$nachricht = $feld('nachricht', 10000);

if ($name === '' || $nachricht === '') antwort(false, 'Bitte Name und Nachricht ausfüllen.', 400);
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $email)) antwort(false, 'Bitte eine gültige E-Mail-Adresse angeben.', 400);
if (empty($_POST['einwilligung'])) antwort(false, 'Bitte der Datenschutzerklärung zustimmen.', 400);
foreach ([$name, $telefon, $leistung] as $v) {
    if (preg_match('/[\r\n]/', $v)) antwort(false, 'Ungültige Eingabe.', 400);
}

// Dateien prüfen
$anhaenge = [];
$gesamt = 0;
if (!empty($_FILES['dateien']) && is_array($_FILES['dateien']['name'])) {
    $f = $_FILES['dateien'];
    for ($i = 0; $i < count($f['name']); $i++) {
        if ($f['error'][$i] === UPLOAD_ERR_NO_FILE) continue;
        if ($f['error'][$i] === UPLOAD_ERR_INI_SIZE || $f['error'][$i] === UPLOAD_ERR_FORM_SIZE)
            antwort(false, 'Eine Datei ist zu groß (max. 10 MB pro Datei).', 400);
        if ($f['error'][$i] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'][$i]))
            antwort(false, 'Eine Datei konnte nicht hochgeladen werden.', 400);
        if (count($anhaenge) >= MAX_DATEIEN) antwort(false, 'Bitte höchstens ' . MAX_DATEIEN . ' Dateien anhängen.', 400);
        $dateiname = preg_replace('/[^\w.\- ]+/u', '_', basename($f['name'][$i]));
        $endung = strtolower(pathinfo($dateiname, PATHINFO_EXTENSION));
        if (!in_array($endung, ENDUNGEN, true)) antwort(false, 'Dateityp .' . $endung . ' ist nicht erlaubt.', 400);
        $groesse = (int)$f['size'][$i];
        if ($groesse > MAX_PRO_DATEI) antwort(false, 'Eine Datei ist zu groß (max. 10 MB pro Datei).', 400);
        $gesamt += $groesse;
        if ($gesamt > MAX_GESAMT) antwort(false, 'Die Dateien sind zusammen zu groß (max. 20 MB).', 400);
        $anhaenge[] = ['name' => $dateiname, 'daten' => file_get_contents($f['tmp_name'][$i])];
    }
} elseif (empty($_POST) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    antwort(false, 'Die Dateien sind zusammen zu groß.', 400);
}

// E-Mail zusammenbauen
$host = preg_replace('/^www\./', '', strtolower($_SERVER['SERVER_NAME'] ?? 'localhost'));
$absender = 'website@' . $host;
$betreff = 'Website-Anfrage: ' . ($leistung ?: 'Allgemein') . ' – ' . $name;
$text = "Neue Anfrage über das Kontaktformular\n\n"
      . "Name: $name\nE-Mail: $email\n"
      . ($telefon !== '' ? "Telefon: $telefon\n" : '')
      . "Leistung: $leistung\n"
      . 'Anhänge: ' . (count($anhaenge) ? implode(', ', array_column($anhaenge, 'name')) : 'keine') . "\n\n"
      . "Nachricht:\n$nachricht\n";

$grenze = '=_t3d_' . bin2hex(random_bytes(12));
$header = [
    'From: =?UTF-8?B?' . base64_encode('THINK 3D Website') . "?= <$absender>",
    'Reply-To: =?UTF-8?B?' . base64_encode($name) . "?= <$email>",
    'MIME-Version: 1.0',
    "Content-Type: multipart/mixed; boundary=\"$grenze\"",
];
$body = "--$grenze\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
      . chunk_split(base64_encode($text));
foreach ($anhaenge as $a) {
    $n = '=?UTF-8?B?' . base64_encode($a['name']) . '?=';
    $body .= "--$grenze\r\nContent-Type: application/octet-stream; name=\"$n\"\r\n"
           . "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"$n\"\r\n\r\n"
           . chunk_split(base64_encode($a['daten']));
}
$body .= "--$grenze--\r\n";

$smtpPass = (string)getenv('SMTP_PASS');
if ($smtpPass !== '') {
    $smtpUser = getenv('SMTP_USER') ?: EMPFAENGER;
    // Gmail verlangt das eigene Konto als Absender
    $header[0] = 'From: =?UTF-8?B?' . base64_encode('THINK 3D Website') . "?= <$smtpUser>";
    $header[] = 'To: ' . EMPFAENGER;
    $header[] = 'Subject: =?UTF-8?B?' . base64_encode($betreff) . '?=';
    $header[] = 'Date: ' . date('r');
    $header[] = 'Message-ID: <' . bin2hex(random_bytes(16)) . '@' . substr(strrchr($smtpUser, '@'), 1) . '>';
    $ok = smtp_senden($smtpUser, $smtpPass, $smtpUser, EMPFAENGER, implode("\r\n", $header) . "\r\n\r\n" . $body);
} else {
    $ok = mail(EMPFAENGER, '=?UTF-8?B?' . base64_encode($betreff) . '?=', $body, implode("\r\n", $header), '-f' . $absender);
}
if (!$ok) antwort(false, 'Der Versand hat leider nicht geklappt. Bitte schreiben Sie direkt an ' . EMPFAENGER . '.', 500);
antwort(true, 'Danke! Ihre Anfrage ist angekommen. Ich melde mich schnellstmöglich.');

/* Kleiner SMTP-Client ohne Zusatzbibliothek (SSL/STARTTLS, AUTH LOGIN). */
function smtp_senden(string $user, string $pass, string $von, string $an, string $mail): bool {
    $host   = getenv('SMTP_HOST') ?: 'smtp.gmail.com';
    $port   = (int)(getenv('SMTP_PORT') ?: 465);
    $secure = strtolower(getenv('SMTP_SECURE') ?: 'ssl');
    $ziel   = ($secure === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $ctx    = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true]]);
    $s = @stream_socket_client($ziel, $errno, $errstr, 20, STREAM_CLIENT_CONNECT, $ctx);
    if (!$s) { error_log("SMTP: Verbindung fehlgeschlagen: $errstr"); return false; }
    stream_set_timeout($s, 30);
    $lies = function () use ($s): string {
        $antwort = '';
        while (($zeile = fgets($s, 1024)) !== false) {
            $antwort .= $zeile;
            if (strlen($zeile) < 4 || $zeile[3] === ' ') break;
        }
        return $antwort;
    };
    $befehl = function (?string $cmd, array $codes) use ($s, $lies): bool {
        if ($cmd !== null) fwrite($s, $cmd . "\r\n");
        $a = $lies();
        if (!in_array((int)substr($a, 0, 3), $codes, true)) {
            error_log('SMTP: unerwartete Antwort: ' . trim($a));
            return false;
        }
        return true;
    };
    $ego = 'EHLO ' . (gethostname() ?: 'localhost');
    $ok = $befehl(null, [220]) && $befehl($ego, [250]);
    if ($ok && $secure === 'tls') {
        $ok = $befehl('STARTTLS', [220])
           && stream_socket_enable_crypto($s, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)
           && $befehl($ego, [250]);
    }
    if ($ok && $secure !== 'none') {
        $ok = $befehl('AUTH LOGIN', [334]) && $befehl(base64_encode($user), [334]) && $befehl(base64_encode($pass), [235]);
    }
    // Zeilen, die mit einem Punkt beginnen, verdoppeln (SMTP-Regel)
    $daten = preg_replace('/^\./m', '..', str_replace(["\r\n", "\n"], ["\n", "\r\n"], $mail));
    $ok = $ok && $befehl("MAIL FROM:<$von>", [250]) && $befehl("RCPT TO:<$an>", [250, 251])
              && $befehl('DATA', [354]) && $befehl($daten . "\r\n.", [250]);
    @fwrite($s, "QUIT\r\n");
    fclose($s);
    return $ok;
}
