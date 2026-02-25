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
      // If we get a 401, check if the token is actually invalid, and attempt a refresh
      if (errStatus === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/refresh') {
        const auth = useAuth()
        console.log('401 Unauthorized detected, attempting to refresh token...')
        
        // Attempt to refresh the token
        const refreshSuccess = await auth.refreshToken()
        
        if (refreshSuccess) {
          console.log('Token refreshed successfully, retrying original request...')
          // Retry the original request with the *new* token
          // We need to re-fetch the token because useAuth might have updated the cookie/state
          const newToken = useState<string | null>('access_token').value
          
          try {
            const isFormData = options?.body instanceof FormData;
            const retryResponse = await $fetch<ApiResponse<T>>(
              `${config.public.apiBaseUrl}${endpoint}`,
              {
                ...options,
                headers: {
                  ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
                  ...options?.headers,
                  Authorization: `Bearer ${newToken}` // Override with new token
                }
              }
            )
            
            return {
              data: retryResponse.data,
              error: null,
              message: retryResponse.message,
              statusCode: retryResponse.statusCode
            }
          } catch (retryErr: any) {
             console.error('Retry failed after refresh:', retryErr)
             // Retry also failed, likely another issue (e.g. 403 Forbidden on the retry)
             // We'll let it fall through to return the error
          }
        } else {
          console.warn('Token refresh failed. Logging out.')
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
