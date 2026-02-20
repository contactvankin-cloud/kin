
export enum BackgroundType {
  GRAY_WOOD = 'gray_wood',
  GRAY_CARPET = 'gray_carpet'
}

export interface GenerationState {
  isLoading: boolean;
  error: string | null;
  resultUrl: string | null;
  statusMessage: string;
}

export interface AppState {
  selectedFile: File | null;
  previewUrl: string | null;
  background: BackgroundType;
}
