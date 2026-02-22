/* eslint-disable @typescript-eslint/no-explicit-any */

// composables/useDataFetch.ts
// More advanced composable with loading states and reactive data
export const useDataFetch = <T>(
  endpoint: string,
  options?: {
    immediate?: boolean;
    onSuccess?: (data: T) => void;
    onError?: (error: any) => void;
  },
) => {
  const api = useApi();
  const data = ref<T | null>(null);
  const loading = ref(false);
  const error = ref<any>(null);

  const execute = async (customEndpoint?: string) => {
    loading.value = true;
    error.value = null;

    const { data: responseData, error: responseError } = await api.get<T>(
      customEndpoint || endpoint,
    );

    loading.value = false;

    if (responseError) {
      error.value = responseError;
      options?.onError?.(responseError);
    } else {
      data.value = responseData;
      options?.onSuccess?.(responseData as T);
    }

    return { data: responseData, error: responseError };
  };

  const refresh = () => execute();

  // Execute immediately if specified
  if (options?.immediate !== false) {
    execute();
  }

  return {
    data,
    loading,
    error,
    execute,
    refresh,
  };
};

// HOW TO USE THIS COMPOSSABLE
// Fetching data
// const { data: applications, loading, error, refresh } = useDataFetch<Application[]>(
//   '/applications',
//   {
//     immediate: true,
//     onSuccess: (data) => {
//       console.log('Applications loaded:', data);
//     },
//   }
// );
