import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, Sparkles, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Navbar } from '@/components/Navbar';
import { ImageUpload } from '@/components/ImageUpload';
import { useEdgeImpulse } from '@/hooks/useEdgeImpulse';
import { getPlantByLabel } from '@/services/plantApi';
import { useToast } from '@/hooks/use-toast';
import heroImage from '@/assets/hero-herbs.jpg';

// ถ้าความมั่นใจต่ำกว่าเกณฑ์ (รูปไม่ใช่พืชสมุนไพร เช่น รูปสัตว์ อุปกรณ์) ให้บอกว่าไม่มีในฐานข้อมูล
const MIN_CONFIDENCE_THRESHOLD = 0.5;

const Index = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { classifyImage, isLoading, modelLoaded, error, labels } = useEdgeImpulse();

  const handleAnalyze = async (file: File, preview: string) => {
    try {
      console.log('🚀 Starting image analysis...');
      
      // Check if model is loaded
      if (!modelLoaded) {
        toast({
          title: "โมเดลยังไม่พร้อม",
          description: error || "กรุณารอให้โมเดลโหลดเสร็จก่อน หรือตรวจสอบการตั้งค่า API",
          variant: "destructive"
        });
        return;
      }
      
      // Classify the image
      const classification = await classifyImage(file);
      console.log('📊 Classification result:', classification);

      // รูปไม่ตรงกับพืชสมุนไพรในระบบ (ความมั่นใจต่ำ เช่น รูปสัตว์ อุปกรณ์) → บอกว่าไม่มีในฐานข้อมูล
      if (classification.confidence < MIN_CONFIDENCE_THRESHOLD) {
        toast({
          title: "ไม่มีในฐานข้อมูล",
          description: "ไม่มั่นใจว่ารูปนี้เป็นพืชสมุนไพรในระบบ กรุณาอัพโหลดรูปรากหรือเหง้าพืชสมุนไพร",
          variant: "destructive"
        });
        return;
      }
      
      // ดึงข้อมูลพืชสมุนไพรจาก PHP API เท่านั้น
      let plantData;
      try {
        plantData = await getPlantByLabel(classification.label);
        if (plantData) {
          console.log('✅ Plant data found from PHP API:', plantData);
        } else {
          console.warn('⚠️ No plant data found from PHP API for label:', classification.label);
        }
      } catch (apiError) {
        console.error('❌ PHP API error:', apiError);
        const apiErrorMessage = apiError instanceof Error ? apiError.message : 'ไม่ทราบสาเหตุ';
        
        let userMessage = "ไม่สามารถเชื่อมต่อกับ PHP API ได้";
        if (apiErrorMessage.includes('timeout')) {
          userMessage = "PHP API timeout - กรุณาตรวจสอบว่า PHP API ทำงานอยู่";
        } else if (apiErrorMessage.includes('Failed to fetch') || apiErrorMessage.includes('network')) {
          userMessage = "ไม่สามารถเชื่อมต่อกับ PHP API ได้ - กรุณาตรวจสอบว่า PHP server ทำงานอยู่";
        } else {
          userMessage = `PHP API error: ${apiErrorMessage} - กรุณาตรวจสอบการตั้งค่า`;
        }
        
        toast({
          title: "ไม่สามารถเชื่อมต่อฐานข้อมูลได้",
          description: userMessage,
          variant: "destructive"
        });
        return;
      }
      
      if (plantData) {
        // แปลง field names จาก snake_case เป็น camelCase (ถ้า PHP API ส่งมาเป็น snake_case)
        const normalizedData = {
          id: plantData.id || (plantData as any).id || '',
          name: plantData.name || (plantData as any).name || '',
          commonName: plantData.commonName || (plantData as any).common_name || '',
          alternativeNames: plantData.alternativeNames || (plantData as any).alternative_names || [],
          scientificName: plantData.scientificName || (plantData as any).scientific_name || '',
          image: plantData.image || (plantData as any).image || '',
          generalCharacteristics: plantData.generalCharacteristics || (plantData as any).general_characteristics || '',
          properties: plantData.properties || (plantData as any).properties || [],
          usage: plantData.usage || (plantData as any).usage || [],
          warnings: plantData.warnings || (plantData as any).warnings || [],
        };
        
        const result = {
          ...normalizedData,
          confidence: classification.confidence,
        };
        
        console.log('✅ Successfully prepared result:', result);
        console.log('🔍 Normalized data:', normalizedData);
        
        // Navigate to results page with data
        navigate('/results', {
          state: {
            result,
            image: preview,
            predictions: classification.allPredictions,
            predictedLabel: classification.label,
          },
        });
        
        toast({
          title: "วิเคราะห์สำเร็จ!",
          description: `พบ${plantData.name} ด้วยความแม่นยำ ${(classification.confidence * 100).toFixed(1)}%`
        });
      } else {
        // ประมวลผลแล้ว แต่ผลลัพธ์ (label) ไม่มีในฐานข้อมูล
        console.warn('⚠️ No plant data found for label:', classification.label);
        if (labels?.length) {
          console.log('🔍 Available labels in model:', labels);
        }
        
        toast({
          title: "ไม่มีในฐานข้อมูล",
          description: `ผลการวิเคราะห์คือ "${classification.label}" แต่ไม่พบข้อมูลนี้ในฐานข้อมูลพืชสมุนไพร`,
          variant: "destructive"
        });
      }
    } catch (error) {
      // แสดงข้อผิดพลาดให้ผู้ใช้ทราบ
      const errorMessage = error instanceof Error ? error.message : 'ไม่ทราบสาเหตุ';
      console.error('❌ Classification error:', error);
      
      let userMessage = "ไม่สามารถประมวลผลรูปภาพได้ กรุณาลองใหม่อีกครั้ง";
      
      // Provide more specific error messages
      if (errorMessage.includes('API configuration missing')) {
        userMessage = "กรุณาตั้งค่า Edge Impulse API Key และ Project ID ในไฟล์ .env";
      } else if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
        userMessage = "API Key ไม่ถูกต้องหรือหมดอายุ กรุณาตรวจสอบ API Key ในไฟล์ .env";
      } else if (errorMessage.includes('404') || errorMessage.includes('Not Found')) {
        userMessage = "Project ID ไม่ถูกต้องหรือไม่พบโปรเจกต์ กรุณาตรวจสอบ Project ID ในไฟล์ .env";
      } else if (errorMessage.includes('CORS') || errorMessage.includes('network')) {
        userMessage = "เกิดปัญหาในการเชื่อมต่อกับ Edge Impulse API กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต";
      } else if (errorMessage.includes('Plant API') || errorMessage.includes('plant data') || errorMessage.includes('fetch')) {
        userMessage = "ไม่สามารถเชื่อมต่อกับ PHP API ได้ กรุณาตรวจสอบว่า PHP API ทำงานอยู่และตั้งค่าถูกต้อง";
      }
      
      toast({
        title: "เกิดข้อผิดพลาด",
        description: userMessage,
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
              ระบบจำแนกพืชสมุนไพรที่ใช้รากหรือเหง้า รักษาโรคด้วยเทคนิคการประมวลผลภาพ
            </h1>
          </div>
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
