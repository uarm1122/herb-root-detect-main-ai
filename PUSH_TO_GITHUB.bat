@echo off
echo ========================================
echo Push โปรเจกต์ไปที่ GitHub
echo ========================================
echo.

REM ตรวจสอบว่า git repository มีอยู่
git status >nul 2>&1
if %errorlevel% neq 0 (
    echo [✗] ไม่พบ git repository
    echo.
    echo กำลัง initialize git repository...
    git init
    if %errorlevel% neq 0 (
        echo [✗] ไม่สามารถ initialize git repository ได้
        pause
        exit /b 1
    )
    echo [✓] Initialize git repository สำเร็จ
    echo.
)

REM เพิ่มไฟล์ทั้งหมด
echo [1/4] กำลังเพิ่มไฟล์ทั้งหมด...
git add .
if %errorlevel% neq 0 (
    echo [✗] ไม่สามารถเพิ่มไฟล์ได้
    pause
    exit /b 1
)
echo [✓] เพิ่มไฟล์สำเร็จ
echo.

REM Commit
echo [2/4] กำลัง commit...
git commit -m "Update: เพิ่ม API, database, และปรับปรุงระบบ"
if %errorlevel% neq 0 (
    echo [⚠] ไม่มีไฟล์ใหม่ให้ commit หรือ commit ล้มเหลว
    echo.
)

REM ตรวจสอบ remote
echo [3/4] กำลังตรวจสอบ remote repository...
git remote -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [✗] ไม่พบ remote repository
    echo.
    echo กรุณาเพิ่ม remote repository:
    echo git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
    pause
    exit /b 1
)

REM Push
echo [4/4] กำลัง push ไปที่ GitHub...
echo.
git push origin main
if %errorlevel% neq 0 (
    echo.
    echo [⚠] Push ล้มเหลว ลองใช้คำสั่งนี้:
    echo git push -u origin main
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo [✓] Push สำเร็จ!
echo ========================================
echo.
echo ไปตรวจสอบที่: https://github.com/65143415-prog/Herb-Root-Detect
echo.
pause
