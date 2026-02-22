/* eslint-disable @typescript-eslint/no-explicit-any */

// composables/useApi.ts
type FetchOptions = Parameters<typeof $fetch>[1];

export interface ApiResponse<T = any> {
  statusCode: number;
  message: string;
  data: T;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp: string;
  path: string;
}

export const useApi = () => {
  const config = useRuntimeConfig();
  const token = useState<string | null>("access_token");

  // Generic fetch function
  const fetchData = async <T>(
    endpoint: string,
    options?: FetchOptions,
  ): Promise<{ data: T | null; error: ApiError | null; message?: string; statusCode?: number }> => {
    try {
      const response = await $fetch<ApiResponse<T>>(
        `${config.public.apiBaseUrl}${endpoint}`,
        {
          ...options,
          headers: {
            "Content-Type": "application/json",
            ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
            ...options?.headers,
          },
        },
      );
      return {
        data: response.data,
        error: null,
        message: response.message,
        statusCode: response.statusCode
      };
    } catch (err: any) {
      console.error("Fetch error:", err);
      // Construct the standard ApiError returned by the backend's AllExceptionsFilter
      const apiError: ApiError = err.data || {
        statusCode: err.response?.status || 500,
        message: err.message || "Internal Server Error",
        error: "Unknown Error",
        timestamp: new Date().toISOString(),
        path: endpoint,
      };
      return {
        data: null,
        error: apiError,
        message: Array.isArray(apiError.message) ? apiError.message[0] : apiError.message,
        statusCode: apiError.statusCode
      };
    }
  };

  // GET request
  const get = async <T>(endpoint: string, options?: FetchOptions) => {
    return fetchData<T>(endpoint, { ...options, method: "GET" as const });
  };

  // POST request
  const post = async <T>(
    endpoint: string,
    body?: any,
    options?: FetchOptions,
  ) => {
    return fetchData<T>(endpoint, {
      ...options,
      method: "POST" as const,
      body: JSON.stringify(body),
    });
  };

  // PUT request
  const put = async <T>(
    endpoint: string,
    body?: any,
    options?: FetchOptions,
  ) => {
    return fetchData<T>(endpoint, {
      ...options,
      method: "PUT" as const,
      body: JSON.stringify(body),
    });
  };

  // PATCH request
  const patch = async <T>(
    endpoint: string,
    body?: any,
    options?: FetchOptions,
  ) => {
    return fetchData<T>(endpoint, {
      ...options,
      method: "PATCH" as const,
      body: JSON.stringify(body),
    });
  };

  // DELETE request
  const del = async <T>(endpoint: string, options?: FetchOptions) => {
    return fetchData<T>(endpoint, { ...options, method: "DELETE" as const });
  };

  return {
    get,
    post,
    put,
    patch,
    del,
    fetchData,
  };
};
