# PHP API สำหรับระบบวิเคราะห์พืชสมุนไพร

## โครงสร้างไฟล์

```
api/
├── config/
│   └── database.php          # ตั้งค่าการเชื่อมต่อฐานข้อมูล
├── endpoints/
│   ├── get_plant.php         # ดึงข้อมูลพืชสมุนไพรตาม label หรือ ID
│   └── get_all_plants.php    # ดึงข้อมูลพืชสมุนไพรทั้งหมด
├── .htaccess                 # Apache configuration
└── README.md                 # เอกสารนี้
```

## การติดตั้ง

### 1. ตั้งค่าฐานข้อมูล

แก้ไขไฟล์ `api/config/database.php`:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', 'your_password');
define('DB_NAME', 'herbal_plants');
```

### 2. Import ฐานข้อมูล

Import ไฟล์ `database/herbal_plants.sql` ผ่าน phpMyAdmin

### 3. ตั้งค่า Web Server

#### สำหรับ Apache:
- ไฟล์ `.htaccess` จะทำงานอัตโนมัติ
- ตรวจสอบว่า mod_rewrite และ mod_headers เปิดใช้งาน

#### สำหรับ Nginx:
เพิ่ม configuration นี้ใน nginx.conf:

```nginx
location /api/ {
    try_files $uri $uri/ =404;
    
    # CORS headers
    add_header Access-Control-Allow-Origin *;
    add_header Access-Control-Allow-Methods "GET, POST, OPTIONS";
    add_header Access-Control-Allow-Headers "Content-Type, Authorization";
    
    # Handle OPTIONS preflight
    if ($request_method = OPTIONS) {
        return 204;
    }
}
```

## API Endpoints

### 1. GET `/api/endpoints/get_plant.php`

ดึงข้อมูลพืชสมุนไพรตาม label หรือ ID

**Parameters:**
- `label` (string, optional): Label จาก Edge Impulse (เช่น "ต้นตำแยแมว")
- `id` (string, optional): Plant ID (เช่น "ton-tam-ya-yae-maew")

**Example:**
```
GET /api/endpoints/get_plant.php?label=ต้นตำแยแมว
GET /api/endpoints/get_plant.php?id=ton-tam-ya-yae-maew
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "id": "ton-tam-ya-yae-maew",
    "name": "ต้นตำแยแมว",
    "commonName": "Cat Nettle Tree",
    "alternativeNames": ["ต้นตำยาแยแมว", "ต้นตำแยแมว", "ต้นตำแยแดง", "ต้นตำแยขาว"],
    "scientificName": "Acalypha indica",
    "image": "/images/ton-tam-ya-yae-maew.jpg",
    "generalCharacteristics": "เป็นพืชล้มลุกอายุสั้น...",
    "properties": ["ใช้ขับลม", "ลดปวดท้อง", ...],
    "usage": ["ใช้รากสดหรือแห้งต้มน้ำดื่ม...", ...],
    "warnings": ["ไม่ควรใช้ในหญิงตั้งครรภ์", ...]
  }
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "ไม่พบข้อมูลพืชสมุนไพร"
}
```

### 2. GET `/api/endpoints/get_all_plants.php`

ดึงข้อมูลพืชสมุนไพรทั้งหมด

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "ton-tam-ya-yae-maew",
      "name": "ต้นตำแยแมว",
      ...
    },
    ...
  ],
  "count": 16
}
```

## Flow การทำงาน

1. **Frontend** ส่งรูปภาพไปที่ **Edge Impulse API**
2. **Edge Impulse** ส่งผลลัพธ์กลับมา (label เช่น "ต้นตำแยแมว")
3. **Frontend** เรียก PHP API: `GET /api/endpoints/get_plant.php?label=ต้นตำแยแมว`
4. **PHP API** ค้นหา `plant_id` จากตาราง `label_mapping`
5. **PHP API** ดึงข้อมูลจากตาราง `herbal_plants`
6. **PHP API** ส่งข้อมูลกลับไปที่ **Frontend**
7. **Frontend** แสดงผลลัพธ์

## Troubleshooting

### ปัญหา: CORS Error
- ตรวจสอบว่า `.htaccess` ถูกต้อง
- ตรวจสอบว่า web server รองรับ CORS headers

### ปัญหา: Database Connection Error
- ตรวจสอบ username, password ใน `database.php`
- ตรวจสอบว่า MySQL service ทำงานอยู่
- ตรวจสอบว่า database `herbal_plants` ถูกสร้างแล้ว

### ปัญหา: 404 Not Found
- ตรวจสอบว่าไฟล์ PHP อยู่ในตำแหน่งที่ถูกต้อง
- ตรวจสอบ URL path ใน frontend
