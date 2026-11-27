/**
 * Reads a folder chosen in the browser into a tree { name, files: File[], dirs: Node[] }
 * and turns it into the participant folders the Rótulos module needs.
 *
 *   ENTREGA DE TITULOS / DORA / BALDIOS / ANA LIGIA GUTIERREZ GUTIERREZ_EL CERAL / *.pdf
 *                        └ responsable └ categoría └ carpeta de participante (hoja del árbol)
 */

const JUNK = /^(\.|~\$)|^(thumbs\.db|desktop\.ini)$/i

const node = (name) => ({ name, files: [], dirs: [] })

/** File System Access API (Chrome / Edge). Sees empty folders. */
export async function fromDirectoryHandle(handle) {
  const n = node(handle.name)
  for await (const entry of handle.values()) {
    if (JUNK.test(entry.name)) continue
    if (entry.kind === 'directory') n.dirs.push(await fromDirectoryHandle(entry))
    else n.files.push(await entry.getFile())
  }
  return n
}

/** Drag and drop (webkitGetAsEntry). Sees empty folders. */
export async function fromEntry(entry) {
  const n = node(entry.name)
  const reader = entry.createReader()
  // readEntries returns at most ~100 entries per call: keep reading until empty
  for (;;) {
    const batch = await new Promise((res, rej) => reader.readEntries(res, rej))
    if (!batch.length) break
    for (const e of batch) {
      if (JUNK.test(e.name)) continue
      if (e.isDirectory) n.dirs.push(await fromEntry(e))
      else n.files.push(await new Promise((res, rej) => e.file(res, rej)))
    }
  }
  return n
}

/** <input webkitdirectory> fallback. Empty folders never reach the browser. */
export function fromFileList(fileList) {
  let root = null
  for (const f of fileList) {
    const parts = (f.webkitRelativePath || f.name).split('/')
    if (JUNK.test(parts[parts.length - 1])) continue
    root ??= node(parts[0])
    let cur = root
    for (const dir of parts.slice(1, -1)) {
      let next = cur.dirs.find((d) => d.name === dir)
      if (!next) cur.dirs.push((next = node(dir)))
      cur = next
    }
    cur.files.push(f)
  }
  return root
}

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()

/** Resolutions are told apart by content on the server; planos and copias exentas are never sent. */
export function isCandidatePdf(name) {
  const n = norm(name)
  return n.endsWith('.PDF') && !n.includes('PLANO') && !n.includes('COPIA EXENTA')
}

/**
 * Participant folders = folders without subfolders. Categoría = parent folder, responsable = grandparent.
 * Returns [{ id, carpeta, categoria, responsable, vacia, pdfs: File[] }] in folder order.
 */
export function collectCarpetas(root) {
  const out = []
  const walk = (n, parents) => {
    if (n.dirs.length === 0 && (parents.length || n.files.length)) {
      const parent = parents[parents.length - 1]
      out.push({
        id: String(out.length),
        carpeta: n.name,
        categoria: parent?.name || n.name,
        responsable: parents.length >= 2 ? parents[parents.length - 2].name : '',
        vacia: n.files.length === 0,
        pdfs: n.files.filter((f) => isCandidatePdf(f.name)),
      })
      return
    }
    const sorted = [...n.dirs].sort((a, b) => a.name.localeCompare(b.name, 'es'))
    for (const d of sorted) walk(d, [...parents, n])
  }
  if (root) walk(root, [])
  return out
}
