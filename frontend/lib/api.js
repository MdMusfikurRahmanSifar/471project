const fallbackApiBaseUrl = "http://localhost:1145";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || fallbackApiBaseUrl
).replace(/\/+$/, "");

export function apiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
