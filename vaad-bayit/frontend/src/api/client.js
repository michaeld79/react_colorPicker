import axios from "axios";

const client = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

let csrfToken = null;

export async function ensureCsrfToken() {
  if (csrfToken) return csrfToken;
  const { data } = await client.get("/auth/csrf-token");
  csrfToken = data.csrf_token;
  return csrfToken;
}

client.interceptors.request.use(async (config) => {
  const method = (config.method || "get").toLowerCase();
  if (["post", "put", "delete", "patch"].includes(method)) {
    const token = await ensureCsrfToken();
    config.headers["X-CSRFToken"] = token;
  }
  return config;
});

let unauthorizedHandler = null;
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export default client;
