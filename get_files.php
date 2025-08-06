<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Database configuration
$host = 'localhost';
$dbname = 'ajax_demo';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Get all uploaded files
    $stmt = $pdo->prepare("
        SELECT id, original_name, file_name, file_path, file_size, file_type, description,
               DATE_FORMAT(upload_date, '%Y-%m-%d %H:%i:%s') as upload_date 
        FROM uploaded_files 
        ORDER BY id DESC
    ");
    
    $stmt->execute();
    $files = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Filter out files that don't exist on disk
    $existingFiles = [];
    foreach ($files as $file) {
        if (file_exists($file['file_path'])) {
            $existingFiles[] = $file;
        }
    }
    
    echo json_encode([
        'success' => true,
        'files' => $existingFiles
    ]);
    
} catch(PDOException $e) {
    echo json_encode([
        'success' => false,
        'files' => [],
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
