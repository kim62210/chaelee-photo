import { apiClient } from './apiClient';

export interface PresetPayload {
  type: 'filter' | 'text';
  name: string;
  data: Record<string, unknown>;
}

export function listPresets(type: PresetPayload['type']) {
  return apiClient.get<PresetPayload[]>(`/api/v1/presets?type=${type}`);
}

export function createPreset(payload: PresetPayload) {
  return apiClient.post<PresetPayload>('/api/v1/presets', payload);
}

export function updatePreset(id: string, payload: Partial<PresetPayload>) {
  return apiClient.patch<PresetPayload>(`/api/v1/presets/${id}`, payload);
}

export function deletePreset(id: string) {
  return apiClient.delete<null>(`/api/v1/presets/${id}`);
}
