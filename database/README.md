# ฐานข้อมูลพืชสมุนไพรไทย

## การติดตั้ง

### 1. สร้างฐานข้อมูล

1. เปิด phpMyAdmin
2. Import ไฟล์ `herbal_plants.sql` หรือรันคำสั่ง SQL ในไฟล์

### 2. ตั้งค่าการเชื่อมต่อ

แก้ไขไฟล์ `api/config/database.php`:

```php
define('DB_HOST', 'localhost');  // เปลี่ยนตาม server ของคุณ
define('DB_USER', 'root');        // เปลี่ยนเป็น username ของ MySQL
define('DB_PASS', '');            // เปลี่ยนเป็น password ของ MySQL
define('DB_NAME', 'herbal_plants');
```

### 3. ตั้งค่า API URL ใน Frontend

สร้างไฟล์ `.env` หรือแก้ไข `.env` ที่มีอยู่:

```env
VITE_API_BASE_URL=http://localhost/api/endpoints
```

หรือถ้าใช้ relative path:

```env
VITE_API_BASE_URL=/api/endpoints
```

## โครงสร้างฐานข้อมูล

### ตาราง `herbal_plants`
เก็บข้อมูลพืชสมุนไพรทั้งหมด

### ตาราง `label_mapping`
Mapping ระหว่าง label จาก Edge Impulse กับ plant ID

## API Endpoints

### GET `/api/endpoints/get_plant.php?label=ต้นตำแยแมว`
ดึงข้อมูลพืชสมุนไพรตาม label จาก Edge Impulse

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "ton-tam-ya-yae-maew",
    "name": "ต้นตำแยแมว",
    "commonName": "Cat Nettle Tree",
    ...
  }
}
```

### GET `/api/endpoints/get_plant.php?id=ton-tam-ya-yae-maew`
ดึงข้อมูลพืชสมุนไพรตาม ID

### GET `/api/endpoints/get_all_plants.php`
ดึงข้อมูลพืชสมุนไพรทั้งหมด

## Flow การทำงาน

1. ผู้ใช้อัปโหลดรูปภาพ
2. Frontend ส่งรูปไปที่ Edge Impulse API
3. Edge Impulse ส่งผลลัพธ์กลับมา (label เช่น "ต้นตำแยแมว")
4. Frontend เรียก PHP API ด้วย label
5. PHP API ค้นหา plant_id จาก `label_mapping` table
6. PHP API ดึงข้อมูลจาก `herbal_plants` table
7. ส่งข้อมูลกลับไปที่ Frontend
8. Frontend แสดงผลลัพธ์
