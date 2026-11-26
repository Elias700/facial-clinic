/**
 * Conteúdo e dados reais do site. FONTE ÚNICA. Componentes nunca escrevem
 * esses dados direto no template.
 *
 * Regras (AGENTS.md §6): nada de inventar especialidade, formação, endereço,
 * telefone, horário, técnicas, tempos de recuperação, anestesia ou valores.
 * Campo sem dado real = `null` (o template esconde o bloco e o JSON-LD omite o campo).
 *
 * Textos educativos marcados com `TODO: revisão médica` precisam ser revisados
 * pela Drª. Thássia antes da publicação.
 */

// ───────────────────────── WhatsApp ─────────────────────────

export const WHATSAPP = {
  number: '', // TODO: número com DDI e DDD, só dígitos. Ex.: '5571999999999'
  message:
    'Olá! Vim pelo site da Facial Clinic Salvador e gostaria de agendar uma avaliação para blefaroplastia.',
};

// ───────────────────────── Site ─────────────────────────

export const SITE = {
  /** TODO: domínio de produção, sem barra final. Ex.: 'https://www.facialclinicsalvador.com.br' */
  url: '' as string,
  name: 'Facial Clinic Salvador',
  slogan: 'A transformação começa no olhar',
  /** Substitui "Especialistas em Blefaroplastia" (ver AGENTS.md §6). TODO: confirmar com a clínica. */
  tagline: 'Clínica dedicada à blefaroplastia',
  title: 'Blefaroplastia em Salvador | Facial Clinic Salvador',
  description:
    'Blefaroplastia em Salvador com a Drª. Thássia Feitosa (CRM-BA 35888, RQE 29949). Entenda o procedimento, a recuperação e agende sua avaliação pelo WhatsApp.',
  locale: 'pt_BR',
  themeColor: '#14110f',
  ogImage: '/img/og-image.jpg',
};

// ───────────────────────── Médica ─────────────────────────

export const DOCTOR = {
  name: 'Drª. Thássia Feitosa',
  shortName: 'Drª. Thássia',
  profession: 'Médica',
  crm: 'CRM-BA 35888',
  rqe: 'RQE 29949',
  /** TODO: especialidade registrada no RQE 29949 (ex.: 'Cirurgia Plástica' ou 'Oftalmologia'). */
  specialty: null as string | null,
  /** TODO: formação, residência e títulos (somente dados reais, fornecidos pela médica). */
  education: [] as readonly string[],
  /** TODO: Instagram pessoal, se houver. */
  instagram: null as string | null,
};

/** "Drª. Thássia Feitosa — Médica — CRM-BA 35888 — [Especialidade] RQE 29949" */
export function doctorIdentification(): string {
  const rqe = DOCTOR.specialty ? `${DOCTOR.specialty} ${DOCTOR.rqe}` : DOCTOR.rqe;
  return `${DOCTOR.name} — ${DOCTOR.profession} — ${DOCTOR.crm} — ${rqe}`;
}

// ───────────────────────── Clínica ─────────────────────────

export interface Address {
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
  postalCode: string;
}

export const CLINIC = {
  name: 'Facial Clinic Salvador',
  city: 'Salvador',
  state: 'BA',
  /** TODO: registro da clínica (pessoa jurídica) no CRM-BA. */
  crmRegistration: null as string | null,
  /** TODO: endereço completo. */
  address: null as Address | null,
  /** TODO: coordenadas reais do endereço (para JSON-LD e mapa). */
  geo: null as { lat: number; lng: number } | null,
  /** TODO: URL de incorporação do Google Maps (Compartilhar → Incorporar um mapa → src do iframe). */
  mapEmbedUrl: null as string | null,
  /** TODO: link "Como chegar" (Google Maps). */
  directionsUrl: null as string | null,
  /**
   * TODO: horário de atendimento. `schema` é o formato do schema.org.
   * Ex.: [{ days: 'Segunda a sexta', hours: '8h às 18h', schema: 'Mo-Fr 08:00-18:00' }]
   */
  openingHours: [] as readonly { days: string; hours: string; schema: string }[],
  /** TODO: telefone fixo, se houver (formato de exibição). */
  phone: null as string | null,
  /** TODO: confirmar o perfil. As artes em public/ mostram "@facialclinic". */
  instagram: null as { handle: string; url: string } | null,
  areaServed: ['Salvador', 'Região Metropolitana de Salvador'],
};

// ───────────────────────── Navegação ─────────────────────────

