import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 600000, // 10 min for large ZIPs
})

/**
 * Send all files + municipio for processing.
 * @param {Object} params
 * @param {string} params.municipio
 * @param {File}   params.principal
 * @param {File}   params.inventario
 * @param {File}   params.checklist
 * @param {File}   params.carpetasZip
 * @returns {Promise}
 */
export async function processDocuments({ municipio, hoja, entrega, jobId, principal, inventario, checklist, carpetasZip }) {
  const fd = new FormData()
  fd.append('municipio', municipio)
  fd.append('hoja', hoja || 'DRI III')
  fd.append('entrega', entrega ?? '')
  fd.append('job_id', jobId || '')
  fd.append('principal', principal)
  fd.append('inventario', inventario)
  fd.append('checklist', checklist)
  fd.append('carpetas', carpetasZip)

  const { data } = await api.post('/process', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
    // A whole entrega (GBs of PDFs) can take well over 10 min; progress is polled apart.
    timeout: 0,
  })
  return data
}

/**
 * Batch mode: one compressed file with every municipio folder of an entrega.
 * @param {Object} params
 * @param {File}   params.principal
 * @param {File}   params.carpetasZip  ZIP named e.g. "ENTREGA 9.zip"
 * @param {number|string} [params.entrega]  overrides the number in the ZIP name
 */
export async function processBatch({ hoja, entrega, jobId, principal, carpetasZip }) {
  const fd = new FormData()
  fd.append('hoja', hoja || 'DRI III')
  fd.append('entrega', entrega ?? '')
  fd.append('job_id', jobId || '')
  fd.append('principal', principal)
  fd.append('carpetas', carpetasZip)

  const { data } = await api.post('/process-batch', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
    // A whole entrega (GBs of PDFs) can take well over 10 min; progress is polled apart.
    timeout: 0,
  })
  return data
}

/**
 * Live progress of a running job (percentage + current phase).
 */
export async function fetchProgress(jobId) {
  const { data } = await api.get(`/progress/${jobId}`, { timeout: 15000 })
  return data
}

/** Random id used to correlate the upload with its progress. */
export function newJobId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID().replace(/-/g, '')
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Read the entregas (and municipios) available inside a Base Principal.
 */
export async function fetchEntregas(principal, municipio = '') {
  const fd = new FormData()
  fd.append('principal', principal)
  fd.append('municipio', municipio)

  const { data } = await api.post('/entregas', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 180000,
  })
  return data
}

/**
 * Rótulos: read the resolutions of every participant folder.
 * @param {Object} params
 * @param {Array}  params.carpetas  [{id, carpeta, vacia, files: [index]}]
 * @param {File[]} params.files     candidate PDFs, referenced by index from carpetas
 */
export async function scanRotulos({ carpetas, files, jobId, onUploadProgress }) {
  const fd = new FormData()
  fd.append('manifest', JSON.stringify({ carpetas }))
  files.forEach((f, i) => fd.append(`f${i}`, f))
  const { data } = await api.post('/rotulos/scan', fd, {
    params: { job_id: jobId },
    timeout: 0,
    onUploadProgress,
  })
  return data
}

/** One replacement resolution uploaded from the review screen. */
export async function parseRotulo(file, carpeta) {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('carpeta', carpeta)
  const { data } = await api.post('/rotulos/parse', fd, { timeout: 180000 })
  return data
}

/** Reviewed labels -> file blob. formato: 'xlsx' | 'pdf' */
export async function exportRotulos(formato, nombre, items) {
  const { data } = await api.post(`/rotulos/export/${formato}`, { nombre, items }, { responseType: 'blob', timeout: 180000 })
  return data
}

export async function checkHealth() {
  const { data } = await api.get('/health')
  return data
}

/**
 * Full download URL (relative — works behind proxy).
 */
export function downloadUrl(path) {
  return path // already starts with /api/download/...
}

export default api
