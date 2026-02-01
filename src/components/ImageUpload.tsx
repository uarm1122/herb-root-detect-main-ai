import React, { useCallback, useState, useRef, useEffect } from 'react';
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
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isMobile, setIsMobile] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // ตรวจสอบว่าเป็นมือถือหรือไม่
  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());
      const isMobileScreen = window.innerWidth <= 768;
      setIsMobile(isMobileDevice || isMobileScreen);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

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
      // ตรวจสอบว่า browser รองรับ getUserMedia หรือไม่
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        // ถ้าไม่รองรับ ให้ใช้ input file แทน (สำหรับมือถือบางรุ่น)
        if (cameraInputRef.current) {
          cameraInputRef.current.click();
          return;
        }
        throw new Error('เบราว์เซอร์ไม่รองรับการเข้าถึงกล้อง');
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: facingMode,
          // สำหรับมือถือ ใช้ขนาดที่เหมาะสม
          ...(isMobile ? {
            width: { ideal: 1280, max: 1920 },
            height: { ideal: 720, max: 1080 }
          } : {
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          })
        }
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        // รอให้ video พร้อม
        videoRef.current.onloadedmetadata = () => {
          if (videoRef.current) {
            videoRef.current.play();
          }
        };
      }
      setShowCamera(true);
    } catch (error: any) {
      console.error('ไม่สามารถเข้าถึงกล้องได้:', error);
      let errorMessage = 'ไม่สามารถเข้าถึงกล้องได้ กรุณาตรวจสอบการอนุญาต';
      
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMessage = 'กรุณาอนุญาตให้เข้าถึงกล้องในเบราว์เซอร์';
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMessage = 'ไม่พบกล้องในอุปกรณ์ กรุณาตรวจสอบว่ามีกล้องติดตั้งอยู่';
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        errorMessage = 'กล้องถูกใช้งานโดยแอปอื่นอยู่ กรุณาปิดแอปอื่นก่อน';
      }
      
      alert(errorMessage);
    }
  };

  const toggleCamera = async () => {
    const newFacingMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(newFacingMode);
    stopCamera();
    // รอสักครู่แล้วเปิดกล้องใหม่
    setTimeout(() => {
      startCamera();
    }, 100);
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
              muted
              className={`w-full ${isMobile ? 'h-[60vh] max-h-[500px]' : 'h-64'} object-cover rounded-lg`}
            />
            <div className={`absolute ${isMobile ? 'bottom-6' : 'bottom-4'} left-1/2 transform -translate-x-1/2 flex gap-2 flex-wrap justify-center`}>
              <Button
                variant="destructive"
                size={isMobile ? "lg" : "lg"}
                onClick={stopCamera}
                className={isMobile ? "text-sm px-4" : ""}
              >
                <VideoOff className={`${isMobile ? 'mr-1 h-4 w-4' : 'mr-2 h-5 w-5'}`} />
                {isMobile ? 'ปิด' : 'ปิดกล้อง'}
              </Button>
              {isMobile && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={toggleCamera}
                  className="text-sm px-4"
                >
                  {facingMode === 'environment' ? 'กล้องหน้า' : 'กล้องหลัง'}
                </Button>
              )}
              <Button
                variant="hero"
                size={isMobile ? "lg" : "lg"}
                onClick={capturePhoto}
                className={`${isMobile ? 'text-sm px-6' : ''} rounded-full`}
              >
                <Camera className={`${isMobile ? 'mr-1 h-5 w-5' : 'mr-2 h-5 w-5'}`} />
                {isMobile ? 'ถ่าย' : 'ถ่ายภาพ'}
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
              {/* สำหรับมือถือ: ใช้ input file กับ capture attribute */}
              {isMobile ? (
                <label htmlFor="camera-upload">
                  <Button variant="outline" size="lg" asChild>
                    <span>
                      <Camera className="mr-2 h-5 w-5" />
                      ถ่ายภาพ
                    </span>
                  </Button>
                </label>
              ) : (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={startCamera}
                >
                  <Camera className="mr-2 h-5 w-5" />
                  ถ่ายภาพ
                </Button>
              )}
              <input
                id="file-upload"
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleChange}
                className="hidden"
              />
              <input
                id="camera-upload"
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleChange}
                className="hidden"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              รองรับไฟล์: JPG, PNG, WebP หรือถ่ายภาพใหม่ (ขนาดไม่เกิน 10MB)<br />
              {isMobile && (
                <span className="block mt-1">
                  📱 บนมือถือ: คลิก "ถ่ายภาพ" เพื่อเปิดกล้องโดยตรง หรือใช้ปุ่ม "ถ่ายภาพ" เพื่อเปิดกล้องแบบ Live View
                </span>
              )}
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