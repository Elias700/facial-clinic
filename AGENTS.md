# AGENTS.md — Facial Clinic Salvador · Drª. Thássia Feitosa

Guia de trabalho para qualquer agente de IA (Claude, Codex, Cursor etc.) neste repositório. **Leia este arquivo inteiro antes de qualquer alteração.**

---

## 1. Visão geral do projeto

Landing page da **Facial Clinic Salvador**, clínica em Salvador – BA dedicada à **blefaroplastia** (cirurgia estética das pálpebras).

| Item | Valor |
|---|---|
| Clínica | Facial Clinic Salvador |
| Responsável técnica médica | Drª. Thássia Feitosa — Médica — CRM-BA 35888 — RQE 29949 |
| Especialidade do RQE 29949 | **TODO:** confirmar qual especialidade (ex.: Cirurgia Plástica ou Oftalmologia). O nome da especialidade deve aparecer junto do RQE |
| Registro da clínica (PJ) no CRM-BA | **TODO** |
| Procedimento principal | Blefaroplastia: cirurgia das pálpebras, superior e/ou inferior (confirmar quais), com finalidade estética e, em alguns casos, funcional |
| Slogan | "A transformação começa no olhar" |
| Bio atual | "Especialistas em Blefaroplastia". **Ver a seção 6 antes de usar essa frase.** |
| Local | Salvador – BA (endereço completo: **TODO**) |
| WhatsApp | Botão obrigatório, mesmo sem número ainda (ver seção 7) |
| Idioma | Português do Brasil (pt-BR) |
| Objetivo do site | Explicar a blefaroplastia com clareza e segurança, gerar confiança na Drª. Thássia e levar a pessoa a agendar uma consulta de avaliação pelo WhatsApp |
| Tom | Elegante, sereno, técnico na medida certa e acolhedor. Médico e informativo, nunca sensacionalista |

### Conceito: "o olhar"

Tudo gira em torno do olhar: abrir, revelar, iluminar. A animação de assinatura é uma **revelação em forma de olho/amêndoa**, uma máscara que "abre" como uma pálpebra (ver seção 4). O site deve passar a sensação de um olhar descansado, leve e natural.

O diferencial do projeto são as **animações de scroll**. Elas vêm do site de referência clonado em `src/clone`. Trate essa parte como prioridade número um, sem abrir mão de desempenho, acessibilidade e SEO. O movimento deve ser suave, lento e sofisticado.

---

## 2. Stack e convenções

- **Angular** (versão do `package.json`, não faça downgrade nem upgrade de versão maior sem pedir) com TypeScript em modo `strict`.
- **Standalone components** em tudo. Nada de `NgModule`.
- **Signals** (`signal`, `computed`, `input()`, `output()`) para estado e entradas. Use `inject()` em vez de injeção pelo construtor.
- **Control flow nativo** (`@if`, `@for`, `@defer`). Não use `*ngIf`/`*ngFor`.
- `ChangeDetectionStrategy.OnPush` em todos os componentes.
- **SSR e prerender** com `@angular/ssr` (se ainda não estiver instalado: `ng add @angular/ssr`) e prerender da rota `/`. Isso é obrigatório para o SEO.
- Estilos em **SCSS**, com design tokens em CSS custom properties (`src/styles/_tokens.scss`). Sem Bootstrap ou Tailwind, a não ser que o usuário peça.
- Imagens com **`NgOptimizedImage`** (`ngSrc`, `width`/`height` ou `fill`, `priority` só na imagem do hero), em WebP/AVIF e com `srcset` responsivo.
- Nomes de arquivos em kebab-case. Nomes de classes, variáveis e código em inglês. **Todo o texto visível em português.**
- Não adicione dependências sem justificar. Bibliotecas de animação são aceitas só se o clone já usar a mesma (ver seção 4).

### Estrutura de pastas esperada

```
src/
├── app/
│   ├── core/
│   │   ├── animations/        # serviço e diretivas de scroll (port do clone)
│   │   ├── seo/               # SeoService, JSON-LD
│   │   ├── contact/           # whatsapp.service.ts (link único do WhatsApp)
│   │   └── data/              # site-content.ts, cases.ts
│   ├── sections/              # hero, manifesto, procedure, candidates, doctor, journey, recovery, cases, clinic, faq, contact
│   ├── shared/                # header, footer, whatsapp-button, whatsapp-fab, before-after-reveal, ícones
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── clone/                     # SOMENTE REFERÊNCIA, nunca entra no bundle
├── styles/                    # _tokens.scss, _typography.scss, _reset.scss, _mixins.scss
└── styles.scss
public/                        # logo, fotos da Drª. e da clínica, favicon, og-image, robots.txt, sitemap.xml
└── casos/                     # pares <slug>-antes / <slug>-depois (só com as regras da seção 6)
docs/
└── clone-analysis.md          # gerado pelo agente na Fase 0
```

