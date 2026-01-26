import React, { useCallback, useState, useRef } from 'react';
import { Upload, Camera, X, Sparkles, Video, VideoOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import uploadIcon from '@/assets/upload-icon.png';

interface ImageUploadProps {
  onAnalyze: (file: File, preview: string) => void;
  isLoading?: boolean;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onAnalyze, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [previewSize, setPreviewSize] = useState<{ width: number; height: number } | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    if (!file || file.type.substr(0, 5) !== "image") {
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const naturalWidth = img.naturalWidth || img.width;
        const naturalHeight = img.naturalHeight || img.height;

        setPreview(reader.result as string);
        setPreviewSize({ width: naturalWidth, height: naturalHeight });
        setSelectedFile(file);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const clearPreview = () => {
    setPreview(null);
    setPreviewSize(null);
    setSelectedFile(null);
    setShowCamera(false);
    stopCamera();
  };

  const handleAnalyze = () => {
    if (selectedFile && preview) {
      onAnalyze(selectedFile, preview);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment', // ใช้กล้องหลัง
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setShowCamera(true);
    } catch (error) {
      console.error('ไม่สามารถเข้าถึงกล้องได้:', error);
      alert('ไม่สามารถเข้าถึงกล้องได้ กรุณาตรวจสอบการอนุญาต');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        // ตั้งค่าขนาด canvas ให้ตรงกับ video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // วาดภาพจาก video ลงบน canvas
        context.drawImage(video, 0, 0);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const capturedFile = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
            const previewUrl = canvas.toDataURL('image/jpeg', 0.9);
            setSelectedFile(capturedFile);
            setPreview(previewUrl);
            setPreviewSize({ width: canvas.width, height: canvas.height });
            stopCamera();
          }
        }, 'image/jpeg', 0.9);
      }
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
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full h-64 object-contain rounded-lg bg-background"
              />
              {/* แสดงขนาดรูปภาพ */}
              <div className="absolute top-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-xs font-mono">
                {previewSize ? `${previewSize.width}×${previewSize.height} px` : ''}
              </div>
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2"
                onClick={clearPreview}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {selectedFile && (
              <div className="mt-4 text-center">
                <p className="text-sm text-muted-foreground mb-3">
                  ระบบจะปรับขนาดรูปภาพให้ตรงกับที่โมเดลต้องการอัตโนมัติ
                </p>
                <Button
                  variant="hero"
                  size="lg"
                  onClick={handleAnalyze}
                  disabled={isLoading}
                >
                  <Sparkles className="mr-2 h-5 w-5" />
                  {isLoading ? 'กำลังประมวลผล...' : 'ประมวลผลภาพ'}
                </Button>
              </div>
            )}
          </div>
        ) : showCamera ? (
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-64 object-cover rounded-lg"
            />
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
              <Button
                variant="destructive"
                size="lg"
                onClick={stopCamera}
              >
                <VideoOff className="mr-2 h-5 w-5" />
                ปิดกล้อง
              </Button>
              <Button
                variant="hero"
                size="lg"
                onClick={capturePhoto}
              >
                <Camera className="mr-2 h-5 w-5" />
                ถ่ายภาพ
              </Button>
            </div>
            <canvas ref={canvasRef} className="hidden" />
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
              ลากและวางไฟล์รูปภาพ หรือคลิกเพื่อเลือกไฟล์ หรือถ่ายภาพใหม่<br />
              <span className="text-xs">ระบบจะจัดการปรับขนาดและจัดรูปภาพให้เหมาะกับโมเดลให้อัตโนมัติ</span>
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
              <Button
                variant="outline"
                size="lg"
                onClick={startCamera}
              >
                <Camera className="mr-2 h-5 w-5" />
                ถ่ายภาพ
              </Button>
              <input
                id="file-upload"
                type="file"
                accept="image/*"
                onChange={handleChange}
                className="hidden"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              รองรับไฟล์: JPG, PNG, WebP หรือถ่ายภาพใหม่ (ขนาดไม่เกิน 10MB)<br />
              ระบบจะปรับขนาดรูปภาพให้เหมาะสมตามการตั้งค่าของโมเดล Edge Impulse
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