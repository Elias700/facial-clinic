/**
 * Casos de antes e depois — finalidade EXCLUSIVAMENTE educativa
 * (Resolução CFM nº 2.336/2023; AGENTS.md §6).
 *
 * A seção só aparece quando `CASES_CONFIG.enabled` é true E cada caso tem
 * `consentConfirmed: true` e `enabled: true`. Antes de ativar, confirme:
 *  - casos da própria Drª. Thássia Feitosa;
 *  - termo de autorização de uso de imagem assinado por cada paciente;
 *  - fotos sem edição, filtro, retoque ou IA, com mesma luz, ângulo e expressão;
 *  - indicação e tempo após a cirurgia de cada caso.
 *
 * Imagens: public/casos/<slug>-antes.webp e public/casos/<slug>-depois.webp,
 * com o MESMO tamanho.
 *
 * ⚠️ As duas montagens de antes/depois em public/ (arte de Instagram) NÃO atendem
 * aos requisitos (luz e fundo diferentes, selo e etiqueta sobrepostos) e não são usadas.
 */
export interface BeforeAfterCase {
  slug: string;
  consentConfirmed: boolean;
  enabled: boolean;
  /** Ex.: 'Blefaroplastia superior: excesso de pele nas pálpebras superiores' */
  indication: string;
  /** Ex.: '6 meses após a cirurgia' */
  timeAfterSurgery: string;
  caption: string;
  altBefore: string;
  altAfter: string;
  width: number;
  height: number;
}

export const CASES_CONFIG = {
  enabled: false, // TODO: só ligar após confirmar TODOS os requisitos acima
  disclaimer:
    'Imagens com finalidade educativa, publicadas com autorização das pacientes. As evoluções variam de pessoa para pessoa e podem ser satisfatórias ou não. Toda cirurgia tem riscos e possíveis complicações, explicados na consulta de avaliação.',
};

export const CASES: readonly BeforeAfterCase[] = [];

export function publishedCases(): readonly BeforeAfterCase[] {
  if (!CASES_CONFIG.enabled) return [];
  return CASES.filter((c) => c.consentConfirmed && c.enabled);
}