---

## 3. A pasta `src/clone` (referência)

`src/clone` tem a cópia de um site de referência baixado com o vibecloner. Regras:

1. **Só para estudo.** Nunca importe, referencie ou empacote arquivos de `src/clone` no app. Garanta que ela fique fora do build:
   - em `tsconfig.app.json`: `"exclude": ["src/clone/**"]`;
   - não inclua `src/clone` em `assets` nem em `styles` no `angular.json`.
2. Aproveite apenas o **comportamento de movimento e de interação**: timings, easings, sequências, padrões de scroll (pin, parallax, reveal, split text, máscara de imagem, scrub, scroll horizontal, troca de cor de fundo, zoom, marquee, smooth scroll, loader, transições de menu e hovers).
3. **Não copie a identidade do site original**: nenhum texto, imagem, logo, fonte licenciada, nome ou layout idêntico de marca.
4. Antes de programar qualquer seção, gere `docs/clone-analysis.md` (ver `PROMPT.md`, Fase 0).
5. Código minificado ou empacotado do clone deve ser reescrito em TypeScript limpo e tipado, sem colar blocos minificados.

---

## 4. Animações de scroll (prioridade máxima)

### Arquitetura

- Centralize tudo em `src/app/core/animations/`:
  - `scroll-animation.service.ts`: inicializa a biblioteca (ex.: GSAP + ScrollTrigger, Lenis), registra plugins, faz o refresh e expõe utilitários;
  - diretivas reutilizáveis aplicadas no template, por exemplo `appReveal`, `appParallax`, `appSplitText`, `appPinSection`, `appImageMask`, `appEyeReveal`, `appImageZoom`, `appHorizontalScroll`, `appBgShift`, `appMarquee`, `appDrawSvg`. Cada padrão encontrado no clone vira uma diretiva configurável por `input()`.
- Se o clone usar GSAP/ScrollTrigger/Lenis/Locomotive, use a mesma lib via npm (versão atual, licença compatível). Se usar animação própria com IntersectionObserver ou CSS, reimplemente da mesma forma, sem lib extra.

### Animação de assinatura: `appEyeReveal` ("o olhar se abrindo")

- Uma máscara em forma de amêndoa/olho (SVG `clipPath` ou `clip-path: path()`/`ellipse()`) que começa fechada, como uma linha horizontal fina (uma pálpebra fechada), e se abre verticalmente revelando a imagem, até se expandir e ocupar o quadro inteiro.
- Use no hero (na entrada) e, com scrub, na transição para o manifesto.
- Uma linha fina curva (o contorno da pálpebra) pode ser desenhada (`appDrawSvg`) antes da abertura.
- Ritmo: 1,2–1,6s, `expo.inOut`/`power3.out`. Elegante, nunca assustador. **Não use** olhos realistas piscando, íris ou close de pupila.

### Linguagem de movimento

- Suave e lenta: durações de 0,8–1,4s, `expo.out`/`power3.out`, stagger delicado, parallax leve.
- Split text por linha nos títulos, reveal palavra a palavra no scroll nos textos-manifesto.
- Evitar: bounces, giros, glitch, brilhos e qualquer efeito agressivo.

### Regras obrigatórias

1. **Compatível com SSR:** nenhum acesso a `window`, `document` ou `gsap` no servidor. Inicialize com `afterNextRender()` ou proteja com `isPlatformBrowser()`.
2. **Fora da zona do Angular:** rode loops e listeners de scroll dentro de `NgZone.runOutsideAngular()`.
3. **Limpeza:** todo ScrollTrigger, timeline, observer e instância do Lenis é destruído no `DestroyRef.onDestroy` (use `gsap.context()` + `ctx.revert()`).
4. **Conteúdo visível sem JS:** o estado inicial "escondido" só pode ser aplicado depois que o JS iniciar (ex.: classe `.js-anim` no `<html>`). O HTML do SSR precisa ser legível e indexável sem animação.
5. **Loader/intro:** pode usar o `appEyeReveal`, com ≤ 1,2s, sem bloquear o LCP, uma vez por sessão.
6. **`prefers-reduced-motion: reduce`:** desligue parallax, pin, scrub, zoom, marquee, desenho de SVG, a máscara de olho e o smooth scroll; mostre o conteúdo direto ou com um fade curto.
7. **Desempenho:** anime só `transform`, `opacity` e `clip-path`. Meta: 60 fps num celular intermediário. O público vem principalmente do Instagram, no celular.
8. **Sem CLS:** reserve o espaço dos elementos animados com `aspect-ratio`.
9. **Mobile:** simplifique abaixo de 768px (pins longos, scroll horizontal e parallax pesado viram reveals ou carrossel com swipe), via `gsap.matchMedia()` ou `matchMedia`. Cursor customizado só em `pointer: fine`.
10. **Âncoras e smooth scroll:** os links do menu rolam até a seção certa, compensando o header fixo, e o foco vai para a seção.
11. Recalcule os gatilhos depois que imagens e fontes carregarem (`ScrollTrigger.refresh()`).

