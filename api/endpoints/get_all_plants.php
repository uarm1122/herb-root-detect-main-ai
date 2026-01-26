<?php
/**
 * API Endpoint: ดึงข้อมูลพืชสมุนไพรทั้งหมด
 * GET /api/endpoints/get_all_plants.php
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
    
    $result = $db->query("
        SELECT 
            p.*,
            GROUP_CONCAT(lm.label SEPARATOR ',') as edge_impulse_labels
        FROM herbal_plants p
        LEFT JOIN label_mapping lm ON p.id = lm.plant_id
        GROUP BY p.id
        ORDER BY p.name
    ");
    
    if (!$result) {
        throw new Exception('เกิดข้อผิดพลาดในการดึงข้อมูล: ' . $db->error);
    }
    
    $plants = [];
    while ($row = $result->fetch_assoc()) {
        // แปลง JSON strings เป็น arrays
        $row['alternative_names'] = json_decode($row['alternative_names'], true) ?: [];
        $row['properties'] = json_decode($row['properties'], true) ?: [];
        $row['usage'] = json_decode($row['usage'], true) ?: [];
        $row['warnings'] = json_decode($row['warnings'], true) ?: [];
        
        // แปลง edge_impulse_labels เป็น array
        if (!empty($row['edge_impulse_labels'])) {
            $row['edge_impulse_labels'] = explode(',', $row['edge_impulse_labels']);
        } else {
            $row['edge_impulse_labels'] = [];
        }
        
        // ลบ created_at และ updated_at ออก
        unset($row['created_at'], $row['updated_at']);
        
        $plants[] = $row;
    }
    
    echo json_encode([
        'success' => true,
        'data' => $plants,
        'count' => count($plants)
    ], JSON_UNESCAPED_UNICODE);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
