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
export async function processDocuments({ municipio, hoja, principal, inventario, checklist, carpetasZip }) {
  const fd = new FormData()
  fd.append('municipio', municipio)
  fd.append('hoja', hoja || 'DRI III')
  fd.append('principal', principal)
  fd.append('inventario', inventario)
  fd.append('checklist', checklist)
  fd.append('carpetas', carpetasZip)

  const { data } = await api.post('/process', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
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
