<?php
// submit_order.php - handles order submissions and stores them in a MySQL database.
// Ensure you have created a database and updated db.php with correct credentials.

require_once __DIR__ . '/db.php';

// allow simple AJAX requests
header('Content-Type: text/plain; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo 'Only POST requests are allowed.';
    exit;
}

$name = trim($_POST['name'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$cakeType = trim($_POST['cakeType'] ?? '');
$message = trim($_POST['message'] ?? '');

if (!$name || !$phone || !$cakeType || !$message) {
    http_response_code(400);
    echo 'Please fill out all fields.';
    exit;
}

try {
    $pdo = getDbConnection();

    // Ensure table exists
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(150) NOT NULL,
            phone VARCHAR(50) NOT NULL,
            cake_type VARCHAR(150) NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
    );

    $stmt = $pdo->prepare('INSERT INTO orders (name, phone, cake_type, message) VALUES (:name, :phone, :cakeType, :message)');
    $stmt->execute([
        ':name' => $name,
        ':phone' => $phone,
        ':cakeType' => $cakeType,
        ':message' => $message,
    ]);

    echo 'Your order has been received. Thank you!';
} catch (Exception $e) {
    http_response_code(500);
    echo 'Unable to save your order: ' . htmlspecialchars($e->getMessage());
    exit;
}
