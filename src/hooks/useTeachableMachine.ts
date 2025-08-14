import { useState, useCallback } from 'react';
import { herbalDatabase, mockClassificationResults } from '@/data/herbalDatabase';

interface ClassificationResult {
  label: string;
  confidence: number;
}

interface UseTeachableMachineReturn {
  classifyImage: (file: File) => Promise<ClassificationResult>;
  isLoading: boolean;
  error: string | null;
}

export const useTeachableMachine = (): UseTeachableMachineReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const classifyImage = useCallback(async (file: File): Promise<ClassificationResult> => {
    setIsLoading(true);
    setError(null);

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // For demo purposes, we'll randomly select a result
      // In production, this would call your Teachable Machine model
      const resultKeys = Object.keys(mockClassificationResults);
      const randomKey = resultKeys[Math.floor(Math.random() * resultKeys.length)];
      const result = mockClassificationResults[randomKey as keyof typeof mockClassificationResults];

      // Add some randomness to confidence for realism
      const confidenceVariation = (Math.random() - 0.5) * 0.1;
      const adjustedConfidence = Math.max(0.6, Math.min(0.95, result.confidence + confidenceVariation));

      return {
        label: result.label,
        confidence: adjustedConfidence
      };
    } catch (err) {
      const errorMessage = 'เกิดข้อผิดพลาดในการประมวลผลรูปภาพ กรุณาลองใหม่อีกครั้ง';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    classifyImage,
    isLoading,
    error
  };
};

// Function to get plant data from classification result
export const getPlantData = (label: string) => {
  return herbalDatabase[label] || null;
};