export const NAV = [
  { id: 'blefaroplastia', label: 'A Blefaroplastia' },
  { id: 'para-quem', label: 'Para quem' },
  { id: 'medica', label: 'A Médica' },
  { id: 'recuperacao', label: 'Recuperação' },
  { id: 'duvidas', label: 'Dúvidas' },
  { id: 'contato', label: 'Contato' },
] as const;

// ───────────────────────── Hero ─────────────────────────

export const HERO = {
  h1: 'Blefaroplastia em Salvador',
  subtitle:
    'Na Facial Clinic Salvador, a avaliação é conduzida pela Drª. Thássia Feitosa com tempo e cuidado, para entender o seu olhar e indicar, com segurança, o que faz sentido para você.',
  secondaryCta: 'Entenda o procedimento',
};

// ───────────────────────── Manifesto ─────────────────────────

// TODO: revisão médica
export const MANIFESTO = {
  label: 'Nosso olhar',
  text: 'Um olhar descansado não precisa ser um olhar diferente. O nosso cuidado começa por entender os seus traços e a sua expressão, para que qualquer indicação respeite quem você é, com informação clara, segurança e tempo para decidir.',
};

// ───────────────────────── O que é ─────────────────────────

// TODO: revisão médica
export const PROCEDURE = {
  label: 'O procedimento',
  title: 'O que é a blefaroplastia',
  intro:
    'A blefaroplastia é a cirurgia das pálpebras. Ela remove ou reposiciona o excesso de pele e, em alguns casos, de gordura, as chamadas bolsas. Pode ter finalidade estética e, em alguns casos, funcional, quando o excesso de pele interfere no campo de visão.',
  // TODO: confirmar quais tipos a clínica realiza (superior, inferior ou ambas).
  types: [
    {
      id: 'superior',
      tab: 'Pálpebra superior',
      title: 'Blefaroplastia superior',
      text: 'Indicada principalmente quando há excesso de pele na pálpebra de cima, o que pode dar ao olhar um aspecto de peso ou cansaço e, em alguns casos, chegar a encostar nos cílios ou reduzir o campo visual.',
      points: [
        'Trata o excesso de pele e, quando indicado, de gordura',
        'A incisão é planejada para acompanhar as linhas naturais da pálpebra',
        'Pode ter indicação funcional, conforme a avaliação',
      ],
    },
    {
      id: 'inferior',
      tab: 'Pálpebra inferior',
      title: 'Blefaroplastia inferior',
      text: 'Voltada principalmente às bolsas de gordura e ao excesso de pele sob os olhos. A técnica e o tipo de acesso variam conforme a anatomia de cada pessoa e são definidos na consulta.',
      points: [
        'Atua sobre bolsas e excesso de pele abaixo dos olhos',
        'O planejamento considera a anatomia de cada paciente',
        'Pode ser associada à superior, quando houver indicação',
      ],
    },
  ],
  seriousness: {
    title: 'Uma cirurgia, tratada com seriedade',
    text: 'Por ser um procedimento cirúrgico, a blefaroplastia tem riscos e exige avaliação médica individual. A indicação, a técnica e o tipo de anestesia são definidos na consulta, a partir do seu histórico e das suas expectativas.',
  },
};

// ───────────────────────── Para quem ─────────────────────────

// TODO: revisão médica
export const CANDIDATES = {
  label: 'Indicações',
  title: 'Para quem a blefaroplastia pode ser indicada',
  intro:
    'Alguns sinais são comuns entre as pessoas que procuram a blefaroplastia. Eles podem ter causas diferentes, e nem sempre a indicação é cirúrgica.',
  signs: [
    {
      title: 'Excesso de pele',
      text: 'Pele sobrando nas pálpebras superiores, formando dobras que pesam sobre o olhar.',
    },
    {
      title: 'Bolsas sob os olhos',
      text: 'Volume abaixo dos olhos, muitas vezes relacionado a bolsas de gordura.',
    },
    {
      title: 'Sensação de peso',
      text: 'Pálpebras que parecem pesadas ou cansadas, especialmente ao fim do dia.',
    },
    {
      title: 'Aspecto de cansaço',
      text: 'Um olhar que parece cansado mesmo depois de uma boa noite de descanso.',
    },
    {
      title: 'Campo visual',
      text: 'Em alguns casos, o excesso de pele chega a interferir na visão lateral ou superior.',
    },
  ],
  note: 'A indicação é definida na consulta de avaliação. Condições de saúde, como olho seco, alterações da tireoide e o uso de alguns medicamentos, são avaliadas antes de qualquer indicação.',
};

// ───────────────────────── Médica (seção) ─────────────────────────

