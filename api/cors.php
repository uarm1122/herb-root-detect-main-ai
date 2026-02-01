<?php
/**
 * ตอบ preflight OPTIONS ด้วย CORS headers เท่านั้น
 * ใช้เมื่อ .htaccess ส่ง OPTIONS มาที่ไฟล์นี้ (โฮสต์ที่ mod_headers ไม่ทำงาน)
 */
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept');
header('Access-Control-Max-Age: 86400');
http_response_code(200);
header('Content-Length: 0');
exit(0);
