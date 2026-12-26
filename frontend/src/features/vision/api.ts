import { apiRequest } from '@/lib/apiClient'

export interface Vision {
  boardImageFileId: string | null
}

export const visionApi = {
  get: () => apiRequest<Vision>('/vision'),
  setBoardImage: (fileId: string | null) =>
    apiRequest<void>('/vision/board-image', { method: 'PUT', body: JSON.stringify({ fileId }) }),
}
