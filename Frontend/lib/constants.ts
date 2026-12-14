/**
 * Central API configuration constants for VEDANTYOGKULAM Frontend.
 *
 * Instead of relying on `.env.local` for live deployments, update
 * `PRODUCTION_BACKEND_API_URL` below with your deployed backend `/api/v1` URL
 * (for example: `'https://your-backend.onrender.com/api/v1'`).
 */
export const LOCAL_BACKEND_API_URL = 'http://localhost:5000/api/v1';

export const PRODUCTION_BACKEND_API_URL = 'https://backend-mu-lemon-96.vercel.app/api/v1';

export const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  process.env.BACKEND_API_URL ||
  (process.env.NODE_ENV === 'production'
    ? PRODUCTION_BACKEND_API_URL
    : LOCAL_BACKEND_API_URL);

