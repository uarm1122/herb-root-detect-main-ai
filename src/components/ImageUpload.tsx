import React, { useCallback, useState } from 'react';
import { Upload, Camera, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import uploadIcon from '@/assets/upload-icon.png';

interface ImageUploadProps {
  onAnalyze: (file: File, preview: string) => void;
  isLoading?: boolean;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onAnalyze, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFile = (file: File) => {
    if (file && file.type.substr(0, 5) === "image") {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setSelectedFile(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const clearPreview = () => {
    setPreview(null);
    setSelectedFile(null);
  };

  const handleAnalyze = () => {
    if (selectedFile && preview) {
      onAnalyze(selectedFile, preview);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <div
        className={`relative p-8 border-2 border-dashed rounded-lg transition-all duration-300 ${
          dragActive
            ? 'border-primary bg-primary/10'
            : 'border-primary/30 hover:border-primary/50'
        } ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-64 object-cover rounded-lg"
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2"
              onClick={clearPreview}
            >
              <X className="h-4 w-4" />
            </Button>
            {selectedFile && (
              <Button
                variant="hero"
                size="lg"
                className="absolute bottom-4 left-1/2 transform -translate-x-1/2"
                onClick={handleAnalyze}
                disabled={isLoading}
              >
                <Sparkles className="mr-2 h-5 w-5" />
                {isLoading ? 'กำลังประมวลผล...' : 'ประมวลผลภาพ'}
              </Button>
            )}
          </div>
        ) : (
          <div className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 opacity-40">
              <img src={uploadIcon} alt="Upload" className="w-full h-full" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              อัพโหลดรูปภาพราก/เหง้าสมุนไพร
            </h3>
            <p className="text-muted-foreground mb-4">
              ลากและวางไฟล์รูปภาพ หรือคลิกเพื่อเลือกไฟล์
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <label htmlFor="file-upload">
                <Button variant="upload" size="lg" asChild>
                  <span>
                    <Upload className="mr-2 h-5 w-5" />
                    เลือกไฟล์
                  </span>
                </Button>
              </label>
              <input
                id="file-upload"
                type="file"
                accept="image/*"
                onChange={handleChange}
                className="hidden"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              รองรับไฟล์: JPG, PNG, WebP (ขนาดไม่เกิน 10MB)
            </p>
          </div>
        )}
        
        {isLoading && (
          <div className="absolute inset-0 bg-background/80 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">กำลังประมวลผล...</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};