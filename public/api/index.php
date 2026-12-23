<?php
// Konten für den Webspace (Apache + PHP 7.4 oder neuer). Gleiche Wege und Antworten wie server/konten.js,
// das bei npm run dev läuft. Die Regeln (Endungen, Längen, Sysadmin) kommen beim Build aus src/konto/regeln.js
// als regeln.json hierher, damit es sie nur an einer Stelle gibt.

declare(strict_types=1);

// Warnungen nie in die Antwort schreiben, sonst ist das JSON kaputt. Sie landen im Fehlerlog des Webspace.
ini_set('display_errors', '0');

const ONLINE_SEKUNDEN = 75;
const SITZUNG_TAGE = 30;
const FEHLVERSUCHE = 10;     // Einloggen, je IP in zehn Minuten
const LINKS_JE_IP = 5;       // Passwort vergessen, je IP in zehn Minuten
const LINK_MINUTEN = 60;
const STAND_GRENZE = 2000000; // Zeichen je Spielstand
const SCHADEN_MAX = 500;      // wie in src/spiel/schadenswerte.js

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function antworte(int $status, array $inhalt): void {
    http_response_code($status);
    echo json_encode($inhalt, JSON_UNESCAPED_UNICODE);
    exit;
}

$REGELN = json_decode((string) @file_get_contents(__DIR__ . '/regeln.json'), true);
if (!$REGELN) antworte(500, ['fehler' => 'Die Regeln fehlen auf dem Server (api/regeln.json).']);

// ---------- Regeln, wie in src/konto/regeln.js ----------

function pruefeName($name): ?string {
    global $REGELN;
    $min = $REGELN['NAME_MIN']; $max = $REGELN['NAME_MAX'];
    if (!is_string($name) || strlen($name) < $min || strlen($name) > $max) return "Der Benutzername braucht $min bis $max Zeichen.";
    if (!preg_match('/^[A-Za-z0-9]+$/', $name)) return 'Im Benutzernamen sind nur Buchstaben (ohne Umlaute) und Zahlen erlaubt.';
    if (!preg_match('/[A-Za-z]/', $name)) return 'Der Benutzername braucht mindestens einen Buchstaben, nur Zahlen sind nicht erlaubt.';
    return null;
}

function pruefeEmail($email): ?string {
    global $REGELN;
    if (!is_string($email) || strlen($email) > 254 || !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@.]+$/u', $email)) return 'Bitte eine gültige Email-Adresse eingeben.';
    $endung = substr($email, strrpos($email, '.') + 1);
    $endung = function_exists('mb_strtolower') ? mb_strtolower($endung) : strtolower($endung);
    if (!in_array($endung, $REGELN['ENDUNGEN'], true)) return "Die Endung .$endung ist nicht erlaubt. Erlaubt sind Länderendungen Europas sowie .com und .net.";
    return null;
}

function pruefePasswort($pw): ?string {
    global $REGELN;
    if (!is_string($pw) || (function_exists('mb_strlen') ? mb_strlen($pw) : strlen($pw)) < $REGELN['PASSWORT_MIN']) return "Das Passwort braucht mindestens {$REGELN['PASSWORT_MIN']} Zeichen.";
    if (strlen($pw) > 200) return 'Das Passwort ist zu lang.';
    return null;
}

function istSysadmin(string $name): bool {
    global $REGELN;
    return $name === $REGELN['SYSADMIN'];
}

/** Ränge wie in src/konto/regeln.js: sysadmin (fest), admin (ernannt), sonst mitglied. */
function rangVon(array $m): string {
    if (istSysadmin($m['name'])) return 'sysadmin';
    return ($m['rang'] ?? '') === 'admin' ? 'admin' : 'mitglied';
}

function hatAdminRechte(array $m): bool { return rangVon($m) !== 'mitglied'; }

// ---------- Speicher: eine Datei, für die ganze Anfrage gesperrt ----------

