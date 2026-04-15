const SANDBOX_BASE_URL = "https://sandbox.sslcommerz.com";
const LIVE_BASE_URL = "https://securepay.sslcommerz.com";
const DEFAULT_BACKEND_BASE_URL = "https://needsponsorbackend.vercel.app";
const DEFAULT_FRONTEND_BASE_URL = "https://shahriarneedsponsor.vercel.app";

function getSslcommerzBaseUrl() {
  return String(process.env.SSLCOMMERZ_IS_SANDBOX || "true").toLowerCase() === "true"
    ? SANDBOX_BASE_URL
    : LIVE_BASE_URL;
}

function getGatewayConfig() {
  return {
    storeId: process.env.SSLCOMMERZ_STORE_ID,
    storePassword: process.env.SSLCOMMERZ_STORE_PASSWORD,
    backendBaseUrl: process.env.BACKEND_BASE_URL || DEFAULT_BACKEND_BASE_URL,
    frontendBaseUrl: process.env.FRONTEND_BASE_URL || DEFAULT_FRONTEND_BASE_URL,
    baseUrl: getSslcommerzBaseUrl()
  };
}

async function initiatePayment(payload) {
  const config = getGatewayConfig();

  const response = await fetch(`${config.baseUrl}/gwprocess/v4/api.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams(payload)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.failedreason || "Failed to initiate SSLCommerz session");
  }

  return data;
}

async function validatePayment(valId) {
  const config = getGatewayConfig();
  const params = new URLSearchParams({
    val_id: valId,
    store_id: config.storeId,
    store_passwd: config.storePassword,
    v: "1",
    format: "json"
  });

  const response = await fetch(
    `${config.baseUrl}/validator/api/validationserverAPI.php?${params.toString()}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.status || "Failed to validate SSLCommerz payment");
  }

  return data;
}

module.exports = {
  getGatewayConfig,
  initiatePayment,
  validatePayment
};
