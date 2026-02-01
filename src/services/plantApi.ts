/**
 * Plant API Service
 * เรียกข้อมูลพืชสมุนไพรจาก PHP API
 */

export interface HerbalPlant {
  id: string;
  name: string;
  commonName: string;
  alternativeNames: string[];
  scientificName: string;
  image: string;
  generalCharacteristics: string;
  properties: string[];
  usage: string[];
  warnings?: string[];
}

export interface PlantApiResponse {
  success: boolean;
  data?: HerbalPlant;
  error?: string;
}

// ตั้งค่า API base URL จาก runtime config (public/config.js)
import { getPlantApiBaseUrl } from '@/config';
const API_BASE_URL = getPlantApiBaseUrl();

/**
 * ดึงข้อมูลพืชสมุนไพรตาม label จาก Edge Impulse
 * @param label - Label ที่ได้จาก Edge Impulse classification
 * @returns Promise<HerbalPlant | null>
 */
export const getPlantByLabel = async (label: string): Promise<HerbalPlant | null> => {
  try {
    const url = `${API_BASE_URL}/get_plant.php?label=${encodeURIComponent(label)}`;
    console.log('[Plant API] Fetching plant data for label:', label);
    console.log('[Plant API] URL:', url);

    // ตั้งค่า timeout 5 วินาที
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        if (response.status === 404) {
          console.warn('[Plant API] Plant not found for label:', label);
          return null;
        }
        console.error('[Plant API] HTTP error:', response.status, response.statusText);
        throw new Error(`PHP API error: ${response.status} ${response.statusText}`);
      }

      const result: PlantApiResponse = await response.json();

      if (!result.success || !result.data) {
        console.error('[Plant API] API returned unsuccessful response:', result);
        throw new Error(result.error || 'PHP API returned unsuccessful response');
      }

      // แปลง field names จาก snake_case เป็น camelCase (ถ้า PHP API ส่งมาเป็น snake_case)
      const data = result.data as any;
      const normalizedData: HerbalPlant = {
        id: data.id || '',
        name: data.name || '',
        commonName: data.commonName || data.common_name || '',
        alternativeNames: Array.isArray(data.alternativeNames) ? data.alternativeNames : 
                         (Array.isArray(data.alternative_names) ? data.alternative_names : []),
        scientificName: data.scientificName || data.scientific_name || '',
        image: data.image || '',
        generalCharacteristics: data.generalCharacteristics || data.general_characteristics || '',
        properties: Array.isArray(data.properties) ? data.properties : [],
        usage: Array.isArray(data.usage) ? data.usage : [],
        warnings: Array.isArray(data.warnings) ? data.warnings : [],
      };

      console.log('[Plant API] Successfully fetched plant data:', normalizedData);
      console.log('[Plant API] Raw data from API:', data);
      return normalizedData;
    } catch (fetchError) {
      clearTimeout(timeoutId);
      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        console.error('[Plant API] Request timeout');
        throw new Error('PHP API request timeout. Please check if PHP API is running.');
      } else {
        console.error('[Plant API] Fetch error:', fetchError);
        throw fetchError instanceof Error ? fetchError : new Error('Failed to fetch plant data from PHP API');
      }
    }
  } catch (error) {
    console.error('[Plant API] Error fetching plant data:', error);
    throw error instanceof Error ? error : new Error('Failed to fetch plant data from PHP API');
  }
};

/**
 * ดึงข้อมูลพืชสมุนไพรตาม ID
 * @param id - Plant ID
 * @returns Promise<HerbalPlant | null>
 */
export const getPlantById = async (id: string): Promise<HerbalPlant | null> => {
  try {
    const url = `${API_BASE_URL}/get_plant.php?id=${encodeURIComponent(id)}`;
    console.log('[Plant API] Fetching plant data for ID:', id);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        console.warn('[Plant API] Plant not found for ID:', id);
        return null;
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: PlantApiResponse = await response.json();

    if (!result.success || !result.data) {
      console.warn('[Plant API] API returned unsuccessful response:', result);
      return null;
    }

    return result.data;
  } catch (error) {
    console.error('[Plant API] Error fetching plant data:', error);
    throw error;
  }
};

/**
 * ดึงข้อมูลพืชสมุนไพรทั้งหมด
 * @returns Promise<HerbalPlant[]>
 */
export const getAllPlants = async (): Promise<HerbalPlant[]> => {
  try {
    const url = `${API_BASE_URL}/get_all_plants.php`;
    console.log('[Plant API] Fetching all plants');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success || !Array.isArray(result.data)) {
      console.warn('[Plant API] API returned unsuccessful response:', result);
      return [];
    }

    return result.data;
  } catch (error) {
    console.error('[Plant API] Error fetching all plants:', error);
    throw error;
  }
};