// TODO: revisão médica (filosofia) e dados de formação
export const DOCTOR_SECTION = {
  label: 'A médica',
  intro:
    'A Drª. Thássia Feitosa é médica e responsável técnica da Facial Clinic Salvador.',
  philosophyTitle: 'Naturalidade e segurança',
  philosophy: [
    { title: 'Escutar antes de indicar', text: 'Entender as suas queixas, o seu histórico e o que você espera.' },
    { title: 'Explicar com clareza', text: 'O que pode e o que não pode ser esperado, incluindo riscos e alternativas.' },
    { title: 'Respeitar o seu tempo', text: 'Uma decisão cirúrgica merece calma, informação e espaço para perguntas.' },
  ],
};

// ───────────────────────── Jornada ─────────────────────────

/** TODO: detalhes reais do procedimento (aparecem na etapa 04 quando preenchidos). */
export const PROCEDURE_DETAILS = {
  anesthesia: null as string | null,
  duration: null as string | null,
  location: null as string | null,
};

// TODO: revisão médica
export const JOURNEY = {
  label: 'A jornada',
  title: 'Do primeiro contato ao acompanhamento',
  steps: [
    {
      title: 'Contato pelo WhatsApp',
      text: 'Você tira as dúvidas iniciais e agenda a sua consulta de avaliação.',
    },
    {
      title: 'Consulta de avaliação',
      text: 'A médica avalia as pálpebras, o seu histórico de saúde e as suas expectativas, e explica se há indicação, quais são as alternativas, os riscos e o que pode ser esperado.',
    },
    {
      title: 'Exames e planejamento',
      text: 'Havendo indicação, são solicitados os exames necessários e o procedimento é planejado de forma individual.',
    },
    {
      title: 'Cirurgia',
      text: 'Realizada com a técnica e o tipo de anestesia definidos no planejamento, com todas as orientações entregues antes do dia.',
    },
    {
      title: 'Acompanhamento',
      text: 'Retornos programados para acompanhar a cicatrização e orientar os cuidados em cada fase da recuperação.',
    },
  ],
};

// ───────────────────────── Recuperação ─────────────────────────

// TODO: revisão médica (sem prazos exatos até a médica definir)
export const RECOVERY = {
  label: 'Recuperação',
  title: 'Como costuma ser a recuperação',
  intro:
    'Cada organismo responde de um jeito. Os momentos abaixo são uma visão geral. As orientações para o seu caso são dadas pela médica.',
  phases: [
    {
      icon: 'drop',
      title: 'Primeiros dias',
      text: 'Inchaço e roxos ao redor dos olhos são esperados e temporários. Repouso relativo, compressas frias e as medicações prescritas fazem parte dos cuidados.',
    },
    {
      icon: 'calendar',
      title: 'Primeiras semanas',
      text: 'Consultas de retorno para avaliar a cicatrização e, quando for o caso, retirar os pontos. O inchaço tende a diminuir de forma gradual.',
    },
    {
      icon: 'walk',
      title: 'Retorno às atividades',
      text: 'A volta ao trabalho, aos exercícios e à maquiagem é gradual e liberada pela médica conforme a sua evolução.',
    },
    {
      icon: 'sun',
      title: 'Cicatrização',
      text: 'A cicatriz amadurece ao longo de meses. Proteção solar e acompanhamento ajudam nesse processo.',
    },
  ],
  variance: 'O tempo de recuperação varia de pessoa para pessoa.',
  risks: {
    title: 'Riscos e possíveis complicações',
    text: 'Como toda cirurgia, a blefaroplastia tem riscos. Entre as possíveis complicações estão sangramento, infecção, assimetrias, alterações na cicatrização, olho seco ou irritação ocular e, mais raramente, alterações na posição da pálpebra. Esses riscos, as formas de reduzi-los e os sinais de alerta são explicados em detalhe na consulta.',
  },
};

// ───────────────────────── Expectativas (substitui os casos) ─────────────────────────

// TODO: revisão médica
export const EXPECTATIONS = {
  label: 'Antes de decidir',
  title: 'Expectativas realistas',
  intro:
    'Saber o que a blefaroplastia pode e o que não pode fazer é parte de uma decisão bem informada.',
  can: {
    title: 'O que ela pode tratar',
    items: [
      'Excesso de pele nas pálpebras',
      'Bolsas de gordura sob os olhos',
      'Peso nas pálpebras e, em alguns casos, interferência no campo visual',
    ],
  },
  cannot: {
    title: 'O que ela não trata sozinha',
    items: [
      'Rugas finas ao redor dos olhos',
      'Olheiras causadas por pigmentação da pele',
      'Queda da sobrancelha ou da testa, que podem exigir outra abordagem',
    ],
  },
  note: 'Na consulta, a médica explica quais dessas questões se aplicam ao seu caso e quais alternativas existem.',
};

