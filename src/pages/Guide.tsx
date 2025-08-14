import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, Upload, Eye, Search, AlertTriangle, CheckCircle } from 'lucide-react';

const Guide = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Leaf className="h-10 w-10 text-primary mr-3" />
            <h1 className="text-4xl font-bold text-foreground">คู่มือการใช้งาน</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            เรียนรู้วิธีการใช้งานระบบวิเคราะห์สมุนไพรไทยด้วย AI อย่างมีประสิทธิภาพ
          </p>
        </div>

        {/* How to Use */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-center mb-8 text-primary">วิธีการใช้งาน</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="text-center shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader>
                <Upload className="h-12 w-12 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">1. อัพโหลดรูปภาพ</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  เลือกรูปภาพราก/เหง้าสมุนไพรที่ต้องการวิเคราะห์
                </p>
              </CardContent>
            </Card>

            <Card className="text-center shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader>
                <Search className="h-12 w-12 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">2. กดประมวลผล</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  คลิกปุ่ม "ประมวลผลภาพ" เพื่อเริ่มการวิเคราะห์
                </p>
              </CardContent>
            </Card>

            <Card className="text-center shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader>
                <Eye className="h-12 w-12 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">3. ดูผลลัพธ์</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  ตรวจสอบผลการวิเคราะห์และความแม่นยำ
                </p>
              </CardContent>
            </Card>

            <Card className="text-center shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader>
                <Leaf className="h-12 w-12 text-primary mx-auto mb-2" />
                <CardTitle className="text-lg">4. ศึกษาข้อมูล</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  อ่านข้อมูลสรรพคุณและวิธีการใช้งาน
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Tips */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-center mb-8 text-primary">เทคนิคการถ่ายภาพ</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center text-primary">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  ข้อแนะนำ
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <span>ถ่ายภาพในที่มีแสงสว่างเพียงพอ</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <span>วางราก/เหง้าบนพื้นผิวเรียบ สีขาวหรือสีอ่อน</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <span>ถ่ายภาพให้เห็นลักษณะโดยรวมของราก/เหง้า</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <span>ทำความสะอาดดินและสิ่งสกปรกออกก่อนถ่าย</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <span>ถ่ายภาพใกล้ๆ ให้เห็นรายละเอียดชัดเจน</span>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center text-destructive">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  สิ่งที่ควรหลีกเลี่ยง
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-destructive rounded-full mt-2"></div>
                  <span>ภาพมืดหรือแสงไม่เพียงพอ</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-destructive rounded-full mt-2"></div>
                  <span>ภาพเบลอหรือไม่ชัด</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-destructive rounded-full mt-2"></div>
                  <span>มีดินหรือสิ่งสกปรกปะปนอยู่มาก</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-destructive rounded-full mt-2"></div>
                  <span>ถ่ายไกลเกินไป เห็นรายละเอียดไม่ชัด</span>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-destructive rounded-full mt-2"></div>
                  <span>พื้นหลังรกรุงรัง หรือมีสีซับซ้อน</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Supported Plants */}
        
      </div>
    </div>
  );
};

export default Guide;