import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Leaf, Book, Info, Heart, Image as ImageIcon, Sprout } from 'lucide-react';

interface PlantData {
  id: string;
  name: string;
  commonName: string;
  alternativeNames: string[];
  scientificName: string;
  image: string;
  generalCharacteristics: string;
  rootRhizomeProperties: string;
  properties: string[];
  usage: string[];
  warnings?: string[];
  confidence: number;
}

interface PlantResultProps {
  result: PlantData;
  image?: string;
}

export const PlantResult: React.FC<PlantResultProps> = ({ result, image }) => {
  // ตรวจสอบและให้ค่า default สำหรับ arrays
  const alternativeNames = Array.isArray(result.alternativeNames) ? result.alternativeNames : [];
  const properties = Array.isArray(result.properties) ? result.properties : [];
  const usage = Array.isArray(result.usage) ? result.usage : [];
  const warnings = Array.isArray(result.warnings) ? result.warnings : [];
  
  // Debug: log ข้อมูลที่ได้รับ
  console.log('🔍 PlantResult - Received data:', {
    commonName: result.commonName,
    alternativeNames: result.alternativeNames,
    generalCharacteristics: result.generalCharacteristics,
    hasCommonName: !!result.commonName,
    hasAlternativeNames: Array.isArray(result.alternativeNames) && result.alternativeNames.length > 0,
    hasGeneralCharacteristics: !!result.generalCharacteristics,
    fullResult: result
  });
  
  return (
    <div className="max-w-4xl mx-auto space-y-6 p-4">
      {/* Analysis Result Card */}
      <Card className="shadow-lg border-0">
        <CardHeader className="text-center pb-4">
          <CardTitle className="flex items-center justify-center text-primary text-xl">
            <Leaf className="h-5 w-5 mr-2" />
            ผลการวิเคราะห์
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {image && (
            <div className="flex justify-center">
              <img
                src={image}
                alt="อินพุตรูปภาพ"
                className="w-48 h-48 object-cover rounded-lg shadow-md"
              />
            </div>
          )}

          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold text-primary">
              {result.name}
            </h2>
            <p className="text-lg text-muted-foreground italic">
              {result.scientificName}
            </p>
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              <span>ความแม่นยำ:</span>
              <span className="font-bold">{(result.confidence * 100).toFixed(1)}%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plant Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Common Name & Alternative Names */}
        <Card className="shadow-lg border-0">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center text-primary text-xl">
              <Info className="h-5 w-5 mr-2" />
              ข้อมูลทั่วไป
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-1">ชื่อสามัญ:</h4>
              <p className="text-foreground">
                {result.commonName && result.commonName.trim() !== '' ? result.commonName : 'ไม่มีข้อมูล'}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground mb-1">ชื่ออื่นๆ:</h4>
              <div className="flex flex-wrap gap-2">
                {alternativeNames.length > 0 ? (
                  alternativeNames.map((name, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {name}
                  </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground text-sm">ไม่มีข้อมูล</span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* General Characteristics */}
        <Card className="shadow-lg border-0">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center text-primary text-xl">
              <Sprout className="h-5 w-5 mr-2" />
              ลักษณะทั่วไป
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground text-sm leading-relaxed">
              {result.generalCharacteristics && result.generalCharacteristics.trim() !== '' 
                ? result.generalCharacteristics 
                : 'ไม่มีข้อมูล'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Properties Card */}
      <Card className="shadow-lg border-0">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center text-primary text-xl">
            <Book className="h-5 w-5 mr-2" />
            สรรพคุณ
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {properties.length > 0 ? (
              properties.map((property, index) => (
              <Badge 
                key={index} 
                variant="secondary" 
                className="bg-green-100 text-green-800 hover:bg-green-200 px-3 py-2 text-sm font-medium rounded-full"
              >
                {property}
              </Badge>
              ))
            ) : (
              <span className="text-muted-foreground text-sm">ไม่มีข้อมูล</span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Usage Card */}
      <Card className="shadow-lg border-0">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center text-primary text-xl">
            <Info className="h-5 w-5 mr-2" />
            วิธีใช้
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {usage.length > 0 ? (
              usage.map((usageItem, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="text-primary text-lg">•</span>
                  <span className="text-foreground text-base leading-relaxed">{usageItem}</span>
              </li>
              ))
            ) : (
              <li className="text-muted-foreground text-sm">ไม่มีข้อมูล</li>
            )}
          </ul>
        </CardContent>
      </Card>

      {/* Warnings and Disclaimer Card */}
        <Card className="shadow-lg border-0 bg-yellow-50 border-yellow-200">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center text-yellow-700 text-xl">
              <Heart className="h-5 w-5 mr-2" />
              ข้อควรระวัง
            </CardTitle>
          </CardHeader>
        <CardContent className="space-y-4">
          {/* Plant-specific warnings */}
          {warnings && warnings.length > 0 && (
            <ul className="space-y-3 text-yellow-700">
              {warnings.map((warning, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="text-yellow-600 text-lg">⚠️</span>
                  <span className="text-base leading-relaxed">{warning}</span>
                </li>
              ))}
            </ul>
          )}
          
          {/* Separator */}
          {(warnings && warnings.length > 0) && (
            <div className="border-t border-yellow-300 my-4"></div>
          )}
          
          {/* System Disclaimer */}
          <div className="space-y-3 text-yellow-700">
            <p className="text-base leading-relaxed font-semibold">
              ระบบนี้เป็นเครื่องมือช่วยในการจำแนกพืชสมุนไพรเท่านั้น ผลลัพธ์อาจไม่ถูกต้อง 100%
            </p>
            <p className="text-base leading-relaxed">
              ข้อมูลที่ได้ไม่สามารถใช้แทนการวินิจฉัยหรือคำแนะนำจากผู้เชี่ยวชาญทางการแพทย์
            </p>
            <p className="text-base leading-relaxed">
              ผู้ใช้งานควรตรวจสอบข้อมูลเพิ่มเติมและปรึกษาผู้เชี่ยวชาญก่อนนำไปใช้ในการรักษาโรค
            </p>
          </div>
          </CardContent>
        </Card>
    </div>
  );
};