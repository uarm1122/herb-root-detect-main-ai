<?php
/**
 * Database Configuration
 * ตั้งค่าการเชื่อมต่อฐานข้อมูล MySQL
 */

// ตั้งค่าการเชื่อมต่อฐานข้อมูล
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'herbal_plants');
define('DB_CHARSET', 'utf8mb4');

/**
 * สร้างการเชื่อมต่อฐานข้อมูล
 * @return mysqli|null
 */
function getDatabaseConnection() {
    static $connection = null;
    
    if ($connection === null) {
        $connection = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
        
        if ($connection->connect_error) {
            error_log("Database connection failed: " . $connection->connect_error);
            return null;
        }
        
        $connection->set_charset(DB_CHARSET);
    }
    
    return $connection;
}

/**
 * ปิดการเชื่อมต่อฐานข้อมูล
 */
function closeDatabaseConnection() {
    $connection = getDatabaseConnection();
    if ($connection) {
        $connection->close();
    }
}
