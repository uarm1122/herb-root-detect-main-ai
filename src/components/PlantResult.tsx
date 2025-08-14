import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Leaf, Info, Beaker, Heart } from 'lucide-react';

interface PlantData {
  name: string;
  scientificName: string;
  confidence: number;
  description: string;
  properties: string[];
  usage: string[];
  warnings?: string[];
}

interface PlantResultProps {
  result: PlantData;
  image?: string;
}

export const PlantResult: React.FC<PlantResultProps> = ({ result, image }) => {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Main Result Card */}
      <Card className="bg-gradient-card shadow-glow">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-2">
            <Leaf className="h-8 w-8 text-primary mr-2" />
            <CardTitle className="text-2xl font-bold text-foreground">
              ผลการวิเคราะห์
            </CardTitle>
          </div>
          <Badge variant="secondary" className="text-lg px-4 py-2 mx-auto">
            ความแม่นยำ: {(result.confidence * 100).toFixed(1)}%
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          {image && (
            <div className="flex justify-center">
              <img
                src={image}
                alt="อินพุตรูปภาพ"
                className="w-48 h-48 object-cover rounded-lg shadow-soft"
              />
            </div>
          )}
          
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-primary">
              {result.name}
            </h2>
            <p className="text-lg text-muted-foreground italic">
              {result.scientificName}
            </p>
            <p className="text-foreground leading-relaxed">
              {result.description}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Properties and Usage Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Medicinal Properties */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <Beaker className="h-5 w-5 mr-2" />
              สรรพคุณทางยา
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {result.properties.map((property, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-foreground">{property}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Usage Instructions */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <Heart className="h-5 w-5 mr-2" />
              วิธีการใช้
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {result.usage.map((use, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-foreground">{use}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Warnings */}
      {result.warnings && result.warnings.length > 0 && (
        <Card className="border-destructive/20 bg-destructive/5 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center text-destructive">
              <Info className="h-5 w-5 mr-2" />
              ข้อควรระวัง
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {result.warnings.map((warning, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-destructive rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-destructive">{warning}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};