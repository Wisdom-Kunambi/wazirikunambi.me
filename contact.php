<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$raw = file_get_contents('php://input');
$input = json_decode($raw, true);
if (!is_array($input)) {
    $input = $_POST;
}

$name = trim($input['name'] ?? '');
$email = trim($input['email'] ?? '');
$message = trim($input['message'] ?? '');
$honeypot = trim($input['company'] ?? '');

// Honeypot field filled in => likely a bot, pretend success
if ($honeypot !== '') {
    echo json_encode(['success' => true]);
    exit;
}

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Please provide a valid name, email, and message.']);
    exit;
}

$to = 'kunambiwaziri1@gmail.com';

// Strip header-injection characters from values used in mail headers
$cleanName = str_replace(["\r", "\n"], '', $name);
$cleanEmail = str_replace(["\r", "\n"], '', $email);

$host = preg_replace('/[^a-zA-Z0-9.\-]/', '', $_SERVER['HTTP_HOST'] ?? 'wazirikunambi.me');

$subject = 'Portfolio contact from ' . $cleanName;
$body = "New message from your portfolio contact form:\n\n"
    . "Name: $cleanName\n"
    . "Email: $cleanEmail\n\n"
    . "Message:\n$message\n";

$headers = "From: Portfolio Contact <no-reply@$host>\r\n";
$headers .= "Reply-To: $cleanName <$cleanEmail>\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

$sent = mail($to, $subject, $body, $headers);

if ($sent) {
    echo json_encode(['success' => true]);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => "Could not send message right now. Please email me directly at $to."]);
}
