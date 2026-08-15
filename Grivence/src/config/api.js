// Single source of truth for the backend origin. Set REACT_APP_API_URL in
// .env (or your hosting provider's env vars) when the frontend and backend
// are deployed on different domains — everything else derives from this.
export const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";
export const API = `${API_BASE}/api`;
