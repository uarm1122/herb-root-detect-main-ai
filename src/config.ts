export interface EdgeImpulseRuntimeConfig {
  API_KEY: string;
  PROJECT_ID: string;
  PLANT_API_BASE_URL?: string;
}

declare global {
  interface Window {
    EDGE_IMPULSE_CONFIG?: EdgeImpulseRuntimeConfig;
  }
}

export const getRuntimeConfig = (): EdgeImpulseRuntimeConfig => {
  const cfg = window.EDGE_IMPULSE_CONFIG;

  if (!cfg || !cfg.API_KEY || !cfg.PROJECT_ID) {
    throw new Error(
      'Edge Impulse runtime configuration missing.\n' +
        'Expected window.EDGE_IMPULSE_CONFIG with API_KEY and PROJECT_ID from public/config.js.',
    );
  }

  return cfg;
};

export const getPlantApiBaseUrl = (): string => {
  const cfg = window.EDGE_IMPULSE_CONFIG;
  return cfg?.PLANT_API_BASE_URL || '/api/endpoints';
};

export {};

