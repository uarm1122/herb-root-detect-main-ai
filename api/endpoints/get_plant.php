<?php
// ปิด error display เพื่อไม่ให้มี HTML output
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
error_reporting(E_ALL);

// ตั้งค่า CORS headers ทันที
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Max-Age: 86400');
header('Content-Type: application/json; charset=utf-8');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    header('Content-Length: 0');
    exit(0);
}

// Error handler เพื่อให้แน่ใจว่าส่ง JSON เสมอ
function jsonError($message, $code = 500) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'error' => $message
    ], JSON_UNESCAPED_UNICODE);
    exit(0);
}

// Set error handler
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    jsonError("PHP Error: $errstr", 500);
});

set_exception_handler(function($exception) {
    jsonError("Exception: " . $exception->getMessage(), 500);
});

require_once __DIR__ . '/../config/database.php';
try {
    $db = getDatabaseConnection();
    
    if (!$db) {
        throw new Exception('ไม่สามารถเชื่อมต่อฐานข้อมูลได้');
    }
    
    $label = isset($_GET['label']) ? trim($_GET['label']) : '';
    $id = isset($_GET['id']) ? trim($_GET['id']) : '';
    
    if (empty($label) && empty($id)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'กรุณาระบุ label หรือ id'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
    
    $plant = null;
    
    // ถ้ามี label ให้หา plant_id จาก label_mapping ก่อน
    if (!empty($label)) {
        $stmt = $db->prepare("
            SELECT p.* 
            FROM herbal_plants p
            INNER JOIN label_mapping lm ON p.id = lm.plant_id
            WHERE lm.label = ?
            LIMIT 1
        ");
        
        if ($stmt) {
            $stmt->bind_param('s', $label);
            $stmt->execute();
            $result = $stmt->get_result();
            $plant = $result->fetch_assoc();
            $stmt->close();
        }
        
        // ถ้าไม่เจอจาก label_mapping ให้ลองหาโดยตรงจาก name
        if (!$plant) {
            $stmt = $db->prepare("
                SELECT * FROM herbal_plants 
                WHERE name = ? 
                LIMIT 1
            ");
            
            if ($stmt) {
                $stmt->bind_param('s', $label);
                $stmt->execute();
                $result = $stmt->get_result();
                $plant = $result->fetch_assoc();
                $stmt->close();
            }
        }
    }
    
    // ถ้ามี id หรือยังไม่เจอจาก label
    if (!$plant && !empty($id)) {
        $stmt = $db->prepare("
            SELECT * FROM herbal_plants 
            WHERE id = ? 
            LIMIT 1
        ");
        
        if ($stmt) {
            $stmt->bind_param('s', $id);
            $stmt->execute();
            $result = $stmt->get_result();
            $plant = $result->fetch_assoc();
            $stmt->close();
        }
    }
    
    if (!$plant) {
        // ดึงรายการ label ที่ใช้ได้เพื่อแสดงในข้อความช่วยเหลือ
        $validLabels = [];
        $labelsRes = $db->query("SELECT label FROM label_mapping ORDER BY label");
        if ($labelsRes) {
            while ($row = $labelsRes->fetch_assoc()) {
                $validLabels[] = $row['label'];
            }
        }
        $searchTerm = $label ?: $id;
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'ไม่พบข้อมูลพืชสมุนไพร',
            'message' => "ไม่พบสำหรับ label หรือ id: \"{$searchTerm}\". ต้องตรงกับชื่อในระบบ",
            'validLabels' => $validLabels
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
    
    // แปลง JSON strings เป็น arrays
    $alternativeNamesDecoded = json_decode($plant['alternative_names'], true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        $alternativeNamesDecoded = [];
    }
    $plant['alternative_names'] = is_array($alternativeNamesDecoded) ? $alternativeNamesDecoded : [];
    
    $plant['properties'] = json_decode($plant['properties'], true) ?: [];
    $plant['usage'] = json_decode($plant['usage'], true) ?: [];
    $plant['warnings'] = json_decode($plant['warnings'], true) ?: [];
    
    // แปลง field names จาก snake_case เป็น camelCase
    $response = [
        'id' => $plant['id'] ?? '',
        'name' => $plant['name'] ?? '',
        'commonName' => isset($plant['common_name']) && $plant['common_name'] !== null && $plant['common_name'] !== '' ? trim($plant['common_name']) : '',
        'alternativeNames' => is_array($plant['alternative_names']) && count($plant['alternative_names']) > 0 ? $plant['alternative_names'] : [],
        'scientificName' => isset($plant['scientific_name']) && $plant['scientific_name'] !== null && $plant['scientific_name'] !== '' ? trim($plant['scientific_name']) : '',
        'image' => isset($plant['image']) && $plant['image'] !== null ? $plant['image'] : '',
        'generalCharacteristics' => isset($plant['general_characteristics']) && $plant['general_characteristics'] !== null && $plant['general_characteristics'] !== '' ? trim($plant['general_characteristics']) : '',
        'properties' => is_array($plant['properties']) && count($plant['properties']) > 0 ? $plant['properties'] : [],
        'usage' => is_array($plant['usage']) && count($plant['usage']) > 0 ? $plant['usage'] : [],
        'warnings' => is_array($plant['warnings']) && count($plant['warnings']) > 0 ? $plant['warnings'] : []
    ];
    
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => true,
        'data' => $response
    ], JSON_UNESCAPED_UNICODE);
    
} catch (Exception $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