---

## 5. Design

- **Direção de arte:** clínica estética de alto padrão, editorial, serena. Fotos com luz natural e pele real, recortes do olhar (sem close extremo), muito respiro, linhas finas e curvas que lembram o contorno da pálpebra.
- **Paleta:** extraia do logo em `public/`. Sem logo, proponha neutros quentes e sofisticados: off-white/porcelana, nude, areia ou champagne, e um tom profundo (cacau, grafite quente ou verde-oliva escuro) para texto e CTAs, com um detalhe dourado fosco discreto. Mostre ao usuário na Fase 0.
- **Tipografia:** uma serifada editorial refinada para títulos (ex.: Cormorant Garamond, Bodoni Moda, Playfair Display ou Gilda Display), com itálico pontual, e uma sans leve e legível para o texto (ex.: Jost, Manrope ou Inter), com `font-display: swap` e fontes locais. Use rótulos em caixa-alta espaçada e corpo de texto com no mínimo 16px.
- **Imagens:** use somente as de `public/`. Liste os arquivos antes de usar e escolha cada foto pela função. Nunca invente caminhos. Nada de imagens de cirurgia, bisturi, sangue, pontos, hematomas ou pós-operatório imediato, nem fotos de pacientes fora das regras da seção 6.
- **Responsividade total:** teste em 320, 375, 414, 768, 1024, 1280, 1440, 1920 e 2560px. Mobile-first. Áreas de toque com no mínimo 44×44px. Sem rolagem horizontal involuntária.

---

## 6. Conteúdo e ética médica (CFM, obrigatório)

A publicidade segue a **Resolução CFM nº 2.336/2023** (publicidade e propaganda médicas), o Código de Ética Médica, o Código de Defesa do Consumidor e a LGPD. Recomende ao usuário consultar o Manual de Publicidade Médica do CFM e, na dúvida, o CREMEB.

### Identificação obrigatória (rodapé, seção da médica e seção de contato)

- **Drª. Thássia Feitosa — Médica — CRM-BA 35888 — [Especialidade] RQE 29949** (substitua `[Especialidade]` pela resposta da Fase 0).
- **Facial Clinic Salvador — Responsável Técnica: Drª. Thássia Feitosa, CRM-BA 35888, RQE 29949** + registro da clínica no CRM-BA (**TODO**).

### "Especialistas em Blefaroplastia": atenção

- Blefaroplastia é um **procedimento**, não uma especialidade médica. Pelas regras do CFM, "especialista" só pode se referir à especialidade registrada no RQE.
- **Não use "Especialistas em Blefaroplastia" no site** até o usuário confirmar a especialidade do RQE. Proponha alternativas como:
  - "Clínica dedicada à blefaroplastia";
  - "Foco em cirurgia das pálpebras";
  - "Blefaroplastia com [Especialidade] — RQE 29949".
- O título "especialista" fica restrito à especialidade do RQE.

### Proibido

- prometer ou garantir resultado ("resultado perfeito", "rejuvenesça 10 anos", "sem cicatriz", "sem dor", "recuperação em 3 dias") ou usar superlativos ("a melhor de Salvador");
- descrever a blefaroplastia como "simples", "sem riscos" ou "rápida e sem complicações". É uma cirurgia, e o site deve tratá-la com seriedade, informando que há riscos e que a indicação depende de avaliação médica;
- sensacionalismo, autopromoção que deprecie outros médicos e comparação com colegas;
- fotos de cirurgia, sangue ou pós-operatório imediato;
- preços, descontos ou campanhas: a resolução permite com regras, mas só entram se o usuário pedir e informar os valores; nesse caso, revise contra a Resolução 2.336/2023;
- depoimentos inventados. Depoimentos ou elogios reais, só se o usuário fornecer, publicados de forma fiel e não repetitiva, sem dados de saúde identificáveis.

