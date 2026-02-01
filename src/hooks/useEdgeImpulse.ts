import { useState, useEffect, useRef, useCallback } from 'react';
import { classifyImageWithApi, getProjectInfo, type EdgeImpulseApiConfig } from '@/services/edgeImpulseApi';
import { getRuntimeConfig } from '@/config';

const formatConfidence = (value: number) =>
  Number.isFinite(value) ? Number(value.toFixed(4)) : 0;

export interface ClassificationResult {
  label: string;
  confidence: number;
  allPredictions: Array<{ label: string; confidence: number }>;
}

// Get Edge Impulse API configuration from runtime config (public/config.js)
const getApiConfig = (): EdgeImpulseApiConfig => {
  const runtimeConfig = getRuntimeConfig();
  const apiKey = runtimeConfig.API_KEY;
  const projectId = runtimeConfig.PROJECT_ID;

  console.log('[EdgeImpulse] Environment variables check:', {
    hasApiKey: !!apiKey,
    hasProjectId: !!projectId,
    apiKeyLength: apiKey?.length || 0,
    projectId: projectId,
  });

  if (!apiKey || !projectId) {
    const errorMsg = `Edge Impulse API configuration missing. 
API Key: ${apiKey ? '✓' : '✗'} 
Project ID: ${projectId ? '✓' : '✗'}
Please set API_KEY and PROJECT_ID in public/config.js (window.EDGE_IMPULSE_CONFIG) and restart the dev server.`;
    throw new Error(errorMsg);
  }

  return { apiKey, projectId };
};

export const useEdgeImpulse = () => {
  const [modelLoaded, setModelLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiConfigRef = useRef<EdgeImpulseApiConfig | null>(null);
  const labelsRef = useRef<string[]>([]);
  const projectInfoRef = useRef<{ name: string; owner: string; labels: string[] } | null>(null);

  useEffect(() => {
    let cancelled = false;

    const initialise = async () => {
      try {
        const config = getApiConfig();
        apiConfigRef.current = config;

        // Get project info to verify connection and get labels
        const projectInfo = await getProjectInfo(config);
        
        if (cancelled) {
          return;
        }

        projectInfoRef.current = projectInfo;
        
        // If labels are available from project info, use them
        // Otherwise, they will be populated from the first classification response
        if (projectInfo.labels.length > 0) {
          labelsRef.current = projectInfo.labels.map((label) => String(label));
        }

        console.groupCollapsed('[EdgeImpulse] API Configuration');
        console.debug('Project:', `${projectInfo.owner} / ${projectInfo.name}`);
        console.debug('Labels:', projectInfo.labels.length > 0 ? projectInfo.labels : 'Will be populated from classification');
        console.groupEnd();

        setModelLoaded(true);
        setError(null);
      } catch (initialiseError) {
        console.error('[EdgeImpulse] ไม่สามารถเชื่อมต่อ API ได้:', initialiseError);
        if (!cancelled) {
          setError(
            initialiseError instanceof Error
              ? initialiseError.message
              : 'ไม่สามารถเชื่อมต่อ Edge Impulse API ได้',
          );
          setModelLoaded(false);
        }
      }
    };

    initialise();

    return () => {
      cancelled = true;
    };
  }, []);

  const classifyImage = useCallback(
    async (file: File): Promise<ClassificationResult> => {
      if (!apiConfigRef.current) {
        const errorMessage = 'Edge Impulse API ยังไม่พร้อมใช้งาน กรุณารอสักครู่';
        setError(errorMessage);
        throw new Error(errorMessage);
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await classifyImageWithApi(file, apiConfigRef.current);

        if (!response.result || !Array.isArray(response.result.classification) || response.result.classification.length === 0) {
          throw new Error('API ไม่ส่งผลลัพธ์กลับมา');
        }

        // Sort predictions by confidence (value)
        const predictions = response.result.classification
          .map((item) => ({
            label: item.label,
            confidence: formatConfidence(item.value),
          }))
          .sort((a, b) => b.confidence - a.confidence);

        const [best] = predictions;

        if (!best) {
          throw new Error('ไม่พบผลลัพธ์ที่เหมาะสมจาก API');
        }

        // Update labels if not already set
        if (labelsRef.current.length === 0 && predictions.length > 0) {
          labelsRef.current = predictions.map((p) => p.label);
          console.debug('[EdgeImpulse] Labels populated from classification:', labelsRef.current);
        }

        const result = {
          label: best.label,
          confidence: best.confidence,
          allPredictions: predictions,
        };

        console.info('[EdgeImpulse] Prediction', result);

        return result;
      } catch (classificationError) {
        const message =
          classificationError instanceof Error
            ? classificationError.message
            : 'เกิดข้อผิดพลาดในการประมวลผลรูปภาพ';
        
        console.error('[EdgeImpulse] Classification error details:', {
          error: classificationError,
          message,
          apiConfig: apiConfigRef.current ? {
            projectId: apiConfigRef.current.projectId,
            hasApiKey: !!apiConfigRef.current.apiKey,
          } : 'No API config',
        });
        
        setError(message);
        throw classificationError instanceof Error
          ? classificationError
          : new Error('เกิดข้อผิดพลาดในการประมวลผลรูปภาพ');
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    classifyImage,
    isLoading,
    modelLoaded,
    error,
    labels: labelsRef.current,
  };
};
