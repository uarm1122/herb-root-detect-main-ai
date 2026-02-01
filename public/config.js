// Runtime configuration for Edge Impulse + PHP API
// This file is loaded in the browser before the React bundle.
// IMPORTANT: This file WILL be publicly visible in the built app.
// Only put keys here that you are comfortable exposing to the client.

const CONFIG = {
  // Edge Impulse API Key
  // Example value copied from your current .env for convenience.
  // Replace with your own key as needed.
  API_KEY: 'ei_0e2e2cfbedd689b789b0719679ccf47590b8ebc496c0f8e349cd601e0b3f226e',

  // Edge Impulse Project ID
  PROJECT_ID: '785081',

  // Base URL for your PHP plant API
  // - รัน local / frontend กับ API อยู่โดเมนเดียวกัน: ใช้ '/api/endpoints'
  // - API อยู่คนละโดเมน (เช่น API บน InfinityFree): ใช้ URL เต็ม เช่น 'https://โดเมนคุณ/api/endpoints'
  PLANT_API_BASE_URL: '/api/endpoints',
};

// Expose as global config for the React app
window.EDGE_IMPULSE_CONFIG = CONFIG;

