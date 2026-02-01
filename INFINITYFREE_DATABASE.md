# เชื่อมต่อ Database กับ InfinityFree

## ขั้นตอนที่ 1: สร้าง Database บน InfinityFree

1. เข้า **Client Area**: https://dash.infinityfree.com  
2. เลือก **Accounts** แล้วกด **Manage** ที่แอคเคาต์โฮสติ้ง  
3. กด **Control Panel**  
4. ไปที่ **MySQL Databases**  
5. ใต้ **New Database** ใส่ชื่อ (เฉพาะตัวอักษรและตัวเลข) แล้วกด **Create Database**  
6. ถ้าต้องการ user แยก: สร้าง user ในส่วน **Add New User** แล้ว **Add User To Database** เลือก database + user แล้วกด Add แล้วติ๊ก **ALL PRIVILEGES** แล้ว Save  

---

## ขั้นตอนที่ 2: ดึงค่าสำหรับเชื่อมต่อ

### จาก Control Panel → MySQL Databases

- **MySQL Host Name** → ใช้เป็น `DB_HOST` (เช่น `sql123.infinityfree.com` หรือค่าที่โชว์ในหน้า)
- **MySQL DB Name** → ใช้เป็น `DB_NAME`
- **MySQL User Name** → ใช้เป็น `DB_USER`

⚠️ **ห้ามใช้ `localhost` หรือ `root`** — ต้องใช้ host / user ที่โชว์ใน Control Panel เท่านั้น

### รหัสผ่าน (Password)

- **ไม่ใช่** รหัสเข้า Client Area  
- **ไม่ใช่** รหัสเข้า Control Panel (cPanel)  
- ต้องใช้ **Account Password** ของแอคเคาต์โฮสติ้ง  

วิธีดู Account Password:

1. เข้า **Client Area** → เลือกแอคเคาต์  
2. เลื่อนไปที่ **Account Password**  
3. กด **Show** แล้ว copy ไปใส่ใน `DB_PASS`  

หรือถ้าสร้าง user แยกใน MySQL Databases คุณจะตั้ง password ของ user นั้นได้ — ให้ใช้ password นั้นเป็น `DB_PASS`  

---

## ขั้นตอนที่ 3: ตั้งค่าในโปรเจกต์

แก้ไฟล์ **`api/config/database.php`**:

```php
define('DB_HOST', 'sqlXXX.infinityfree.com');  // ใช้ MySQL Host Name จาก Control Panel
define('DB_USER', 'if0_xxxxxx');               // MySQL User Name
define('DB_PASS', 'รหัสผ่านที่ถูกต้อง');        // Account Password หรือ password ของ user
define('DB_NAME', 'if0_xxxxxx_ชื่อdb');        // MySQL DB Name
```

---

## ขั้นตอนที่ 4: อัปโหลดไฟล์และ Database

### ไฟล์ที่ต้องอัปโหลดไปที่ htdocs

อัปโหลดไปที่โฟลเดอร์ **htdocs** ให้โครงสร้างเหมือนในโปรเจกต์:

| โฟลเดอร์/ไฟล์ | คำอธิบาย |
|----------------|----------|
| **api/** | โฟลเดอร์หลักของ API |
| **api/.htaccess** | ตั้งค่า CORS และ Apache (ต้องมี) |
| **api/cors.php** | ตอบ preflight OPTIONS ด้วย CORS (ต้องมี ถ้า CORS ยังไม่ผ่าน) |
| **api/config/database.php** | ตั้งค่าเชื่อมต่อ DB (แก้ host/user/pass ตามขั้นตอนที่ 3) |
| **api/endpoints/.htaccess** | ให้ OPTIONS ไปที่ cors.php (แก้ CORS) |
| **api/endpoints/get_plant.php** | API ดึงข้อมูลพืชตาม id |
| **api/endpoints/get_all_plants.php** | API ดึงรายการพืชทั้งหมด |

**โครงสร้างบน htdocs ที่ถูกต้อง:**

```
htdocs/
└── api/
    ├── .htaccess
    ├── cors.php
    ├── config/
    │   └── database.php
    └── endpoints/
        ├── .htaccess
        ├── get_plant.php
        └── get_all_plants.php
```

**สรุป: ไฟล์ PHP ที่ต้องอัปโหลดมี 4 ไฟล์ + 1 ไฟล์ config**

1. `api/config/database.php`  
2. `api/cors.php`  
3. `api/endpoints/get_plant.php`  
4. `api/endpoints/get_all_plants.php`  
5. `api/.htaccess` (ไม่ใช่ .php แต่จำเป็นสำหรับ API)

**วิธีอัปโหลด:** ใช้ **File Manager** ใน Control Panel หรือ **FTP** (เช่น FileZilla) — สร้างโฟลเดอร์ `api`, `api/config`, `api/endpoints` แล้วอัปโหลดไฟล์ไปตามตารางด้านบน  

จากนั้น **Import ข้อมูล**: เข้า phpMyAdmin จากลิงก์ใน Control Panel → เลือก database → Import ไฟล์ `.sql` ของคุณ  

---

## หมายเหตุสำคัญ

- Database ใช้ได้เฉพาะกับ **สคริปต์ที่รันบนเซิร์ฟเวอร์ InfinityFree** (ไฟล์ใน htdocs)  
- **เชื่อมต่อจากเครื่องบ้านหรือเครื่องอื่นโดยตรงไม่ได้** — ต้องเรียกผ่าน API/เว็บที่โฮสต์บน InfinityFree  
- ถ้าเชื่อมต่อไม่ติด: ตรวจ **MySQL Host Name**, **User**, **DB Name** และ **Password** ว่าตรงกับใน Control Panel และใช้ Account Password (หรือ password ของ MySQL user) ที่ถูกต้อง  
