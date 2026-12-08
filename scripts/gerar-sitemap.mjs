// Gera sitemap.xml com a página da loja e uma página por arte (?arte=<id>).
// Lê a coleção pública "produtos" do Firestore pela API REST (a mesma leitura
// que a vitrine faz). Roda no GitHub Actions (Node 20, sem dependências).
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const LOJA = 'https://genesisgns91.github.io/Almatie/'
const cfg = readFileSync(new URL('../firebase-config.js', import.meta.url), 'utf8')
const apiKey = cfg.match(/apiKey:\s*"([^"]+)"/)[1]
const projeto = cfg.match(/projectId:\s*"([^"]+)"/)[1]

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]))
const imagem = (url) => /res\.cloudinary\.com\/[^/]+\/image\/upload\/v\d+\//.test(url)
  ? url.replace('/upload/', '/upload/f_jpg,q_auto,w_1200/')
  : url

async function listarProdutos() {
  const docs = []
  let pagina = ''
  do {
    const u = new URL(`https://firestore.googleapis.com/v1/projects/${projeto}/databases/(default)/documents/produtos`)
    u.searchParams.set('key', apiKey)
    u.searchParams.set('pageSize', '300')
    for (const f of ['titulo', 'imagens']) u.searchParams.append('mask.fieldPaths', f)
    if (pagina) u.searchParams.set('pageToken', pagina)
    const r = await fetch(u)
    if (!r.ok) throw new Error(`Firestore respondeu ${r.status}: ${await r.text()}`)
    const j = await r.json()
    docs.push(...(j.documents || []))
    pagina = j.nextPageToken || ''
  } while (pagina)
  return docs
}

const docs = await listarProdutos()
const hoje = new Date().toISOString().slice(0, 10)
const linhas = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  `  <url><loc>${LOJA}</loc><lastmod>${hoje}</lastmod></url>`,
]
for (const d of docs) {
  const id = d.name.split('/').pop()
  const f = d.fields || {}
  const titulo = f.titulo?.stringValue || ''
  const imgs = (f.imagens?.arrayValue?.values || []).map((v) => v.stringValue).filter(Boolean).slice(0, 5)
  const lastmod = (d.updateTime || '').slice(0, 10)
  linhas.push(`  <url><loc>${esc(`${LOJA}?arte=${encodeURIComponent(id)}`)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}`)
  for (const im of imgs) linhas.push(`    <image:image><image:loc>${esc(imagem(im))}</image:loc>${titulo ? `<image:title>${esc(titulo)}</image:title>` : ''}</image:image>`)
  linhas.push('  </url>')
}
linhas.push('</urlset>', '')
const xml = linhas.join('\n')

// a data da página inicial muda todo dia; só grava se o resto mudou
const semData = (x) => x.replace(/(<loc>[^<]+\/Almatie\/<\/loc><lastmod>)[^<]+/, '$1')
const anterior = existsSync('sitemap.xml') ? readFileSync('sitemap.xml', 'utf8') : ''
if (semData(anterior) !== semData(xml)) {
  writeFileSync('sitemap.xml', xml)
  console.log(`sitemap.xml atualizado: ${docs.length} artes`)
} else {
  console.log(`sitemap.xml sem mudanças (${docs.length} artes)`)
}
