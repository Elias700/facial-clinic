import { RenderMode, ServerRoute } from '@angular/ssr';

/** Tudo pré-renderizado em HTML estático (SEO; AGENTS.md §2). */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'privacidade', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Prerender },
];
