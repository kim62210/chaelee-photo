export type PresetType = 'filter' | 'text';

export type PresetRecord = {
  id: string;
  userId: string;
  type: PresetType;
  name: string;
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

export type CreatePresetRequest = {
  type: PresetType;
  name: string;
  data: Record<string, unknown>;
};
