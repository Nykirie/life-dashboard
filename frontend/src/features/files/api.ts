import { ApiError, apiRequest } from '@/lib/apiClient'

export const IMAGE_TYPES = 'image/jpeg,image/png,image/webp'
const MAX_BYTES = 10 * 1024 * 1024

export const fileUrl = (id: string) => `/api/v1/files/${id}`

export const filesApi = {
  /** Uploads an image and returns its id. The size is checked first, because a server cuts a too big upload off. */
  uploadImage: async (file: File): Promise<string> => {
    if (file.size > MAX_BYTES) throw new ApiError(413, 'file.tooLarge')
    const body = new FormData()
    body.append('file', file)
    const stored = await apiRequest<{ id: string }>('/files', { method: 'POST', body })
    return stored.id
  },
}

/** The image of a form: the id of a stored one, a new file that is not uploaded yet, or nothing. */
export type PickedImage = string | File | null

/** Uploads a newly picked file; call it when the form is saved, so cancelling leaves nothing behind. */
export const storeImage = (image: PickedImage): Promise<string | null> =>
  image instanceof File ? filesApi.uploadImage(image) : Promise.resolve(image)
