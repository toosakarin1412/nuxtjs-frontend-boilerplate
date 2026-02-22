// composables/useDataMutation.ts
// For create, update, delete operations
/* eslint-disable @typescript-eslint/no-explicit-any */
export const useDataMutation = <T, TBody = any>(options?: {
  onSuccess?: (data: T) => void;
  onError?: (error: any) => void;
}) => {
  const api = useApi();
  const loading = ref(false);
  const error = ref<any>(null);
  const data = ref<T | null>(null);

  const mutate = async (
    endpoint: string,
    method: "POST" | "PUT" | "PATCH" | "DELETE",
    body?: TBody | Partial<TBody>,
  ) => {
    loading.value = true;
    error.value = null;

    let result;
    switch (method) {
      case "POST":
        result = await api.post<T>(endpoint, body);
        break;
      case "PUT":
        result = await api.put<T>(endpoint, body);
        break;
      case "PATCH":
        result = await api.patch<T>(endpoint, body);
        break;
      case "DELETE":
        result = await api.del<T>(endpoint);
        break;
    }

    loading.value = false;

    if (result.error) {
      error.value = result.error;
      options?.onError?.(result.error);
    } else {
      data.value = result.data;
      options?.onSuccess?.(result.data as T);
    }

    return result;
  };

  const create = (endpoint: string, body: TBody) =>
    mutate(endpoint, "POST", body);

  const update = (endpoint: string, body: TBody) =>
    mutate(endpoint, "PUT", body);

  const partialUpdate = (endpoint: string, body: Partial<TBody>) =>
    mutate(endpoint, "PATCH", body);

  const remove = (endpoint: string) => mutate(endpoint, "DELETE");

  return {
    data,
    loading,
    error,
    mutate,
    create,
    update,
    partialUpdate,
    remove,
  };
};

// HOW TO USE THIS COMPOSSABLE
// Creating/Updating data
// const { create, update, remove, loading: mutating } = useDataMutation<Application>({
//   onSuccess: (data) => {
//     toast.add({
//       title: 'Success',
//       description: 'Application saved successfully',
//       color: 'green',
//     });
//     refresh(); // Refresh the list
//   },
// });

// // Create new application
// const handleCreate = async (formData: any) => {
//   await create('/applications', formData);
// };

// // Update existing application
// const handleUpdate = async (id: string, formData: any) => {
//   await update(`/applications/${id}`, formData);
// };

// // Delete application
// const handleDelete = async (id: string) => {
//   await remove(`/applications/${id}`);
// };
