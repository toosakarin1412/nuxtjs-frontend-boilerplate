/* eslint-disable @typescript-eslint/no-explicit-any */

// composables/useApi.ts
type FetchOptions = Parameters<typeof $fetch>[1]

export interface ApiResponse<T = any> {
  statusCode: number
  message: string
  data: T
}

export interface ApiError {
  statusCode: number
  message: string | string[]
  error: string
  timestamp: string
  path: string
}

export const useApi = () => {
  const config = useRuntimeConfig()
  const token = useState<string | null>('access_token')

    // Generic fetch function
    const fetchData = async <T>(
      endpoint: string,
      options?: FetchOptions
    ): Promise<{ data: T | null, error: ApiError | null, message?: string, statusCode?: number }> => {
      try {
        const isFormData = options?.body instanceof FormData;
  
        const response = await $fetch<ApiResponse<T>>(
          `${config.public.apiBaseUrl}${endpoint}`,
          {
            ...options,
            headers: {
              ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
              ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
              ...options?.headers
            }
          }
        )
      return {
        data: response.data,
        error: null,
        message: response.message,
        statusCode: response.statusCode
      }
    } catch (err: any) {
      console.error('Fetch error:', err)
      const errStatus = err.response?.status || err.statusCode || 500

      // Construct the standard ApiError returned by the backend's AllExceptionsFilter
      const apiError: ApiError = err.data || {
        statusCode: errStatus,
        message: err.message || 'Internal Server Error',
        error: 'Unknown Error',
        timestamp: new Date().toISOString(),
        path: endpoint
      }

      // 401 Unauthorized Interceptor
      // If we get a 401, check if the token is actually invalid by pinging /auth/verify
      if (errStatus === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/verify') {
        try {
          // Attempt to verify token validity, but with a different fetch instance
          // so we don't cause an infinite loop triggering this exact composable again
          await $fetch(`${config.public.apiBaseUrl}/auth/verify`, {
            headers: token.value ? { Authorization: `Bearer ${token.value}` } : {}
          })
          // If the verify succeeds but the original request failed, it might be a role/permission issue
          // which is correctly handled as an error below.
        } catch (verifyErr: any) {
          // If verify fails (likely another 401), the token is entirely invalid or expired.
          console.warn('Token verification failed after 401 error. Logging out.')
          const auth = useAuth()
          auth.setLoggedOut()
        }
      }

      return {
        data: null,
        error: apiError,
        message: Array.isArray(apiError.message) ? apiError.message[0] : apiError.message,
        statusCode: apiError.statusCode
      }
    }
  }

  // GET request
  const get = async <T>(endpoint: string, options?: FetchOptions) => {
    return fetchData<T>(endpoint, { ...options, method: 'GET' as const })
  }

  // POST request
  const post = async <T>(
    endpoint: string,
    body?: any,
    options?: FetchOptions
  ) => {
    const isFormData = body instanceof FormData;
    return fetchData<T>(endpoint, {
      ...options,
      method: 'POST' as const,
      body: isFormData ? body : (body ? JSON.stringify(body) : undefined)
    })
  }

  // PUT request
  const put = async <T>(
    endpoint: string,
    body?: any,
    options?: FetchOptions
  ) => {
    const isFormData = body instanceof FormData;
    return fetchData<T>(endpoint, {
      ...options,
      method: 'PUT' as const,
      body: isFormData ? body : (body ? JSON.stringify(body) : undefined)
    })
  }

  // PATCH request
  const patch = async <T>(
    endpoint: string,
    body?: any,
    options?: FetchOptions
  ) => {
    const isFormData = body instanceof FormData;
    return fetchData<T>(endpoint, {
      ...options,
      method: 'PATCH' as const,
      body: isFormData ? body : (body ? JSON.stringify(body) : undefined)
    })
  }

  // DELETE request
  const del = async <T>(endpoint: string, options?: FetchOptions) => {
    return fetchData<T>(endpoint, { ...options, method: 'DELETE' as const })
  }

  return {
    get,
    post,
    put,
    patch,
    del,
    fetchData
  }
}