/** Möglichst außerhalb des Webordners, sonst hier in daten/ (dann per .htaccess und PHP-Kopf geschützt). */
function datenOrdner(): string {
    $draussen = dirname((string) ($_SERVER['DOCUMENT_ROOT'] ?? '')) . '/bogenschuetze-daten';
    if ((is_dir($draussen) || @mkdir($draussen, 0700, true)) && is_writable($draussen)) return $draussen;
    $drinnen = __DIR__ . '/daten';
    if (!is_dir($drinnen)) @mkdir($drinnen, 0700, true);
    if (!file_exists("$drinnen/.htaccess")) @file_put_contents("$drinnen/.htaccess", "Require all denied\n");
    if (!is_writable($drinnen)) antworte(500, ['fehler' => 'Der Server darf die Kontodaten nicht speichern (Ordner api/daten nicht beschreibbar).']);
    return $drinnen;
}

// Die Datei beginnt mit einer PHP-Zeile: Ruft sie jemand direkt auf, sieht er nichts.
const KOPF = "<?php http_response_code(404); exit; ?>\n";

$DATEI = datenOrdner() . '/konten.php';
$griff = fopen($DATEI, 'c+');
if (!$griff || !flock($griff, LOCK_EX)) antworte(500, ['fehler' => 'Die Kontodaten sind gerade gesperrt.']);
$roh = stream_get_contents($griff);
$daten = json_decode(substr((string) $roh, strlen(KOPF)), true) ?: ['mitglieder' => [], 'sitzungen' => [], 'sperren' => []];
$daten['sperren'] = $daten['sperren'] ?? [];
$geaendert = false;

function sichere(): void {
    global $griff, $daten;
    ftruncate($griff, 0);
    rewind($griff);
    fwrite($griff, KOPF . json_encode($daten, JSON_UNESCAPED_UNICODE));
    fflush($griff);
}

register_shutdown_function(function () {
    global $griff, $geaendert;
    if ($geaendert) sichere();
    flock($griff, LOCK_UN);
    fclose($griff);
});

// ---------- Hilfen ----------

/** array_is_list gibt es erst ab PHP 8.1 */
function array_is_list_kompat(array $a): bool { return $a === [] ? false : array_keys($a) === range(0, count($a) - 1); }

function jetzt(): int { return (int) round(microtime(true) * 1000); }

function ip(): string {
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    return $ip === '::1' || $ip === '127.0.0.1' ? '127.0.0.1 (dieser Rechner)' : (string) preg_replace('/^::ffff:/', '', $ip);
}

function browserVon(string $ua): string {
    $v = function (string $muster) use ($ua): string { return preg_match($muster, $ua, $m) ? explode('.', $m[1])[0] : ''; };
    if (strpos($ua, 'Edg/') !== false) return 'Edge ' . $v('#Edg/([\d.]+)#');
    if (strpos($ua, 'OPR/') !== false) return 'Opera ' . $v('#OPR/([\d.]+)#');
    if (strpos($ua, 'SamsungBrowser/') !== false) return 'Samsung Internet ' . $v('#SamsungBrowser/([\d.]+)#');
    if (strpos($ua, 'Firefox/') !== false) return 'Firefox ' . $v('#Firefox/([\d.]+)#');
    if (strpos($ua, 'Chrome/') !== false) return 'Chrome ' . $v('#Chrome/([\d.]+)#');
    if (strpos($ua, 'Safari/') !== false) return trim('Safari ' . $v('#Version/([\d.]+)#'));
    return 'Unbekannt';
}

function systemVon(string $ua): string {
    if (strpos($ua, 'Windows NT 10') !== false) return 'Windows 10/11';
    if (strpos($ua, 'Windows') !== false) return 'Windows';
    if (preg_match('/Android ([\d.]+)/', $ua, $m)) return "Android $m[1]";
    if (preg_match('/iPhone|iPad|iPod/', $ua)) return trim('iOS ' . (preg_match('/OS (\d+)_/', $ua, $m) ? $m[1] : ''));
    if (strpos($ua, 'CrOS') !== false) return 'ChromeOS';
    if (strpos($ua, 'Mac OS X') !== false) return 'macOS';
    if (strpos($ua, 'Linux') !== false) return 'Linux';
    return 'Unbekannt';
}

