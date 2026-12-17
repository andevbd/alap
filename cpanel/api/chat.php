<?php
// Alap chat engine — PHP version for cPanel shared hosting.
// Same rules as the Node version: 15-minute chats, messages deleted
// when the chat ends, no accounts, no online counter.
// Storage: JSON files in ../alap-data (blocked from the web by .htaccess).

header('Content-Type: application/json');
header('Cache-Control: no-store');

const MAX_CHAT_MINUTES = 15;
const SESSION_TTL = (MAX_CHAT_MINUTES + 5) * 60;
const USER_TTL = 90;
const STALE_MS = 15000;
const BLOCK = '/(https?:\/\/|www\.|wa\.me|t\.me|telegram|whatsapp|facebook\.com|instagram\.com|\b\d[\d\s-]{6,}\d\b)/i';

$dataDir = __DIR__ . '/../alap-data';
if (!is_dir($dataDir)) {
    mkdir($dataDir, 0775, true);
    file_put_contents($dataDir . '/.htaccess', "Require all denied\nDeny from all\n");
    file_put_contents($dataDir . '/index.html', '');
}

function now_ms() { return (int) round(microtime(true) * 1000); }
function rid() { return bin2hex(random_bytes(8)) . base_convert((string) now_ms(), 10, 36); }
function key_file($key) {
    global $dataDir;
    return $dataDir . '/' . preg_replace('/[^a-zA-Z0-9_-]/', '_', $key) . '.json';
}
function store_get($key) {
    $f = key_file($key);
    if (!is_file($f)) return null;
    $raw = file_get_contents($f);
    $data = json_decode($raw, true);
    if (!$data || !isset($data['v'])) return null;
    if (!empty($data['exp']) && $data['exp'] < time()) { @unlink($f); return null; }
    return $data['v'];
}
function store_set($key, $value, $ttl = 0) {
    $f = key_file($key);
    $payload = json_encode(['v' => $value, 'exp' => $ttl ? time() + $ttl : 0]);
    $fp = fopen($f, 'c+');
    if ($fp) {
        flock($fp, LOCK_EX);
        ftruncate($fp, 0);
        fwrite($fp, $payload);
        fflush($fp);
        flock($fp, LOCK_UN);
        fclose($fp);
    }
}
function store_del($key) { @unlink(key_file($key)); }

function u_key($id) { return 'alap_user_' . $id; }
function s_key($id) { return 'alap_session_' . $id; }
function m_key($id) { return 'alap_msgs_' . $id; }
const QUEUE = 'alap_queue';

function queue_all() { return store_get(QUEUE) ?: []; }
function queue_save($q) { store_set(QUEUE, array_values($q), 300); }
function queue_add($id) { $q = queue_all(); if (!in_array($id, $q, true)) { $q[] = $id; queue_save($q); } }
function queue_remove($id) { queue_save(array_filter(queue_all(), fn($x) => $x !== $id)); }
function msgs_all($sid) { return store_get(m_key($sid)) ?: []; }
function msgs_save($sid, $msgs) { store_set(m_key($sid), array_values($msgs), SESSION_TTL); }
function get_user($id) { return $id ? store_get(u_key($id)) : null; }
function save_user($id, $user) { store_set(u_key($id), $user, USER_TTL); }

function end_session($session, $reason) {
    if (!$session || !empty($session['ended'])) return;
    $session['ended'] = true;
    $session['reason'] = $reason;
    store_set(s_key($session['id']), $session, 120);
    store_del(m_key($session['id'])); // messages gone the moment chat ends
}

function compatible($a, $b) {
    $aOk = $a['pref'] === 'world' || $a['pref'] === $b['country'];
    $bOk = $b['pref'] === 'world' || $b['pref'] === $a['country'];
    return $aOk && $bOk;
}

function find_partner($userId, &$me) {
    if (!empty($me['session'])) {
        $old = store_get(s_key($me['session']));
        if ($old && empty($old['ended'])) end_session($old, 'left');
        $me['session'] = null;
        $me['partner'] = null;
    }
    queue_remove($userId);
    foreach (queue_all() as $otherId) {
        if ($otherId === $userId) continue;
        $other = get_user($otherId);
        if (!$other || now_ms() - $other['lastSeen'] > STALE_MS || !empty($other['session'])) {
            queue_remove($otherId);
            continue;
        }
        if (!compatible($me, $other)) continue;
        queue_remove($otherId);
        $session = [
            'id' => rid(), 'a' => $userId, 'b' => $otherId,
            'startedAt' => now_ms(),
            'expiresAt' => now_ms() + MAX_CHAT_MINUTES * 60 * 1000,
            'ended' => false, 'reason' => null,
        ];
        store_set(s_key($session['id']), $session, SESSION_TTL);
        msgs_save($session['id'], []);
        $me['session'] = $session['id'];
        $me['partner'] = $otherId;
        $me['seenUpTo'] = 0;
        $other['session'] = $session['id'];
        $other['partner'] = $userId;
        $other['seenUpTo'] = 0;
        save_user($userId, $me);
        save_user($otherId, $other);
        return ['status' => 'matched', 'session' => $session];
    }
    queue_add($userId);
    save_user($userId, $me);
    return ['status' => 'waiting'];
}

