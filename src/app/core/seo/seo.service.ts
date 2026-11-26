import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { SITE } from '../data/site-content';

export interface PageSeo {
  title: string;
  description: string;
  path: string;
  robots?: string;
}

/** Title, description, canonical, robots, Open Graph e Twitter Card. Roda no prerender. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  /** URL absoluta quando SITE.url estiver configurado (TODO); senão, caminho relativo. */
  absolute(path: string): string {
    return SITE.url ? `${SITE.url}${path}` : path;
  }

  apply(page: PageSeo): void {
    const url = this.absolute(page.path);
    const image = this.absolute(SITE.ogImage);

    this.title.setTitle(page.title);
    const tags: { name?: string; property?: string; content: string }[] = [
      { name: 'description', content: page.description },
      { name: 'robots', content: page.robots ?? 'index, follow, max-image-preview:large' },
      { name: 'theme-color', content: SITE.themeColor },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: SITE.locale },
      { property: 'og:site_name', content: SITE.name },
      { property: 'og:title', content: page.title },
      { property: 'og:description', content: page.description },
      { property: 'og:image', content: image },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'Olhar sereno — Facial Clinic Salvador' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: page.title },
      { name: 'twitter:description', content: page.description },
      { name: 'twitter:image', content: image },
    ];
    if (SITE.url) tags.push({ property: 'og:url', content: url });

    for (const tag of tags) {
      const selector = tag.name ? `name="${tag.name}"` : `property="${tag.property}"`;
      this.meta.updateTag(tag as never, selector);
    }

    this.setCanonical(SITE.url ? url : null);
  }

  private setCanonical(href: string | null): void {
    const head = this.document.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!href) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    link.setAttribute('href', href);
  }
}