function lebenszeichen(array &$m): void {
    global $geaendert;
    $ua = (string) ($_SERVER['HTTP_USER_AGENT'] ?? '');
    $m['ip'] = ip();
    $m['browser'] = browserVon($ua);
    $m['system'] = systemVon($ua);
    $m['zuletzt'] = jetzt();
    $geaendert = true;
}

function istOnline(array $m): bool { return jetzt() - ($m['zuletzt'] ?? 0) < ONLINE_SEKUNDEN * 1000; }

function standDatei(array $m): string { return datenOrdner() . '/spielstaende/' . $m['id'] . '.php'; }

function leseStand(array $m): ?array {
    $datei = standDatei($m);
    if (!is_file($datei)) return null;
    $inhalt = json_decode(substr((string) file_get_contents($datei), strlen(KOPF)), true);
    return is_array($inhalt) ? $inhalt : null;
}

function schreibeStand(array $m, array $stand): void {
    $ordner = datenOrdner() . '/spielstaende';
    if (!is_dir($ordner)) @mkdir($ordner, 0700, true);
    $ok = @file_put_contents(standDatei($m), KOPF . json_encode(['daten' => $stand, 'zeit' => jetzt()], JSON_UNESCAPED_UNICODE), LOCK_EX);
    if ($ok === false) antworte(500, ['fehler' => 'Der Spielstand konnte nicht gespeichert werden.']);
}

/** Bricht mit 401/403 ab, wenn kein Admin oder Sysadmin fragt. Gibt den Index des Fragenden zurück. */
function adminPruefen(): int {
    global $daten;
    $i = ich();
    if ($i === null) antworte(401, ['fehler' => 'Bitte zuerst einloggen.']);
    if (!hatAdminRechte($daten['mitglieder'][$i])) antworte(403, ['fehler' => 'Nur Admins dürfen das.']);
    lebenszeichen($daten['mitglieder'][$i]);
    return $i;
}

function exakt(string $name): ?int {
    global $daten;
    foreach ($daten['mitglieder'] as $i => $m) if ($m['name'] === $name) return $i;
    return null;
}

function oeffentlich(array $m): array { return ['name' => $m['name'], 'rang' => rangVon($m), 'sysadmin' => istSysadmin($m['name']), 'admin' => hatAdminRechte($m)]; }

