# Edge Impulse API Setup Guide

โปรเจกต์นี้ใช้ Edge Impulse REST API แทนการโหลดโมเดลจากไฟล์ เพื่อให้ได้ผลลัพธ์ที่ตรงกับ Edge Impulse Live Classification

## การตั้งค่า

### 1. สร้างไฟล์ `.env` ในโฟลเดอร์ root ของโปรเจกต์

สร้างไฟล์ `.env` และเพิ่มค่าต่อไปนี้:

```env
VITE_EDGE_IMPULSE_API_KEY=your_api_key_here
VITE_EDGE_IMPULSE_PROJECT_ID=your_project_id_here
```

### 2. รับ API Key จาก Edge Impulse

1. ไปที่ [Edge Impulse Studio](https://studio.edgeimpulse.com/)
2. คลิกที่ **Account** (มุมขวาบน) → **API Keys**
3. คลิก **Create new API key**
4. ตั้งชื่อ API key (เช่น "Web App")
5. คัดลอก API key ที่สร้างขึ้นมา
6. วางในไฟล์ `.env` ที่ `VITE_EDGE_IMPULSE_API_KEY`

### 3. รับ Project ID

1. ไปที่โปรเจกต์ Edge Impulse ของคุณ
2. ดู URL ในเบราว์เซอร์ จะมีรูปแบบ: `https://studio.edgeimpulse.com/studio/<project-id>`
3. คัดลอก `<project-id>` จาก URL
4. วางในไฟล์ `.env` ที่ `VITE_EDGE_IMPULSE_PROJECT_ID`

### 4. รีสตาร์ท Dev Server

หลังจากตั้งค่า `.env` แล้ว ให้รีสตาร์ท dev server:

```bash
# หยุด dev server (Ctrl+C)
# แล้วรันใหม่
npm run dev
```

## ตัวอย่างไฟล์ `.env`

```env
VITE_EDGE_IMPULSE_API_KEY=ei_1234567890abcdef
VITE_EDGE_IMPULSE_PROJECT_ID=12345
```

## หมายเหตุ

- **อย่า commit ไฟล์ `.env`** ลงใน Git (ไฟล์นี้ถูก ignore อยู่แล้ว)
- API Key เป็นข้อมูลลับ อย่าแชร์กับผู้อื่น
- ถ้า API endpoint ไม่ทำงาน อาจต้องตรวจสอบ Edge Impulse documentation สำหรับ endpoint ที่ถูกต้อง

## Troubleshooting

### Error: "Edge Impulse API configuration missing"

ตรวจสอบว่า:
- ไฟล์ `.env` อยู่ในโฟลเดอร์ root ของโปรเจกต์
- ชื่อตัวแปรถูกต้อง: `VITE_EDGE_IMPULSE_API_KEY` และ `VITE_EDGE_IMPULSE_PROJECT_ID`
- รีสตาร์ท dev server หลังจากสร้าง/แก้ไข `.env`

### Error: "Edge Impulse API error: 401"

- ตรวจสอบว่า API Key ถูกต้อง
- ตรวจสอบว่า API Key ยังไม่หมดอายุ
- ลองสร้าง API Key ใหม่

### Error: "Edge Impulse API error: 404"

- ตรวจสอบว่า Project ID ถูกต้อง
- ตรวจสอบว่าโปรเจกต์ยังมีอยู่และคุณมีสิทธิ์เข้าถึง