function session_state($userId, $me) {
    if (empty($me['session'])) {
        return ['status' => in_array($userId, queue_all(), true) ? 'waiting' : 'idle'];
    }
    $session = store_get(s_key($me['session']));
    if (!$session) return ['status' => 'ended', 'reason' => 'left'];
    if (!empty($session['ended'])) return ['status' => 'ended', 'reason' => $session['reason'] ?: 'left'];
    if (now_ms() > $session['expiresAt']) {
        end_session($session, 'time');
        return ['status' => 'ended', 'reason' => 'time'];
    }
    $partner = get_user($me['partner']);
    if (!$partner || now_ms() - $partner['lastSeen'] > STALE_MS) {
        end_session($session, 'left');
        return ['status' => 'ended', 'reason' => 'left'];
    }
    return [
        'status' => 'matched',
        'sessionId' => $session['id'],
        'expiresAt' => $session['expiresAt'],
        'partnerCountry' => $partner['country'],
        'partnerTyping' => ($partner['typingUntil'] ?? 0) > now_ms(),
        'partnerSeenUpTo' => $partner['seenUpTo'] ?? 0,
        'messages' => msgs_all($session['id']),
    ];
}

$body = json_decode(file_get_contents('php://input'), true) ?: [];
$action = $body['action'] ?? '';
$userId = $body['userId'] ?? '';
if (!is_string($userId) || $userId === '' || strlen($userId) > 64) {
    echo json_encode(['error' => 'bad_user']);
    exit;
}
$me = get_user($userId) ?: [
    'partner' => null, 'session' => null, 'pref' => 'world', 'country' => 'BD',
    'lastSeen' => now_ms(), 'typingUntil' => 0, 'seenUpTo' => 0, 'lastSend' => 0,
];
$me['lastSeen'] = now_ms();
$out = ['error' => 'unknown_action'];

switch ($action) {
    case 'find':
        $me['pref'] = substr((string) ($body['pref'] ?? 'world'), 0, 8);
        $me['country'] = strtoupper(substr((string) ($body['country'] ?? 'BD'), 0, 8));
        $r = find_partner($userId, $me);
        $out = $r['status'] === 'matched' ? session_state($userId, $me) : ['status' => 'waiting'];
        break;
    case 'poll':
        save_user($userId, $me);
        $out = session_state($userId, $me);
        break;
    case 'send':
        $state = session_state($userId, $me);
        if ($state['status'] !== 'matched') { $out = $state; break; }
        $text = trim(substr((string) ($body['text'] ?? ''), 0, 1000));
        if ($text === '') { $out = ['error' => 'empty']; break; }
        if (now_ms() - ($me['lastSend'] ?? 0) < 300) { $out = ['error' => 'slow_down']; break; }
        if (preg_match(BLOCK, $text)) { $out = ['error' => 'blocked']; break; }
        $me['lastSend'] = now_ms();
        save_user($userId, $me);
        $msg = [
            'id' => rid(), 'from' => $userId, 'text' => $text,
            'replyTo' => !empty($body['replyTo']) ? substr((string) $body['replyTo'], 0, 200) : null,
            'tag' => !empty($body['tag']) ? substr((string) $body['tag'], 0, 40) : null,
            'ts' => now_ms(), 'reaction' => null, 'reactionBy' => null,
        ];
        $list = msgs_all($me['session']);
        $list[] = $msg;
        msgs_save($me['session'], $list);
        $out = ['ok' => true, 'msg' => $msg];
        break;
    case 'typing':
        $me['typingUntil'] = !empty($body['on']) ? now_ms() + 3000 : 0;
        save_user($userId, $me);
        $out = ['ok' => true];
        break;
    case 'seen':
        $me['seenUpTo'] = max($me['seenUpTo'] ?? 0, (int) ($body['upTo'] ?? 0));
        save_user($userId, $me);
        $out = ['ok' => true];
        break;
    case 'react':
        $state = session_state($userId, $me);
        if ($state['status'] !== 'matched') { $out = $state; break; }
        $allowed = ['heart', 'laugh', 'wow', 'sad', 'angry', 'like'];
        if (!in_array($body['reaction'] ?? '', $allowed, true)) { $out = ['error' => 'bad_reaction']; break; }
        $msgs = msgs_all($me['session']);
        $found = false;
        foreach ($msgs as $i => $m) {
            if ($m['id'] === ($body['msgId'] ?? '')) {
                $msgs[$i]['reaction'] =
                    ($m['reaction'] === $body['reaction'] && ($m['reactionBy'] ?? null) === $userId)
                        ? null : $body['reaction'];
                $msgs[$i]['reactionBy'] = $userId;
                $found = true;
                break;
            }
        }
        if (!$found) { $out = ['error' => 'no_msg']; break; }
        msgs_save($me['session'], $msgs);
        $out = ['ok' => true];
        break;
    case 'next':
    case 'report':
        if (!empty($me['session'])) {
            $old = store_get(s_key($me['session']));
            if ($old && empty($old['ended'])) end_session($old, $action === 'report' ? 'reported' : 'left');
            $me['session'] = null;
            $me['partner'] = null;
        }
        if (!empty($body['pref'])) $me['pref'] = substr((string) $body['pref'], 0, 8);
        if (!empty($body['country'])) $me['country'] = strtoupper(substr((string) $body['country'], 0, 8));
        $r = find_partner($userId, $me);
        $out = $r['status'] === 'matched' ? session_state($userId, $me) : ['status' => 'waiting'];
        break;
    case 'leave':
        if (!empty($me['session'])) {
            $old = store_get(s_key($me['session']));
            if ($old && empty($old['ended'])) end_session($old, 'left');
            $me['session'] = null;
            $me['partner'] = null;
        }
        queue_remove($userId);
        save_user($userId, $me);
        $out = ['ok' => true];
        break;
}

echo json_encode($out);