// ───────────────────────── Clínica ─────────────────────────

export const CLINIC_SECTION = {
  label: 'A clínica',
  title: 'Um espaço pensado para o seu cuidado',
  // TODO: descrição real do espaço (e fotos do ambiente em public/).
  text: 'A Facial Clinic Salvador recebe você para a consulta de avaliação e o acompanhamento de cada etapa.',
};

/**
 * TODO: fotos reais do ambiente da clínica. Coloque os originais em public/,
 * registre em scripts/optimize-images.mjs (PHOTOS), rode `npm run images` e
 * liste aqui pelo nome gerado. Ex.: { image: 'recepcao', alt: 'Recepção da clínica…' }
 */
export const CLINIC_PHOTOS: readonly { image: string; alt: string }[] = [];

// ───────────────────────── FAQ ─────────────────────────

const CLOSING = 'Cada caso é avaliado individualmente na consulta.';

// TODO: revisão médica
export const FAQ: readonly { q: string; a: string }[] = [
  {
    q: 'O que é blefaroplastia?',
    a: `É a cirurgia das pálpebras. Ela remove ou reposiciona o excesso de pele e, em alguns casos, de gordura, nas pálpebras superiores, inferiores ou em ambas. ${CLOSING}`,
  },
  {
    q: 'Qual a diferença entre blefaroplastia superior e inferior?',
    a: `A superior trata principalmente o excesso de pele da pálpebra de cima. A inferior trata principalmente as bolsas e o excesso de pele abaixo dos olhos. As duas podem ser feitas juntas quando há indicação. ${CLOSING}`,
  },
  {
    q: 'Quem pode fazer?',
    a: `Pessoas com excesso de pele ou bolsas nas pálpebras e em boas condições de saúde podem ser candidatas. Algumas condições, como olho seco e alterações da tireoide, exigem atenção especial. A indicação depende da consulta e dos exames. ${CLOSING}`,
  },
  {
    q: 'A cirurgia deixa cicatriz?',
    a: `Toda cirurgia deixa cicatriz. Na blefaroplastia, a incisão costuma ser planejada para acompanhar as linhas naturais da pálpebra, e a cicatrização varia de pessoa para pessoa. ${CLOSING}`,
  },
  {
    q: 'Como é a recuperação?',
    a: `Inchaço e roxos ao redor dos olhos são esperados nos primeiros dias e diminuem gradualmente. Há cuidados específicos, consultas de retorno e um retorno gradual às atividades. O tempo varia de pessoa para pessoa. ${CLOSING}`,
  },
  {
    q: 'Quais são os riscos?',
    a: `Como toda cirurgia, a blefaroplastia tem riscos, como sangramento, infecção, assimetrias, alterações na cicatrização, olho seco ou irritação ocular e, mais raramente, alterações na posição da pálpebra. Os riscos e os cuidados para reduzi-los são explicados na consulta. ${CLOSING}`,
  },
  {
    q: 'Blefaroplastia é estética ou funcional?',
    a: `Pode ser as duas coisas. Na maioria das vezes a finalidade é estética, mas, quando o excesso de pele interfere no campo de visão, ela também pode ter finalidade funcional. ${CLOSING}`,
  },
  {
    q: 'Que tipo de anestesia é usada?',
    a: `O tipo de anestesia é definido no planejamento, de acordo com o procedimento indicado e com o seu histórico de saúde. ${CLOSING}`,
  },
  {
    q: 'Como agendar a avaliação?',
    a: `Pelo WhatsApp. É só tocar em "Agendar pelo WhatsApp" em qualquer parte do site e a nossa equipe responde com as datas disponíveis. ${CLOSING}`,
  },
];

// ───────────────────────── Contato ─────────────────────────

export const CONTACT_SECTION = {
  label: 'Agende sua avaliação',
  title: 'Vamos conversar sobre o seu olhar?',
  text: 'A consulta de avaliação é o primeiro passo para entender se a blefaroplastia é indicada para você. Fale com a nossa equipe pelo WhatsApp.',
};

/** Formulário opcional. TODO: endpoint de envio (ex.: Formspree, função serverless, CRM). */
export const CONTACT_FORM = {
  endpoint: null as string | null,
  bestTimes: ['Manhã', 'Tarde', 'Noite'] as const,
};

// ───────────────────────── Privacidade ─────────────────────────

/** TODO: e-mail do encarregado de dados (DPO) / contato para assuntos de privacidade. */
export const PRIVACY = {
  contactEmail: null as string | null,
  updatedAt: null as string | null, // TODO: data da última atualização da política
};
