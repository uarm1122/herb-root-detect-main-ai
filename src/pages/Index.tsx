import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, Sparkles, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Navbar } from '@/components/Navbar';
import { ImageUpload } from '@/components/ImageUpload';
import { useTeachableMachine, getPlantData } from '@/hooks/useTeachableMachine';
import { useToast } from '@/hooks/use-toast';
import heroImage from '@/assets/hero-herbs.jpg';

const Index = () => {
  const navigate = useNavigate();
  const { classifyImage, isLoading } = useTeachableMachine();
  const { toast } = useToast();

  const handleAnalyze = async (file: File, preview: string) => {
    try {
      // Classify the image
      const classification = await classifyImage(file);
      const plantData = getPlantData(classification.label);
      
      if (plantData) {
        const result = {
          ...plantData,
          confidence: classification.confidence
        };
        
        // Navigate to results page with data
        navigate('/results', { 
          state: { 
            result, 
            image: preview 
          } 
        });
        
        toast({
          title: "วิเคราะห์สำเร็จ!",
          description: `พบ${plantData.name} ด้วยความแม่นยำ ${(classification.confidence * 100).toFixed(1)}%`
        });
      } else {
        toast({
          title: "ไม่พบข้อมูล",
          description: "ไม่สามารถระบุชนิดพืชสมุนไพรได้ กรุณาลองใหม่อีกครั้ง",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถประมวลผลรูปภาพได้ กรุณาลองใหม่อีกครั้ง",
        variant: "destructive"
      });
    }
  };


  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative py-20 px-4 bg-gradient-hero overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img 
            src={heroImage} 
            alt="Herbal roots background" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative max-w-4xl mx-auto text-center text-primary-foreground">
          <div className="flex items-center justify-center mb-6">
            <Leaf className="h-12 w-12 mr-4" />
            <h1 className="text-4xl md:text-6xl font-bold">
              ระบบจำแนกพืชสมุนไพรชนิดราก/เหง้าด้วยเทคนิคการประมวลผลภาพ
            </h1>
          </div>
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            ใช้ AI ในการจำแนกพืชสมุนไพรไทย โดยเฉพาะส่วนราก/เหง้า
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm md:text-base">
            <div className="flex items-center bg-white/20 px-4 py-2 rounded-full">
              
            </div>
            <div className="flex items-center bg-white/20 px-4 py-2 rounded-full">
              
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        <div className="space-y-8">
          {/* Upload Section */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              เริ่มต้นการวิเคราะห์
            </h2>
            <p className="text-muted-foreground text-lg">
              อัพโหลดรูปภาพราก หรือ เหง้าของพืชสมุนไพรที่ต้องการวิเคราะห์
            </p>
          </div>
          
          <ImageUpload 
            onAnalyze={handleAnalyze} 
            isLoading={isLoading}
          />

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <Card className="shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader className="text-center">
                <Sparkles className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle>AI ที่แม่นยำ</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  ใช้เทคโนโลยี Machine Learning ในการจำแนกพืชสมุนไพรด้วยความแม่นยำสูง
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader className="text-center">
                <BookOpen className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle>ข้อมูลครบถ้วน</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  รวบรวมข้อมูลสรรพคุณ วิธีใช้ และข้อควรระวังของพืชสมุนไพรไทย
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-soft hover:shadow-glow transition-all duration-300">
              <CardHeader className="text-center">
                <Leaf className="h-8 w-8 text-primary mx-auto mb-2" />
                <CardTitle>เฉพาะทางราก</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  เน้นการวิเคราะห์ส่วนราก/เหง้า ซึ่งมักเป็นส่วนที่ใช้เป็นยาสมุนไพร
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
