import { IMAGE_CONFIG, IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import { Provider } from '@angular/core';
import { IMAGE_MANIFEST } from './image-manifest';

/**
 * Loader do NgOptimizedImage para as imagens geradas por `npm run images`.
 * `ngSrc="olhar"` → `/img/olhar-<largura>.webp`, sempre com uma largura que existe.
 */
export function localImageLoader({ src, width }: ImageLoaderConfig): string {
  const entry = (IMAGE_MANIFEST as Record<string, { widths: readonly number[] } | undefined>)[src];
  if (!entry) return src;
  const widths = entry.widths;
  const target = width ?? widths[widths.length - 1];
  const chosen = widths.find((w) => w >= target) ?? widths[widths.length - 1];
  return `/img/${src}-${chosen}.webp`;
}

export const IMAGE_PROVIDERS: Provider[] = [
  { provide: IMAGE_LOADER, useValue: localImageLoader },
  {
    provide: IMAGE_CONFIG,
    useValue: {
      breakpoints: [480, 768, 1080, 1440, 1920],
      placeholderResolution: 24,
      disableImageSizeWarning: true,
      disableImageLazyLoadWarning: false,
    },
  },
];
