/**
 * Gera as imagens otimizadas do site a partir dos originais em public/.
 *
 *   npm run images
 *
 * - Recorta as artes de Instagram para remover o texto embutido.
 * - Gera WebP em larguras responsivas (public/img/<nome>-<largura>.webp).
 * - Gera o logo com fundo transparente (dourado e versão escura), favicons e og-image
 *   (em public/img/; os originais .png/.jpg da raiz de public/ ficam fora do build).
 * - Escreve o manifesto usado pelo loader do NgOptimizedImage
 *   (src/app/core/images/image-manifest.ts).
 *
 * Dependência: sharp (devDependency). Só roda em desenvolvimento, nunca no bundle.
 */
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUB = path.join(ROOT, 'public');
const OUT = path.join(PUB, 'img');
const BREAKPOINTS = [480, 768, 1080, 1440, 1920];
const NIGHT = { r: 0x14, g: 0x11, b: 0x0f };
const COCOA = { r: 0x2b, g: 0x21, b: 0x1c };

/** Fotos de conteúdo: origem, recorte opcional e qualidade. */
const PHOTOS = [
  {
    name: 'olhar',
    // Rosto frontal; recorte acima do texto "Pálpebra superior ou inferior?" e abaixo do selo.
    src: 'Clínica Facial_ Pálpebra Superior ou Inferior_.png',
    crop: { left: 0, top: 150, width: 1128, height: 850 },
  },
  {
    name: 'avaliacao',
    src: 'Avaliação Estética da Região dos Olhos.png',
  },
  {
    name: 'perfil',
    // Perfil com avaliação da pálpebra superior; recorte acima do texto "Isso não é apenas ESTÉTICA".
    src: 'Clínica Facial_ Beleza e Estética.png',
    crop: { left: 0, top: 170, width: 1128, height: 740 },
  },
  {
    name: 'dra-thassia',
    // TODO: substituir pelo original em alta resolução (atual: 480×853).
    src: 'dra.thássia.png',
  },
];

async function photos() {
  const manifest = {};
  for (const photo of PHOTOS) {
    let base = sharp(path.join(PUB, photo.src));
    if (photo.crop) base = base.extract(photo.crop);
    const buffer = await base.toBuffer();
    const meta = await sharp(buffer).metadata();
    const widths = BREAKPOINTS.filter((w) => w < meta.width);
    widths.push(Math.min(meta.width, BREAKPOINTS.at(-1)));
    const unique = [...new Set(widths)].sort((a, b) => a - b);
    for (const w of unique) {
      await sharp(buffer)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 78, effort: 6 })
        .toFile(path.join(OUT, `${photo.name}-${w}.webp`));
    }
    manifest[photo.name] = {
      widths: unique,
      width: meta.width,
      height: meta.height,
    };
    console.log(`✓ ${photo.name}: ${unique.join(', ')} (${meta.width}×${meta.height})`);
  }
  return manifest;
}

/**
 * O logo original é dourado sobre preto. Converte a luminância em alfa
 * (preto → transparente) e recupera a cor, gerando um PNG transparente.
 */
async function alphaFromBlack(input, tint) {
  const { data, info } = await sharp(input)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const a = Math.max(r, g, b);
    if (a < 12) continue;
    if (tint) {
      out[j] = tint.r; out[j + 1] = tint.g; out[j + 2] = tint.b;
    } else {
      out[j] = Math.min(255, Math.round((r * 255) / a));
      out[j + 1] = Math.min(255, Math.round((g * 255) / a));
      out[j + 2] = Math.min(255, Math.round((b * 255) / a));
    }
    out[j + 3] = a;
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
}

async function logos() {
  const logo = path.join(PUB, 'logo.png');
  const markCrop = { left: 38, top: 10, width: 64, height: 88 };
  const markBuffer = await sharp(logo).extract(markCrop).toBuffer();

  await (await alphaFromBlack(logo)).png().toFile(path.join(OUT, 'logo-gold.png'));
  await (await alphaFromBlack(markBuffer)).png().toFile(path.join(OUT, 'mark-gold.png'));
  await (await alphaFromBlack(markBuffer, COCOA)).png().toFile(path.join(OUT, 'mark-cocoa.png'));

  // Ícones: marca dourada centralizada sobre o tom "noite".
  const goldMark = await (await alphaFromBlack(markBuffer)).png().toBuffer();
  const icon = async (size, file, pad = 0.16) => {
    const inner = Math.round(size * (1 - pad * 2));
    const mark = await sharp(goldMark)
      .resize({ height: inner, width: inner, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .toBuffer();
    await sharp({ create: { width: size, height: size, channels: 4, background: { ...NIGHT, alpha: 1 } } })
      .composite([{ input: mark, gravity: 'center' }])
      .png()
      .toFile(path.join(OUT, file));
  };
  await icon(32, 'favicon-32.png', 0.08);
  await icon(180, 'apple-touch-icon.png');
  await icon(192, 'icon-192.png');
  await icon(512, 'icon-512.png');
  await icon(512, 'icon-maskable-512.png', 0.26);

  // favicon.ico com um PNG 32×32 embutido (formato aceito por todos os navegadores atuais).
  const png32 = await sharp(path.join(OUT, 'favicon-32.png')).toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(32, 6);
  header.writeUInt8(32, 7);
  header.writeUInt8(0, 8);
  header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png32.length, 14);
  header.writeUInt32LE(22, 18);
  await writeFile(path.join(PUB, 'favicon.ico'), Buffer.concat([header, png32]));
  console.log('✓ logos e favicons');
}

async function ogImage() {
  const hero = await sharp(path.join(PUB, 'Clínica Facial_ Pálpebra Superior ou Inferior_.png'))
    .extract({ left: 0, top: 260, width: 1128, height: 592 })
    .resize(1200, 630, { fit: 'cover' })
    .modulate({ brightness: 0.82 })
    .toBuffer();
  const logo = await (await alphaFromBlack(path.join(PUB, 'logo.png'))).png().toBuffer();
  const badge = await sharp({
    create: { width: 190, height: 190, channels: 4, background: { ...NIGHT, alpha: 0.78 } },
  })
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toBuffer();
  await sharp(hero)
    .composite([{ input: badge, left: 1200 - 190 - 40, top: 630 - 190 - 40 }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(OUT, 'og-image.jpg'));
  console.log('✓ og-image.jpg (1200×630)');
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const manifest = await photos();
  await logos();
  await ogImage();
  const ts = `// Arquivo gerado por scripts/optimize-images.mjs. Não edite à mão.\n` +
    `export const IMAGE_MANIFEST = ${JSON.stringify(manifest, null, 2)} as const satisfies Record<string, { widths: readonly number[]; width: number; height: number }>;\n\n` +
    `export type ImageName = keyof typeof IMAGE_MANIFEST;\n`;
  await mkdir(path.join(ROOT, 'src/app/core/images'), { recursive: true });
  await writeFile(path.join(ROOT, 'src/app/core/images/image-manifest.ts'), ts);
  console.log('✓ manifesto escrito');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
