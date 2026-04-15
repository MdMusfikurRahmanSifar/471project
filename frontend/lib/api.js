const DEFAULT_BACKEND_PORT = process.env.NEXT_PUBLIC_API_PORT || "1145";
const DEFAULT_LOCALHOST_BASE_URL = `http://localhost:${DEFAULT_BACKEND_PORT}`;
const DEPLOYED_BACKEND_BASE_URL = "https://needsponsorbackend.vercel.app";
const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);

function stripTrailingSlashes(value) {
  return String(value || "").replace(/\/+$/, "");
}

function getBrowserAwareBaseUrl(configuredBaseUrl) {
  if (typeof window === "undefined") {
    return stripTrailingSlashes(configuredBaseUrl || DEFAULT_LOCALHOST_BASE_URL);
  }

  const browserHostname = window.location.hostname;
  const browserProtocol = window.location.protocol === "https:" ? "https:" : "http:";
  const browserFallbackBaseUrl = `${browserProtocol}//${browserHostname}:${DEFAULT_BACKEND_PORT}`;
  const isVercelFrontend = browserHostname.endsWith(".vercel.app");

  if (!configuredBaseUrl && isVercelFrontend) {
    return DEPLOYED_BACKEND_BASE_URL;
  }

  if (!configuredBaseUrl) {
    return browserFallbackBaseUrl;
  }

  try {
    const parsedUrl = new URL(configuredBaseUrl);

    if (
      LOOPBACK_HOSTNAMES.has(parsedUrl.hostname) &&
      !LOOPBACK_HOSTNAMES.has(browserHostname)
    ) {
      if (isVercelFrontend) {
        return DEPLOYED_BACKEND_BASE_URL;
      }

      parsedUrl.hostname = browserHostname;

      if (!parsedUrl.port) {
        parsedUrl.port = DEFAULT_BACKEND_PORT;
      }

      return stripTrailingSlashes(parsedUrl.toString());
    }

    return stripTrailingSlashes(parsedUrl.toString());
  } catch {
    return stripTrailingSlashes(configuredBaseUrl);
  }
}

export function getApiBaseUrl() {
  return getBrowserAwareBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
}

export function apiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}
