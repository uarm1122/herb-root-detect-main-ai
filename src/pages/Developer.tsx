import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Code, Brain, Database, Sparkles, Github, Mail, Globe } from 'lucide-react';

const Developer = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Code className="h-10 w-10 text-primary mr-3" />
            <h1 className="text-4xl font-bold text-foreground">ผู้พัฒนา</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            ข้อมูลเกี่ยวกับทีมพัฒนาและเทคโนโลยีที่ใช้ในระบบวิเคราะห์สมุนไพรไทยด้วย AI
          </p>
        </div>

        {/* Team Section */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-center mb-8 text-primary">ทีมพัฒนา</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="text-center shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader>
                <div className="w-20 h-20 bg-gradient-primary rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Code className="h-10 w-10 text-primary-foreground" />
                </div>
                <CardTitle>ผู้พัฒนา</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  นาย อภิสิทธิ์ ใหม่เงิน
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <Badge variant="secondary">React</Badge>
                  <Badge variant="secondary">TypeScript</Badge>
                  <Badge variant="secondary">Tailwind CSS</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="text-center shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader>
                <div className="w-20 h-20 bg-gradient-primary rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Brain className="h-10 w-10 text-primary-foreground" />
                </div>
                <CardTitle>ผู้พัฒนา AI/ML</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  นายอภิสิทธิ์ ใหม่เงิน เป็นผู้พัฒนาและฝึกโมเดล Machine Learning สำหรับการจำแนกพืช
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <Badge variant="secondary">TensorFlow</Badge>
                  <Badge variant="secondary">Python</Badge>
                  <Badge variant="secondary">Computer Vision</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="text-center shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader>
                <div className="w-20 h-20 bg-gradient-primary rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Database className="h-10 w-10 text-primary-foreground" />
                </div>
                <CardTitle>ผู้พัฒนาข้อมูลสมุนไพร</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  นายอภิสิทธิ์ ใหมเงิน เป็นคนรวบรวมและตรวจสอบข้อมูลสรรพคุณพืชสมุนไพรไทย
                </p>
                
              </CardContent>
            </Card>
          </div>
        </section>
        {/* Contact */}
        <section>
          <h2 className="text-3xl font-bold text-center mb-8 text-primary">ติดต่อเรา</h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="text-center shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader>
                <Mail className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle>อีเมล</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">herbal.ai@example.com</p>
              </CardContent>
            </Card>

            <Card className="text-center shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader>
                <Github className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle>GitHub</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">github.com/herbal-ai-thai</p>
              </CardContent>
            </Card>

            <Card className="text-center shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader>
                <Globe className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle>เว็บไซต์</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">herbal-ai-thai.com</p>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Developer;