### Antes e depois (somente com finalidade educativa)

A Resolução 2.336/2023 permite antes e depois com finalidade educativa e com condições. A seção de casos **só é ativada** se o usuário confirmar todos os itens:

- [ ] casos da própria Drª. Thássia;
- [ ] autorização por escrito de cada paciente (termo de uso de imagem);
- [ ] fotos sem edição, filtro, retoque ou IA, com a mesma luz, ângulo e expressão;
- [ ] conteúdo educativo que acompanhe as imagens: indicação do procedimento, evolução (incluindo tempo após a cirurgia), menção a que as evoluções variam (podem ser satisfatórias ou não) e às possíveis complicações, além de diversidade de casos quando possível (faixas etárias e biotipos diferentes).

Regras de implementação:

- Cada imagem exibe **Drª. Thássia Feitosa — CRM-BA 35888 — RQE 29949**.
- Dados em `src/app/core/data/cases.ts` com `consentConfirmed`, `enabled`, `indication`, `timeAfterSurgery`, `caption` e textos `alt`. Sem confirmação, a seção fica **desligada** e é substituída pelo bloco educativo "Para quem a blefaroplastia é indicada".
- **Componente `before-after-reveal`:** mostra o ANTES e, ao passar o mouse, revela o DEPOIS com uma cortina que se abre verticalmente, como uma pálpebra (variação do `appEyeReveal`). Também funciona com toque (alternar com um botão "Ver depois"), teclado (foco revela; Enter/Espaço alternam; `aria-live` anuncia) e `prefers-reduced-motion` (troca instantânea). As duas imagens têm o mesmo tamanho, carregamento lazy conjunto e `aspect-ratio` fixo.

### Conteúdo educativo (pilar do site)

Textos claros e corretos, revisados pela médica (marque cada bloco como `TODO: revisão médica`):

- o que é a blefaroplastia (superior e/ou inferior);
- indicações gerais (excesso de pele, bolsas de gordura, peso nas pálpebras, às vezes com impacto no campo visual);
- como é a avaliação (consulta, exames, expectativas realistas);
- como funciona o procedimento em termos gerais (anestesia, duração e local como TODO);
- recuperação em linhas gerais (inchaço e roxos temporários, cuidados, retorno às atividades), sempre com "o tempo varia de pessoa para pessoa";
- riscos e possíveis complicações, mencionados com honestidade e sem alarmismo, remetendo à consulta.

### Dados que não podem ser inventados

Nunca invente especialidade, formação, residência, títulos, sociedades médicas, anos de experiência, número de cirurgias, endereço, telefone, horário, técnicas exclusivas, tempo de recuperação exato, tipo de anestesia, valores ou convênios. Centralize tudo em `src/app/core/data/site-content.ts` com placeholders `TODO`. **No fim de cada tarefa, liste os TODOs pendentes.**

---

## 7. Botão de WhatsApp (obrigatório, mesmo sem número)

O site precisa ter botões de WhatsApp **funcionando desde já**, mesmo sem o número definido:

- CTA do hero;
- CTA do header;
- botão flutuante (`whatsapp-fab`);
- CTAs ao fim das seções principais;
- seção de contato.

Centralize em `src/app/core/data/site-content.ts`:

```ts
export const WHATSAPP = {
  number: '', // TODO: número com DDI e DDD, só dígitos. Ex.: '5571999999999'
  message: 'Olá! Vim pelo site da Facial Clinic Salvador e gostaria de agendar uma avaliação para blefaroplastia.',
};
```

Crie `core/contact/whatsapp.service.ts` com um `computed` que gera o link:

- com número: `https://wa.me/<number>?text=<mensagem codificada>`;
- sem número: `https://wa.me/?text=<mensagem codificada>` (abre o WhatsApp para a pessoa escolher o contato), e em desenvolvimento faça um `console.warn('WHATSAPP.number não configurado')`.

Trocar o número deve exigir editar **só uma linha**. Nenhum componente monta o link por conta própria; todos usam o serviço.

**Botões:**

- links `<a>` com `target="_blank" rel="noopener"` e `aria-label="Agendar avaliação pelo WhatsApp (abre em nova aba)"`;
- ícone do WhatsApp em SVG inline (sem biblioteca de ícones pesada) + texto;
- área de toque ≥ 44×44px.

