import { apiRequest } from '@/lib/apiClient'

export interface VisionItem {
  id: string
  groupTitle: string | null
  text: string
  done: boolean
}
export type VisionItemInput = Omit<VisionItem, 'id'>

export interface VisionSection {
  id: string
  title: string
  imageFileId: string | null
  items: VisionItem[]
}
export type VisionSectionInput = Pick<VisionSection, 'title' | 'imageFileId'>

export interface Vision {
  boardImageFileId: string | null
  sections: VisionSection[]
}

const send = <T>(method: string, path: string, value?: unknown) =>
  apiRequest<T>(`/vision${path}`, {
    method,
    body: value === undefined ? undefined : JSON.stringify(value),
  })

export const visionApi = {
  get: () => apiRequest<Vision>('/vision'),
  setBoardImage: (fileId: string | null) => send<void>('PUT', '/board-image', { fileId }),
  createSection: (input: VisionSectionInput) => send<VisionSection>('POST', '/sections', input),
  saveSection: (id: string, input: VisionSectionInput) =>
    send<VisionSection>('PUT', `/sections/${id}`, input),
  removeSection: (id: string) => send<void>('DELETE', `/sections/${id}`),
  reorderSections: (ids: string[]) => send<void>('PUT', '/sections/order', { ids }),
  createItem: (sectionId: string, input: VisionItemInput) =>
    send<VisionItem>('POST', `/sections/${sectionId}/items`, input),
  saveItem: (id: string, input: VisionItemInput) => send<VisionItem>('PUT', `/items/${id}`, input),
  removeItem: (id: string) => send<void>('DELETE', `/items/${id}`),
}
