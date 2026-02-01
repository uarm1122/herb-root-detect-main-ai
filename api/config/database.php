<?php
/**
 * Database Configuration
 * ตั้งค่าการเชื่อมต่อฐานข้อมูล MySQL
 *
 * InfinityFree: ใช้ค่าจาก Control Panel → MySQL Databases
 * - DB_HOST = MySQL Host Name (เช่น sql123.infinityfree.com) ไม่ใช่ localhost หรือ URL ของ phpMyAdmin
 * - DB_USER = MySQL User Name
 * - DB_PASS = Account Password (จาก Client Area → Account → Account Password) หรือรหัสของ MySQL user
 * - DB_NAME = MySQL DB Name
 * คู่มือเต็ม: ดู INFINITYFREE_DATABASE.md
 */

// ตั้งค่าการเชื่อมต่อฐานข้อมูล (InfinityFree: คopi จาก Control Panel → MySQL Databases)
define('DB_HOST', 'localhost');  // แก้เป็น MySQL Host Name จริง เช่น sqlXXX.infinityfree.com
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