**Botão flutuante:**

- aparece depois do hero, com entrada suave;
- sem pulsação agressiva;
- não cobre outros CTAs nem o rodapé no celular (respeite `env(safe-area-inset-bottom)`);
- pode ter um rótulo expansível no desktop ("Agendar avaliação").

**Rastreamento:** adicione um `data-cta="whatsapp-<local>"` em cada botão, para medir cliques depois.

---

## 8. SEO (obrigatório)

- `<html lang="pt-BR">`, **um único `<h1>`** (no hero) contendo os termos principais (ex.: visual "A transformação começa no olhar" com o `<h1>` "Blefaroplastia em Salvador — Facial Clinic Salvador"), hierarquia de headings correta e HTML semântico.
- `SeoService` usando `Title` e `Meta`: title com até ~60 caracteres, meta description com 140–160, canonical, robots, theme-color.
  - Title sugerido: `Blefaroplastia em Salvador | Facial Clinic Salvador`.
  - Description sugerida: "Blefaroplastia em Salvador com a Drª. Thássia Feitosa (CRM-BA 35888, RQE 29949). Entenda o procedimento, a recuperação e agende sua avaliação pelo WhatsApp."
- Open Graph e Twitter Card com `public/og-image.jpg` (1200×630).
- **JSON-LD** injetado no SSR:
  - `MedicalClinic` com nome, logo, imagem, `medicalSpecialty` (conforme o RQE), endereço, geo, telefone e horário **somente com dados reais**, `areaServed` (Salvador e Região Metropolitana) e `availableService` → `MedicalProcedure` "Blefaroplastia" (`procedureType: SurgicalProcedure`, `bodyLocation: "Pálpebras"`);
  - `Physician` (Drª. Thássia Feitosa, `identifier` CRM-BA 35888 e RQE 29949, `medicalSpecialty`, `worksFor`);
  - `FAQPage` e `WebSite`.
  - Campos sem dado real ficam fora do schema. Sem `AggregateRating`/`Review`.
- Palavras-chave naturais: "blefaroplastia Salvador", "cirurgia de pálpebras Salvador", "blefaroplastia superior", "blefaroplastia inferior", "excesso de pele nas pálpebras", "bolsas nos olhos", "olhar cansado", "recuperação da blefaroplastia". Sem repetição forçada.
- **SEO local:** NAP idêntico no site, no schema e no Google Business Profile; mapa com carregamento lazy e "Como chegar".
- `public/robots.txt`, `public/sitemap.xml` (URL de produção ou TODO) e favicons completos.
- `alt` descritivo em todas as imagens de conteúdo e `alt=""` nas decorativas.
- **Core Web Vitals:** LCP < 2,5s, CLS < 0,1, INP < 200ms. Meta de Lighthouse ≥ 95 em todas as categorias (mobile).

---

## 9. Acessibilidade e LGPD

- **WCAG 2.2 AA:** contraste ≥ 4.5:1 (atenção com nude e champagne em texto), foco visível, navegação completa por teclado, link "Pular para o conteúdo".
- Menu mobile acessível (`aria-expanded`, `aria-controls`, trap de foco, fechar com Esc).
- Antes e depois, carrosséis e FAQ acessíveis por teclado e leitor de tela.
- **Formulário** (opcional, além do WhatsApp): `<label>` visível, erros associados, consentimento LGPD. Dados de saúde são sensíveis: peça só nome, telefone e melhor horário, sem fotos do rosto nem histórico clínico.
- Política de privacidade (página ou modal) com texto-base TODO para revisão.

---

## 10. Definição de pronto

Uma tarefa só está pronta quando:

- [ ] `npm run build` termina sem erros nem warnings novos;
- [ ] o HTML pré-renderizado contém todo o texto, as metatags e o JSON-LD;
- [ ] não há acesso a `window`/`document` no servidor;
- [ ] as animações (incluindo `appEyeReveal`) funcionam, são destruídas corretamente e respeitam `prefers-reduced-motion`;
- [ ] todos os botões de WhatsApp funcionam (com e sem número) e usam o mesmo serviço;
- [ ] o layout foi verificado em todas as larguras da seção 5;
- [ ] nada de `src/clone` foi parar no bundle;
- [ ] o texto respeita a seção 6 (CFM): CRM, RQE e especialidade visíveis, "especialistas em blefaroplastia" resolvido, sem promessas, riscos mencionados, antes e depois só com confirmação e conteúdo educativo;
- [ ] a lista de TODOs de conteúdo pendente foi informada ao usuário.
