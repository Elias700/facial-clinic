// Arquivo gerado por scripts/optimize-images.mjs. Não edite à mão.
export const IMAGE_MANIFEST = {
  "olhar": {
    "widths": [
      480,
      768,
      1080,
      1128
    ],
    "width": 1128,
    "height": 850
  },
  "avaliacao": {
    "widths": [
      480,
      768,
      1080,
      1440,
      1536
    ],
    "width": 1536,
    "height": 1024
  },
  "perfil": {
    "widths": [
      480,
      768,
      1080,
      1128
    ],
    "width": 1128,
    "height": 740
  },
  "dra-thassia": {
    "widths": [
      480
    ],
    "width": 480,
    "height": 853
  }
} as const satisfies Record<string, { widths: readonly number[]; width: number; height: number }>;

export type ImageName = keyof typeof IMAGE_MANIFEST;