function setzeSitzung(string $token, int $tage): void {
    setcookie('sitzung', $token, [
        'expires' => $tage ? time() + $tage * 86400 : time() - 3600,
        'path' => '/',
        'secure' => istHttps(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function neueSitzung(array $m): void {
    global $daten, $geaendert;
    $token = bin2hex(random_bytes(32));
    $daten['sitzungen'][$token] = ['id' => $m['id'], 'bis' => jetzt() + SITZUNG_TAGE * 86400000];
    foreach ($daten['sitzungen'] as $t => $s) if ($s['bis'] < jetzt()) unset($daten['sitzungen'][$t]);
    setzeSitzung($token, SITZUNG_TAGE);
    $geaendert = true;
}

/** Index des eingeloggten Mitglieds oder null */
function ich(): ?int {
    global $daten;
    $token = (string) ($_COOKIE['sitzung'] ?? '');
    $s = $token !== '' ? ($daten['sitzungen'][$token] ?? null) : null;
    if (!$s || $s['bis'] < jetzt()) return null;
    foreach ($daten['mitglieder'] as $i => $m) if ($m['id'] === $s['id']) return empty($m['gesperrt']) ? $i : null;
    return null;
}

/** Vom Admin gesperrte IP-Adressen (nicht zu verwechseln mit der Sperre nach Fehlversuchen). */
function ipGesperrt(?string $ip): bool {
    global $daten;
    return $ip !== null && $ip !== '' && in_array($ip, $daten['ipSperren'] ?? [], true);
}

/** Zählt Versuche je IP; true, wenn die Grenze erreicht ist. */
function gesperrt(string $art, int $grenze, bool $zaehlen): bool {
    global $daten, $geaendert;
    foreach ($daten['sperren'] as $k => $v) if ($v['bis'] < jetzt()) unset($daten['sperren'][$k]);
    $k = $art . ':' . ip();
    $v = $daten['sperren'][$k] ?? null;
    if ($v && $v['zahl'] >= $grenze) return true;
    if ($zaehlen) {
        $daten['sperren'][$k] = $v ? ['zahl' => $v['zahl'] + 1, 'bis' => $v['bis']] : ['zahl' => 1, 'bis' => jetzt() + 600000];
        $geaendert = true;
    }
    return false;
}

function findeMitglied(string $feld, string $wert): ?int {
    global $daten;
    foreach ($daten['mitglieder'] as $i => $m) if (strtolower($m[$feld]) === strtolower($wert)) return $i;
    return null;
}

function istHttps(): bool {
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}

function seitenAdresse(): string {
    $https = istHttps();
    return ($https ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];
}

function sendeMail(string $an, string $betreff, string $text): void {
    $host = preg_replace('/^(www|bogenschuetze)\./', '', (string) $_SERVER['HTTP_HOST']);
    $absender = "noreply@$host";
    $kopf = [
        'From' => '=?UTF-8?B?' . base64_encode('Bogenschütze') . "?= <$absender>",
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=utf-8',
        'Content-Transfer-Encoding' => 'base64',
    ];
    $kopfText = '';
    foreach ($kopf as $k => $v) $kopfText .= "$k: $v\r\n";
    $ok = @mail($an, '=?UTF-8?B?' . base64_encode($betreff) . '?=', chunk_split(base64_encode($text)), $kopfText, "-f$absender");
    if (!$ok) error_log("Bogenschütze: Mail an $an nicht verschickt");
}

$roherKoerper = (string) file_get_contents('php://input');
if (strlen($roherKoerper) > STAND_GRENZE) antworte(413, ['fehler' => 'Der Spielstand ist zu groß.']);
$koerper = json_decode($roherKoerper, true);
if (!is_array($koerper)) $koerper = [];

// ---------- Wege ----------

$weg = $_SERVER['REQUEST_METHOD'] . ' ' . ($_GET['weg'] ?? '');

// Vom Admin gesperrte IP-Adresse: kein Registrieren, Einloggen oder Spielstand
if (ipGesperrt(ip())) antworte(403, ['fehler' => 'Von deiner IP-Adresse ist kein Zugang möglich.']);

switch ($weg) {
    case 'POST registrieren': {
        $name = $koerper['name'] ?? null; $email = $koerper['email'] ?? null; $pw = $koerper['passwort'] ?? null;
        $fehler = pruefeName($name) ?? pruefeEmail($email) ?? pruefePasswort($pw);
        if ($fehler) antworte(400, ['fehler' => $fehler]);
        if (findeMitglied('name', $name) !== null) antworte(409, ['fehler' => 'Dieser Benutzername ist schon vergeben.']);
        if (findeMitglied('email', $email) !== null) antworte(409, ['fehler' => 'Mit dieser Email-Adresse gibt es schon ein Konto.']);
        $m = ['id' => bin2hex(random_bytes(8)), 'name' => $name, 'email' => $email, 'hash' => password_hash($pw, PASSWORD_DEFAULT), 'seit' => jetzt()];
        lebenszeichen($m);
        $daten['mitglieder'][] = $m;
        neueSitzung($m);
        antworte(200, ['ich' => oeffentlich($m)]);
    }

    case 'POST einloggen': {
        if (gesperrt('login', FEHLVERSUCHE, false)) antworte(429, ['fehler' => 'Zu viele Fehlversuche. Bitte in zehn Minuten noch einmal.']);
        $name = (string) ($koerper['name'] ?? ''); $pw = (string) ($koerper['passwort'] ?? '');
        $i = findeMitglied('name', $name) ?? findeMitglied('email', $name);
        if ($i === null || !password_verify($pw, $daten['mitglieder'][$i]['hash'])) {
            gesperrt('login', FEHLVERSUCHE, true);
            antworte(401, ['fehler' => 'Benutzername oder Passwort stimmt nicht.']);
        }
        if (!empty($daten['mitglieder'][$i]['gesperrt'])) antworte(403, ['fehler' => 'Dieses Konto ist gesperrt.']);
        lebenszeichen($daten['mitglieder'][$i]);
        neueSitzung($daten['mitglieder'][$i]);
        antworte(200, ['ich' => oeffentlich($daten['mitglieder'][$i])]);
    }

    case 'POST ausloggen': {
        $i = ich();
        if ($i !== null) $daten['mitglieder'][$i]['zuletzt'] = 0;
        unset($daten['sitzungen'][(string) ($_COOKIE['sitzung'] ?? '')]);
        $geaendert = true;
        setzeSitzung('', 0);
        antworte(200, ['ich' => null]);
    }

    case 'GET ich': {
        $i = ich();
        if ($i !== null) lebenszeichen($daten['mitglieder'][$i]);
        // schaden: im Admin-Menu eingestellter Schaden je Gegner- und Tierart, gilt für alle Spieler
        antworte(200, ['ich' => $i !== null ? oeffentlich($daten['mitglieder'][$i]) : null, 'schaden' => (object) ($daten['schaden'] ?? [])]);
    }

    case 'POST abwesend': {
        $i = ich();
        if ($i !== null) { $daten['mitglieder'][$i]['zuletzt'] = 0; $geaendert = true; }
        antworte(200, []);
    }

    case 'POST passwort-vergessen': {
        if (gesperrt('link', LINKS_JE_IP, true)) antworte(429, ['fehler' => 'Zu viele Anfragen. Bitte in zehn Minuten noch einmal.']);
        $email = (string) ($koerper['email'] ?? '');
        if (pruefeEmail($email)) antworte(400, ['fehler' => 'Bitte eine gültige Email-Adresse eingeben.']);
        $i = findeMitglied('email', $email);
        if ($i !== null) {
            $m = &$daten['mitglieder'][$i];
            $token = bin2hex(random_bytes(32));
            $m['zuruecksetzen'] = ['hash' => hash('sha256', $token), 'bis' => jetzt() + LINK_MINUTEN * 60000];
            $geaendert = true;
            $link = seitenAdresse() . "/?zuruecksetzen=$token";
            sendeMail($m['email'], 'Bogenschütze: Passwort neu setzen',
                "Hallo {$m['name']},\n\nüber diesen Link kannst du ein neues Passwort setzen:\n\n$link\n\nDer Link gilt " . LINK_MINUTEN . " Minuten und nur einmal.\nHast du das nicht angefordert, kannst du diese Mail einfach ignorieren. Dein Passwort bleibt dann, wie es ist.\n");
        }
        antworte(200, ['ok' => true]);
    }

    case 'POST passwort-neu': {
        $pw = $koerper['passwort'] ?? null;
        $fehler = pruefePasswort($pw);
        if ($fehler) antworte(400, ['fehler' => $fehler]);
        $h = hash('sha256', (string) ($koerper['token'] ?? ''));
        $gefunden = null;
        foreach ($daten['mitglieder'] as $i => $m) {
            if (isset($m['zuruecksetzen']) && hash_equals($m['zuruecksetzen']['hash'], $h) && $m['zuruecksetzen']['bis'] > jetzt()) $gefunden = $i;
        }
        if ($gefunden === null) antworte(400, ['fehler' => 'Der Link ist abgelaufen oder wurde schon benutzt. Bitte einen neuen anfordern.']);
        if (!empty($daten['mitglieder'][$gefunden]['gesperrt'])) antworte(403, ['fehler' => 'Dieses Konto ist gesperrt.']);
        $m = &$daten['mitglieder'][$gefunden];
        $m['hash'] = password_hash($pw, PASSWORD_DEFAULT);
        unset($m['zuruecksetzen']);
        foreach ($daten['sitzungen'] as $t => $s) if ($s['id'] === $m['id']) unset($daten['sitzungen'][$t]);
        lebenszeichen($m);
        neueSitzung($m);
        antworte(200, ['ich' => oeffentlich($m)]);
    }

    /** Der Spielstand des Mitglieds: { stand, plaetze: { 1, 2, 3 } }, egal an welchem PC es spielt. */
    case 'GET spielstand': {
        $i = ich();
        if ($i === null) antworte(401, ['fehler' => 'Bitte zuerst einloggen.']);
        antworte(200, leseStand($daten['mitglieder'][$i]) ?? ['daten' => null]);
    }

    case 'POST spielstand': {
        $i = ich();
        if ($i === null) antworte(401, ['fehler' => 'Bitte zuerst einloggen.']);
        $stand = $koerper['daten'] ?? null;
        if (!is_array($stand) || array_is_list_kompat($stand)) antworte(400, ['fehler' => 'Kein Spielstand.']);
        schreibeStand($daten['mitglieder'][$i], $stand);
        antworte(200, ['ok' => true]);
    }

    /** Sysadmin: ein Konto mit Spielstand ansehen. ?name=… */
    case 'GET admin/konto': {
        adminPruefen();
        $i = exakt((string) ($_GET['name'] ?? ''));
        if ($i === null) antworte(404, ['fehler' => 'Dieses Konto gibt es nicht.']);
        $m = $daten['mitglieder'][$i];
        $stand = leseStand($m);
        antworte(200, ['name' => $m['name'], 'email' => $m['email'], 'rang' => rangVon($m), 'sysadmin' => istSysadmin($m['name']), 'ip' => $m['ip'] ?? '', 'gesperrt' => !empty($m['gesperrt']), 'ipGesperrt' => ipGesperrt($m['ip'] ?? null), 'online' => istOnline($m), 'daten' => $stand['daten'] ?? null]);
    }

    /** Sysadmin: Name, Email-Adresse, Passwort oder Münzen eines Kontos ändern. { name, neuName, neuEmail, neuPasswort, muenzen } */
    case 'POST admin/konto': {
        $wer = adminPruefen();
        $i = exakt((string) ($koerper['name'] ?? ''));
        if ($i === null) antworte(404, ['fehler' => 'Dieses Konto gibt es nicht.']);
        $m = $daten['mitglieder'][$i];
        $neuName = $koerper['neuName'] ?? null; $neuEmail = $koerper['neuEmail'] ?? null; $neuPasswort = $koerper['neuPasswort'] ?? null; $muenzen = $koerper['muenzen'] ?? null; $neuRang = $koerper['neuRang'] ?? null;
        $sperren = $koerper['sperren'] ?? null; $ipSperren = $koerper['ipSperren'] ?? null;
        if (istSysadmin($m['name']) && !istSysadmin($daten['mitglieder'][$wer]['name'])) antworte(403, ['fehler' => 'Das Sysadmin-Konto kann nur der Sysadmin selbst bearbeiten.']);
        if ($sperren !== null || $ipSperren !== null) {
            if (istSysadmin($m['name'])) antworte(400, ['fehler' => 'Das Sysadmin-Konto lässt sich nicht sperren.']);
            if ($wer === $i) antworte(400, ['fehler' => 'Sich selbst kann man nicht sperren.']);
        }
        if ($ipSperren === true && !ipGesperrt($m['ip'] ?? null)) {
            if (($m['ip'] ?? '') === '') antworte(400, ['fehler' => 'Von diesem Konto ist noch keine IP-Adresse bekannt.']);
            if ($m['ip'] === ip()) antworte(400, ['fehler' => $m['ip'] . ' ist deine eigene IP-Adresse. Damit würdest du dich selbst aussperren.']);
            foreach ($daten['mitglieder'] as $x) if (istSysadmin($x['name']) && ($x['ip'] ?? '') === $m['ip']) antworte(400, ['fehler' => 'Diese IP-Adresse benutzt auch der Sysadmin. Sie lässt sich nicht sperren.']);
        }
        if ($neuRang !== null && $neuRang !== rangVon($m)) {
            if (!in_array($neuRang, ['admin', 'mitglied'], true)) antworte(400, ['fehler' => 'Unbekannter Rang.']);
            if (istSysadmin($m['name'])) antworte(400, ['fehler' => 'Der Rang des Sysadmin bleibt fest.']);
            if ($wer === $i) antworte(400, ['fehler' => 'Den eigenen Rang kann man nicht ändern.']);
        }
        if ($neuName !== null && $neuName !== $m['name']) {
            $fehler = pruefeName($neuName);
            if ($fehler) antworte(400, ['fehler' => $fehler]);
            if (istSysadmin($m['name']) || istSysadmin($neuName)) antworte(400, ['fehler' => 'Der Name des Sysadmin-Kontos lässt sich nicht ändern oder vergeben.']);
            $j = findeMitglied('name', $neuName);
            if ($j !== null && $j !== $i) antworte(409, ['fehler' => 'Dieser Benutzername ist schon vergeben.']);
        }
        if ($neuEmail !== null && $neuEmail !== $m['email']) {
            $fehler = pruefeEmail($neuEmail);
            if ($fehler) antworte(400, ['fehler' => $fehler]);
            $j = findeMitglied('email', $neuEmail);
            if ($j !== null && $j !== $i) antworte(409, ['fehler' => 'Mit dieser Email-Adresse gibt es schon ein Konto.']);
        }
        if ($neuPasswort !== null) {
            $fehler = pruefePasswort($neuPasswort);
            if ($fehler) antworte(400, ['fehler' => $fehler]);
        }
        $stand = null;
        if ($muenzen !== null) {
            if (!is_int($muenzen) || $muenzen < 0 || $muenzen > $REGELN['MUENZEN_MAX']) antworte(400, ['fehler' => 'Münzen: eine ganze Zahl von 0 bis ' . number_format($REGELN['MUENZEN_MAX'], 0, ',', '.') . '.']);
            $stand = leseStand($m);
            $haupt = $REGELN['STAND_HAUPT'];
            if (!isset($stand['daten'][$haupt]) || !is_array($stand['daten'][$haupt])) antworte(400, ['fehler' => 'Dieses Konto hat noch keinen Spielstand.']);
            $stand['daten'][$haupt]['muenzen'] = $muenzen;
        }
        // Erst alles prüfen, dann alles ändern
        if ($neuName !== null) $daten['mitglieder'][$i]['name'] = $neuName;
        if ($neuEmail !== null) $daten['mitglieder'][$i]['email'] = $neuEmail;
        if ($sperren === true) {
            $daten['mitglieder'][$i]['gesperrt'] = true;
            $daten['mitglieder'][$i]['zuletzt'] = 0;
            foreach ($daten['sitzungen'] as $t => $sz) if ($sz['id'] === $m['id']) unset($daten['sitzungen'][$t]);
        } elseif ($sperren === false) unset($daten['mitglieder'][$i]['gesperrt']);
        if ($ipSperren === true && !ipGesperrt($m['ip'] ?? null)) $daten['ipSperren'] = array_values(array_merge($daten['ipSperren'] ?? [], [$m['ip']]));
        elseif ($ipSperren === false) $daten['ipSperren'] = array_values(array_filter($daten['ipSperren'] ?? [], function ($ip) use ($m) { return $ip !== ($m['ip'] ?? ''); }));
        if ($neuRang === 'admin') $daten['mitglieder'][$i]['rang'] = 'admin';
        elseif ($neuRang === 'mitglied') unset($daten['mitglieder'][$i]['rang']);
        if ($neuPasswort !== null) {
            $daten['mitglieder'][$i]['hash'] = password_hash($neuPasswort, PASSWORD_DEFAULT);
            unset($daten['mitglieder'][$i]['zuruecksetzen']);
            // Überall abmelden, nur die eigene Sitzung des Sysadmin bleibt
            $meine = (string) ($_COOKIE['sitzung'] ?? '');
            $selbst = $wer === $i;
            foreach ($daten['sitzungen'] as $t => $sz) if ($sz['id'] === $m['id'] && !($selbst && $t === $meine)) unset($daten['sitzungen'][$t]);
        }
        if ($stand !== null) schreibeStand($m, $stand['daten']);
        $geaendert = true;
        antworte(200, ['name' => $daten['mitglieder'][$i]['name'], 'email' => $daten['mitglieder'][$i]['email'], 'rang' => rangVon($daten['mitglieder'][$i]), 'gesperrt' => !empty($daten['mitglieder'][$i]['gesperrt']), 'ipGesperrt' => ipGesperrt($m['ip'] ?? null), 'passwortNeu' => $neuPasswort !== null]);
    }

    /** Admins: Schaden je Gegner- und Tierart. { schaden: { art: wert } }, nur Abweichungen vom Standard; {} = alles Standard. */
    case 'POST admin/schaden': {
        adminPruefen();
        $schaden = $koerper['schaden'] ?? null;
        // {} kommt aus json_decode als leeres Array an: das heißt „alles Standard“
        if (!is_array($schaden) || ($schaden !== [] && array_is_list_kompat($schaden)) || count($schaden) > 100) antworte(400, ['fehler' => 'Keine Schadenswerte.']);
        $neu = [];
        foreach ($schaden as $art => $wert) {
            if (!is_string($art) || !preg_match('/^[a-z_]{1,30}$/', $art)) antworte(400, ['fehler' => "Unbekannte Art: $art"]);
            if ((!is_int($wert) && !is_float($wert)) || $wert < 0 || $wert > SCHADEN_MAX) antworte(400, ['fehler' => 'Schaden: eine Zahl von 0 bis ' . SCHADEN_MAX . '.']);
            $neu[$art] = round((float) $wert, 1);
        }
        $daten['schaden'] = $neu;
        $geaendert = true;
        antworte(200, ['schaden' => (object) $neu]);
    }

    case 'GET mitglieder': {
        $i = ich();
        if ($i === null) antworte(401, ['fehler' => 'Bitte zuerst einloggen.']);
        if (!hatAdminRechte($daten['mitglieder'][$i])) antworte(403, ['fehler' => 'Nur Admins dürfen die Mitglieder sehen.']);
        lebenszeichen($daten['mitglieder'][$i]);
        $liste = [];
        foreach ($daten['mitglieder'] as $x) {
            $liste[] = [
                'name' => $x['name'], 'email' => $x['email'], 'ip' => $x['ip'] ?? '', 'browser' => $x['browser'] ?? '', 'system' => $x['system'] ?? '',
                'seit' => $x['seit'], 'sysadmin' => istSysadmin($x['name']), 'rang' => rangVon($x), 'gesperrt' => !empty($x['gesperrt']), 'ipGesperrt' => ipGesperrt($x['ip'] ?? null), 'online' => istOnline($x),
            ];
        }
        antworte(200, ['mitglieder' => $liste]);
    }

    default:
        antworte(404, ['fehler' => 'Unbekannt']);
}
