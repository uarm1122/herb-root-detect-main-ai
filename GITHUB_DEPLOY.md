# คู่มือการ Push โปรเจกต์ไปที่ GitHub

## 📋 ขั้นตอนการ Push ไปที่ GitHub

### ขั้นตอนที่ 1: สร้าง GitHub Repository

1. ไปที่ [github.com](https://github.com)
2. Login ด้วย GitHub account
3. คลิก **"+"** (มุมบนขวา) → **"New repository"**
4. ตั้งค่า:
   - **Repository name:** `herb-root-detect` (หรือชื่อที่ต้องการ)
   - **Description:** `ระบบจำแนกพืชสมุนไพรไทยด้วย AI`
   - **Visibility:** เลือก **Public** หรือ **Private**
   - **อย่า** ติ๊ก "Initialize this repository with a README" (เพราะเรามี code อยู่แล้ว)
5. คลิก **"Create repository"**

---

### ขั้นตอนที่ 2: Initialize Git Repository (ถ้ายังไม่มี)

เปิด Command Prompt หรือ PowerShell ในโฟลเดอร์โปรเจกต์:

```bash
# ไปที่โฟลเดอร์โปรเจกต์
cd "c:\Users\Admin\project\New folder (4) GOOD\herb-root-detect-main"

# Initialize git repository
git init

# ตรวจสอบสถานะ
git status
```

---

### ขั้นตอนที่ 3: เพิ่มไฟล์ทั้งหมด

```bash
# เพิ่มไฟล์ทั้งหมด
git add .

# ตรวจสอบว่าไฟล์ถูกเพิ่มแล้ว
git status
```

---

### ขั้นตอนที่ 4: Commit ครั้งแรก

```bash
# Commit ครั้งแรก
git commit -m "Initial commit: ระบบจำแนกพืชสมุนไพรไทยด้วย AI"
```

---

### ขั้นตอนที่ 5: เชื่อมต่อกับ GitHub Repository

```bash
# เพิ่ม remote repository (แทน YOUR_USERNAME และ REPO_NAME ด้วยค่าจริง)
git remote add origin https://github.com/YOUR_USERNAME/herb-root-detect.git

# ตรวจสอบว่า remote ถูกเพิ่มแล้ว
git remote -v
```

**ตัวอย่าง:**
```bash
git remote add origin https://github.com/yourusername/herb-root-detect.git
```

---

### ขั้นตอนที่ 6: Push ไปที่ GitHub

```bash
# Push ไปที่ GitHub (ครั้งแรก)
git push -u origin main
```

**หมายเหตุ:** ถ้า branch ชื่อ `master` แทน `main`:
```bash
git push -u origin master
```

---

## 🔧 ถ้าเกิด Error

### Error: "fatal: not a git repository"

**แก้ไข:**
```bash
git init
```

### Error: "fatal: remote origin already exists"

**แก้ไข:**
```bash
# ลบ remote เดิม
git remote remove origin

# เพิ่ม remote ใหม่
git remote add origin https://github.com/YOUR_USERNAME/herb-root-detect.git
```

### Error: "error: failed to push some refs"

**แก้ไข:**
```bash
# Pull ก่อน (ถ้ามี README ใน GitHub)
git pull origin main --allow-unrelated-histories

# หรือ force push (ระวัง! จะทับข้อมูลใน GitHub)
git push -u origin main --force
```

### Error: Authentication failed

**แก้ไข:**
1. ใช้ **Personal Access Token** แทน password:
   - ไปที่ GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
   - คลิก "Generate new token"
   - เลือก scopes: `repo`
   - Copy token
   - ใช้ token แทน password เมื่อ push

2. หรือใช้ **GitHub Desktop** หรือ **Git Credential Manager**

---

## 📝 ไฟล์ที่ถูก Ignore (ไม่ถูก push)

ไฟล์ต่อไปนี้จะ**ไม่ถูก push** ไปที่ GitHub (ตาม `.gitignore`):

- `node_modules/` - Dependencies
- `dist/` - Build files
- `.env` - Environment variables (สำคัญ! ไม่ควร push)
- `*.log` - Log files
- `.vscode/` - VS Code settings

---

## ✅ Checklist

- [ ] สร้าง GitHub repository
- [ ] Initialize git repository (`git init`)
- [ ] เพิ่มไฟล์ทั้งหมด (`git add .`)
- [ ] Commit (`git commit -m "..."`)
- [ ] เพิ่ม remote (`git remote add origin ...`)
- [ ] Push ไปที่ GitHub (`git push -u origin main`)
- [ ] ตรวจสอบว่าไฟล์ถูก push แล้ว

---

## 🚀 หลังจาก Push สำเร็จ

1. ไปที่ GitHub repository ของคุณ
2. ตรวจสอบว่าไฟล์ทั้งหมดถูก push แล้ว
3. **สำคัญ:** อย่าลืมสร้างไฟล์ `.env.example` เพื่อให้คนอื่นรู้ว่าต้องตั้งค่าอะไร

---

## 📚 คำสั่ง Git ที่ใช้บ่อย

```bash
# ดูสถานะ
git status

# เพิ่มไฟล์
git add .

# Commit
git commit -m "ข้อความอธิบาย"

# Push
git push

# Pull (ดึง code จาก GitHub)
git pull

# ดู history
git log

# ดู remote
git remote -v
```

---

## 🔐 Security: อย่าลืม!

**สำคัญมาก:** อย่า push ไฟล์ต่อไปนี้ไปที่ GitHub:

- `.env` - มี API keys และ secrets
- `api/config/database.php` - มี database credentials (ถ้ามี password)

**วิธีแก้ไข:**
1. ตรวจสอบว่า `.gitignore` มี `.env` แล้ว
2. สร้าง `.env.example` แทน (ไม่มีค่า sensitive)

---

## 💡 Tips

1. **Commit บ่อยๆ:** Commit เมื่อทำ feature เสร็จ
2. **Commit message ที่ดี:** เขียนอธิบายให้ชัดเจน
3. **Branch:** ใช้ branch สำหรับ feature ใหม่
4. **.gitignore:** ตรวจสอบว่า ignore ไฟล์ที่ถูกต้องแล้ว

---

## 🔗 ลิงก์ที่เกี่ยวข้อง

- [GitHub Documentation](https://docs.github.com)
- [Git Documentation](https://git-scm.com/doc)
- [GitHub Desktop](https://desktop.github.com) - GUI สำหรับ Git
