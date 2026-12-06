const MAX_FILE_BYTES = 5 * 1024 * 1024
const TARGET_DIMENSION = 240

/**
 * Validates and downscales an optional profile photograph into a compact JPEG Data URL
 * so demo profiles fit comfortably inside browser localStorage quotas.
 */
export async function processProfilePhotoFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).')
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error('Profile photo must be smaller than 5 MB.')
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Could not read the selected image.'))
      }
    }
    reader.onerror = () => reject(new Error('Failed to load the selected image.'))
    reader.readAsDataURL(file)
  })

  return await new Promise<string>((resolve) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(TARGET_DIMENSION / img.width, TARGET_DIMENSION / img.height, 1)
      const width = Math.max(1, Math.round(img.width * scale))
      const height = Math.max(1, Math.round(img.height * scale))
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(rawDataUrl)
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => resolve(rawDataUrl)
    img.src = rawDataUrl
  })
}
