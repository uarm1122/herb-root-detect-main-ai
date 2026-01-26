<?php
/**
 * API Endpoint: ดึงข้อมูลพืชสมุนไพร
 * GET /api/endpoints/get_plant.php?label=ต้นตำแยแมว
 * หรือ
 * GET /api/endpoints/get_plant.php?id=ton-tam-ya-yae-maew
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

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
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'ไม่พบข้อมูลพืชสมุนไพร'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
    
    // Debug: log ข้อมูลดิบจากฐานข้อมูล
    error_log("Raw plant data from DB: " . json_encode([
        'id' => $plant['id'],
        'name' => $plant['name'],
        'common_name' => $plant['common_name'],
        'alternative_names_raw' => $plant['alternative_names'],
        'general_characteristics' => $plant['general_characteristics']
    ], JSON_UNESCAPED_UNICODE));
    
    // แปลง JSON strings เป็น arrays
    $alternativeNamesDecoded = json_decode($plant['alternative_names'], true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        error_log("JSON decode error for alternative_names: " . json_last_error_msg());
        $alternativeNamesDecoded = [];
    }
    $plant['alternative_names'] = is_array($alternativeNamesDecoded) ? $alternativeNamesDecoded : [];
    
    $plant['properties'] = json_decode($plant['properties'], true) ?: [];
    $plant['usage'] = json_decode($plant['usage'], true) ?: [];
    $plant['warnings'] = json_decode($plant['warnings'], true) ?: [];
    
    // Debug: log ข้อมูลหลัง decode
    error_log("Decoded plant data: " . json_encode([
        'common_name' => $plant['common_name'],
        'alternative_names' => $plant['alternative_names'],
        'general_characteristics' => $plant['general_characteristics']
    ], JSON_UNESCAPED_UNICODE));
    
    // แปลง field names จาก snake_case เป็น camelCase เพื่อให้ตรงกับ Frontend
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
    
    // Debug: log response ที่จะส่งกลับ
    error_log("Final response: " . json_encode($response, JSON_UNESCAPED_UNICODE));
    
    echo json_encode([
        'success' => true,
        'data' => $response
    ], JSON_UNESCAPED_UNICODE);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
