export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isApiResponse<T>(value: unknown): value is ApiResponse<T> {
  return (
    isObject(value) &&
    'success' in value &&
    'data' in value &&
    typeof value['success'] === 'boolean'
  );
}

export function unwrapApiResponse<T>(response: unknown): T {
  if (isApiResponse<T>(response)) {
    return response.data;
  }

  return response as T;
}