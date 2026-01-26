// Edge Impulse API service
const EDGE_IMPULSE_API_BASE = 'https://studio.edgeimpulse.com/v1';

export interface EdgeImpulseApiConfig {
  apiKey: string;
  projectId: string;
}

export interface EdgeImpulseClassificationResponse {
  result: {
    classification: Array<{
      label: string;
      value: number;
    }>;
    anomaly?: number;
  };
  // Alternative response format
  classification?: Array<{
    label: string;
    value: number;
  }>;
}

/**
 * Classify an image using Edge Impulse API
 * Uses the correct Edge Impulse REST API endpoint
 */
export const classifyImageWithApi = async (
  imageFile: File,
  config: EdgeImpulseApiConfig
): Promise<EdgeImpulseClassificationResponse> => {
  const formData = new FormData();
  // Edge Impulse API expects field name "image" not "data"
  formData.append('image', imageFile);

  // Edge Impulse REST API endpoint for image classification
  const endpoint = `${EDGE_IMPULSE_API_BASE}/api/${config.projectId}/classify/image`;
  
  console.log('[EdgeImpulse API] Classifying image...', {
    endpoint,
    projectId: config.projectId,
    fileName: imageFile.name,
    fileSize: imageFile.size,
    fieldName: 'image',
  });

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'x-api-key': config.apiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[EdgeImpulse API] Error response:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      
      throw new Error(
        `Edge Impulse API error: ${response.status} ${response.statusText}. ${errorText}`
      );
    }

    const result = await response.json();
    console.log('[EdgeImpulse API] Raw response:', JSON.stringify(result, null, 2));
    console.log('[EdgeImpulse API] Response type:', typeof result);
    console.log('[EdgeImpulse API] Response keys:', Object.keys(result || {}));
    
    // Handle different response formats
    let classification = null;
    
    // Format 1: { success: true, result: { "label1": score1, "label2": score2, ... } }
    // This is the actual Edge Impulse API format!
    if (result.success && result.result && typeof result.result === 'object' && !Array.isArray(result.result)) {
      // Convert object to array format
      classification = Object.entries(result.result).map(([label, value]) => ({
        label: String(label).trim(),
        value: typeof value === 'number' ? value : 0,
      }));
      console.log('[EdgeImpulse API] Converted object format to array:', classification);
    }
    // Format 2: { result: { classification: [...] } }
    else if (result.result && result.result.classification) {
      classification = result.result.classification;
    }
    // Format 3: { classification: [...] }
    else if (result.classification && Array.isArray(result.classification)) {
      classification = result.classification;
    }
    // Format 4: Direct array
    else if (Array.isArray(result)) {
      classification = result;
    }
    // Format 5: { result: [...] } (array directly in result)
    else if (result.result && Array.isArray(result.result)) {
      classification = result.result;
    }
    // Format 6: Check for nested structures
    else if (result.data && result.data.classification) {
      classification = result.data.classification;
    }
    else if (result.data && Array.isArray(result.data)) {
      classification = result.data;
    }
    
    if (!classification || !Array.isArray(classification) || classification.length === 0) {
      console.error('[EdgeImpulse API] Unexpected response format. Full response:', result);
      throw new Error(`Unexpected API response format. Expected classification array but got: ${JSON.stringify(result).substring(0, 200)}`);
    }
    
    // Normalize to expected format
    const normalizedResult = {
      result: {
        classification: classification.map((item: any) => {
          // Handle different item formats
          if (typeof item === 'string') {
            // If it's just a string, we need label and value
            return { label: item, value: 0 };
          } else if (item.label && typeof item.value === 'number') {
            return { label: String(item.label).trim(), value: item.value };
          } else if (item.name && typeof item.score === 'number') {
            return { label: String(item.name).trim(), value: item.score };
          } else if (item.class && typeof item.confidence === 'number') {
            return { label: String(item.class).trim(), value: item.confidence };
          }
          return item;
        }),
      },
    };
    
    console.log('[EdgeImpulse API] Normalized result:', normalizedResult);
    return normalizedResult;
  } catch (error) {
    console.error('[EdgeImpulse API] Request failed:', error);
    throw error;
  }
};

/**
 * Get project info from Edge Impulse API
 * Note: This endpoint may not be available in all Edge Impulse plans
 * If it fails, labels will be populated from the first classification response
 */
export const getProjectInfo = async (
  config: EdgeImpulseApiConfig
): Promise<{
  name: string;
  owner: string;
  labels: string[];
}> => {
  const endpoint = `${EDGE_IMPULSE_API_BASE}/api/${config.projectId}`;
  
  console.log('[EdgeImpulse API] Getting project info...', { endpoint });

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'x-api-key': config.apiKey,
      },
    });

    if (!response.ok) {
      // If API endpoint doesn't work, return default labels
      // Labels will be populated from the first classification response
      console.warn(
        `[EdgeImpulse API] Failed to get project info (${response.status}). Labels will be populated from classification.`
      );
      return {
        name: 'Unknown Project',
        owner: 'Unknown',
        labels: [], // Will be populated from model response
      };
    }

    const data = await response.json();
    console.log('[EdgeImpulse API] Project info:', data);
    return {
      name: data.name || '',
      owner: data.owner || '',
      labels: data.labels || [],
    };
  } catch (error) {
    console.warn('[EdgeImpulse API] Failed to get project info:', error);
    return {
      name: 'Unknown Project',
      owner: 'Unknown',
      labels: [], // Will be populated from model response
    };
  }
};

