# Facial Clinic Salvador — landing page

Landing page de blefaroplastia da Facial Clinic Salvador (Drª. Thássia Feitosa — CRM-BA 35888 — RQE 29949).
Angular 21 com componentes standalone, signals, SSR/prerender estático, GSAP + ScrollTrigger + SplitText + Lenis.

**Antes de qualquer alteração, leia o [AGENTS.md](AGENTS.md)**, em especial a seção 6 (ética médica / CFM).

## Comandos

```bash
npm start            # desenvolvimento em http://localhost:4200
npm run build        # build de produção + prerender → dist/facial-clinic/browser (HTML estático)
npm run serve:dist   # serve o build localmente
npm run images       # regenera as imagens otimizadas a partir dos originais em public/
```

O build gera **HTML estático** (`outputMode: "static"`). Pode ser hospedado em qualquer host estático (Netlify, Vercel, Cloudflare Pages, S3 etc.), com compressão gzip/brotli ligada.

## Onde editar

| O quê | Onde |
|---|---|
| **Número do WhatsApp** | `src/app/core/data/site-content.ts` → `WHATSAPP.number` (só dígitos, com DDI e DDD) |
| Endereço, horário, Instagram, especialidade, formação, domínio | `src/app/core/data/site-content.ts` (campos `null` / `TODO`) |
| Textos educativos e FAQ | `src/app/core/data/site-content.ts` (marcados `TODO: revisão médica`) |
| Casos de antes e depois | `src/app/core/data/cases.ts` (desligado até cumprir o AGENTS.md §6) |
| Cores, tipografia, espaçamentos, easings | `src/styles/_tokens.scss` |
| Animações (diretivas) | `src/app/core/animations/` · análise do clone em `docs/clone-analysis.md` |
| Domínio no sitemap/robots | `public/sitemap.xml`, `public/robots.txt` |

## Imagens

1. Coloque o original em `public/` (os `.png`/`.jpg`/`.mp4` da raiz de `public/` **não** vão para o build).
2. Registre-o em `scripts/optimize-images.mjs` (`PHOTOS`), com recorte se precisar.
3. Rode `npm run images`: o script gera WebP responsivos em `public/img/` e o manifesto usado pelo `NgOptimizedImage`.

`src/clone/` é **só referência** e fica fora do build (`tsconfig.app.json` → `exclude`).
