# Análise do clone — Fase 0

> Referência: `src/clone` (espelho gerado pelo vibecloner de um site imobiliário). Aqui está **só o comportamento de movimento e interação**. Nenhum texto, imagem, fonte, logo ou layout de marca do original será reaproveitado.
>
> Código-fonte das animações: `src/clone/mirror/assets.slater.app/slater/20164/60900.qo531e0.js` (≈59 KB minificado, ≈3.000 linhas formatado). Todo o movimento do site sai desse arquivo. O resto é Webflow, jQuery, analytics e trackers.

---

## 1. Bibliotecas e versões

| Lib | Versão no clone | Uso no clone | Decisão para o projeto |
|---|---|---|---|
| **GSAP** (core) | 3.15 | Todas as animações | ✅ Usar `gsap` (npm, versão 3.x atual). Licença "Standard No-Charge" da Webflow, gratuita inclusive para uso comercial |
| **ScrollTrigger** | 3.15 | Reveals, scrub, parallax, pin/sticky, scroll horizontal, troca de tema | ✅ Incluído no pacote `gsap` |
| **SplitText** | 3.15 | Divisão em linhas/palavras/letras com `mask: "lines"` | ✅ Incluído no pacote `gsap` (gratuito desde a 3.13) |
| **CustomEase** | 3.15 | Easings próprios (abaixo) | ✅ Incluído no pacote `gsap` |
| **Lenis** | 1.3.21 | Smooth scroll global e local | ✅ Usar `lenis` (npm, MIT) |
| Barba.js | — | Transição entre páginas | ❌ Landing de página única. A política de privacidade terá só um fade simples |
| Lottie-web | 5.12.2 | Logo animado nos créditos | ❌ Desnecessário (≈300 KB) |
| Swiper | (referenciado) | Carrossel | ❌ Em vez dele, scroll-snap nativo com CSS |
| jQuery / Webflow.js | 3.5.1 | Runtime do Webflow | ❌ |
| Typekit (`ambroise-francois-std`) | — | Fonte de marca licenciada | ❌ **Não copiar.** Usar fontes livres locais |

### Constantes globais do clone (vão para `animation.tokens.ts`)

| Token | Valor | Observação |
|---|---|---|
| `durS` | 0,4s | saídas (`hide`) |
| `durM` | 0,8s | hovers, menus, troca de abas |
| `durL` | 1,2s | reveals principais |
| `stagger` | 0,1s | entre itens/linhas |
| `delayReveal` | 0,3s | atraso padrão do reveal ao entrar na tela |
| `breakPoint` | 992px | ⚠️ No projeto será **768px** (AGENTS.md §4.9), e o tablet fica com a versão completa |

| Ease (CustomEase) | Bezier | Uso |
|---|---|---|
| `Out` | `0.25, 1, 0.5, 1` | ≈ `power3.out`. Padrão de todo reveal |
| `InOut` | `0.75, 0, 0.25, 1` | ≈ `expo.inOut` suave. Máscaras e trocas |
| `In` | `0.5, 0, 0.75, 0` | saídas |
| `Ease` | `0.25, 0.1, 0.25, 1` | = CSS `ease`. Hovers de navegação |
| `diveIn` | `0.6, 0, 0, 1` | "mergulho" do loader. **Base do `appEyeReveal`** |
| `horScroll` | `0.25, 0, 0.75, 1` | scroll horizontal |
| `Write` | `0.333, 0, 0.667, 1` | desenho de linha |

**Lenis global:** `duration 1.2`, easing `t => min(1, 1.001 - 2^(-10t))` (expo out), `touchMultiplier 2`, `lagSmoothing(0)` e `lenis.on('scroll', ScrollTrigger.update)` no ticker do GSAP.

---

## 2. Inventário de animações e interações

Legenda de gatilho: `top bottom` = quando o topo do elemento toca a base da viewport.

### 2.1 Loader / intro (`animatePreloaederIntro` / `Short`)
- **O que faz:** um "arco/portal" (div com `border-radius` no topo, controlado por `--arch-w`/`--arch-y`) nasce de baixo (`--arch-y: 104vh`), sobe até 15vh e se abre (`--arch-w` 24vw → 36vw), depois "mergulha" (`--arch-w: 125`, `--arch-y: -100vh`, ease `diveIn`) e revela o hero. Ao mesmo tempo, a imagem do hero vai de `scale 0.75` para `1` (origem `center top`). Há também textos com split e uma barra de progresso (4s, ease `loaderEase`).
- **Duração:** ≈ 6s na primeira visita. Nas seguintes, versão curta ≈ 3,5s (`sessionStorage.hasVisited`).
- **Scroll:** travado durante o loader (`lockScroll` + `lenis.stop()`).
- **Mobile:** só muda as larguras (40vw → 50vw) e o scale (1,15).
- **Adaptação:** vira o **loader `appEyeReveal`**, com uma amêndoa no lugar do arco, **≤ 1,2s** e **uma vez por sessão**. Na segunda visita não há loader, só o reveal do hero. O scroll não é travado (o LCP não pode esperar), e com `prefers-reduced-motion` não existe loader.

### 2.2 Smooth scroll (`initLenis`, `initLocalLenis`)
- Lenis global, mais Lenis locais em containers `[data-lenis-scroll]` (duration 0,6).
- **Adaptação:** `ScrollAnimationService` com uma instância global, desligada com `prefers-reduced-motion` e com `scrollTo(target, { offset: -headerHeight })` para as âncoras. Não terá Lenis local.

### 2.3 Reveals de texto e blocos (`initScrollElementsReveal` + `animateText*`)
Disparo: `ScrollTrigger` `start: "top bottom"`, `once: true`, `delay 0.3`. Itens agrupados por um wrapper `[data-scroll-reveal="w"]` (o wrapper é o gatilho e os filhos entram com stagger). O estado inicial é aplicado por JS (`visibility: visible` + `set`), então **o conteúdo existe sem JS**. ✅ Já atende à regra 4 do AGENTS.

| Tipo | Split | De → Para | Dur. | Ease | Stagger | Adaptação |
|---|---|---|---|---|---|---|
| `a` | chars | `opacity 0, rotateX 90°, x 10rem` → 0 | 1,2 | Out | 0,1 | ⚠️ Giro 3D + deslocamento lateral = "agressivo". **Não usar**; títulos de destaque usam `h` |
| `h` (títulos) | words, chars | `opacity 0, yPercent 50, rotateY 90°` → 0 | 1,2 | Out | 0,05 | Manter `opacity` + `yPercent`, **sem rotateY**. No projeto o título usa **split por linha com máscara** (como `p`) e o slogan usa chars com `yPercent 100` mascarado |
| `p` (parágrafos) | lines, words, `mask: lines` | `yPercent 110` → 0 | 1,2 | Out | 0,1 | ✅ Igual. Base do `appSplitText` |
| `ctn` (blocos) | — | `opacity 0, y 3.33rem` (mobile 11.54rem) → 0 | 1,2 | Out | 0,1 | ✅ Igual, com y menor no mobile (2rem). Base do `appReveal` |
| `line` (filetes) | — | `clip-path: inset(0 0 100% 0)` → `inset(0)` | 1,2 | Out | 0,1 | ✅ Igual, mais variante horizontal. `appReveal type="line"` |
| `slide` (imagens) | — | `clip-path: polygon` diagonal (da direita) → retângulo; filho `scale 1.5, xPercent 25` → `1, 0` | 1,2 | InOut | — | ✅ Vira o `appImageMask`. A variante `shape="eye"` usa a amêndoa |

Cada tipo também tem um modo `hide` (0,4s, ease `In`), usado em abas, sliders e menus.

### 2.4 Parallax (`initAllParallax`)
| Variante | De → Para | Gatilho | Scrub |
|---|---|---|---|
| `img` (imagem dentro de wrapper com overflow hidden) | `yPercent -15 → 15` | wrapper `top bottom` → fim | 0,5 |
| `img-out` | `0 → 20` | `bottom bottom` → `bottom top` | 0,5 |
| `img-in` | `-20 → 0` | `top bottom` → `bottom bottom` | true |
| `ctn-down` / `ctn-up` | `±10 → ∓10` | `top 125%` → `bottom -25%` | 0,5 |

Pode ser desligado por breakpoint (`data-mob="off"`, `data-desk="off"`).
**Adaptação:** `appParallax` com `input()` `variant`, `amount` e `mobile`. A imagem tem 130% da altura do wrapper (que tem `aspect-ratio`), sem CLS. No mobile, a amplitude cai pela metade (±7%). Com `prefers-reduced-motion`, fica desligado.

### 2.5 Hero com scroll (`initTranistionFlow` → `.hero-scroll-area`)
- Área alta com o hero `sticky`. Scrub `true`, de `top top` a `bottom bottom`: o conteúdo sobe, a imagem de fundo sobe e depois faz **zoom `scale 1 → 2`** (origem `50% 75%`, ease `In`), "mergulhando" na próxima seção.
- No mobile, só o zoom.
- **Adaptação:** é **a transição Hero → Manifesto**. A imagem do olhar fica fixa e a **máscara de amêndoa se expande** (scrub) até ocupar a tela, com um zoom leve (1 → 1,15, não 2). O texto do manifesto aparece sobre ela.

### 2.6 Troca de tema do header (`initThemeChange`)
- Cada seção tem `data-bg="light|dark|color"`. Um ScrollTrigger por seção, alinhado à altura do header, troca a classe do header (`theme_on-light/dark/color`).
- **Adaptação:** diretiva `appBgShift` nas seções, que informa o tema a um `signal` do `HeaderComponent`. O logo, os links e o CTA trocam de cor com transição CSS de 0,4s.

### 2.7 Snap de seções (`initSnapSections`, desktop)
- Ao parar de rolar, "puxa" para a seção mais visível.
- ❌ **Não usar.** Sequestra o scroll e prejudica acessibilidade e leitura.

### 2.8 Espaçamento de palavras com scrub (`.benefits-intro-w`)
- `word-spacing 0 → 10rem` com scrub ao atravessar a tela: as palavras "se afastam".
- ⚠️ `word-spacing` causa layout. **Adaptação:** `appSpreadWords`, com split em palavras e `x` de cada palavra proporcional à distância do centro (só `transform`). Fica bem num título curto, por exemplo "abrir · revelar · iluminar" na seção A Médica. Opcional.

### 2.9 Bloco que cresce com scrub (`.loc-info-w`)
- `scale 0.75 → 1` + `opacity 0 → 1`, scrub 0,5, de `top 30%` a `bottom bottom`. Ao entrar, dispara o reveal `p`/`ctn`; ao voltar, `hide`.
- **Adaptação:** `appImageZoom mode="grow"`, usado em **Para quem é indicada** (o painel de cards cresce) e no **Contato**.

### 2.10 Scroll horizontal (`.loc-scroll-area`, desktop ≥ 992)
- A altura da área = `scrollWidth` do track. `x: -(scrollWidth - largura)`, ease `horScroll`, scrub 0,25, de `2.5% top` a `97.5% bottom`. As linhas do título se deslocam em ritmos diferentes (`xPercent` -5/25/-15 → 5/-25/25), e as imagens internas fazem um reveal `clip-path: inset(0 100% 0 0)` → `inset(0)` usando `containerAnimation`.
- No mobile, o container vira scroll nativo centralizado.
- **Adaptação:** `appHorizontalScroll` na **Recuperação (linha do tempo)**, só no desktop ≥ 768. No mobile, lista vertical com reveals. Os reveals internos usam `containerAnimation`.

### 2.11 Zoom de fundo com scrub (`.loc-w`)
- A imagem de fundo vai de `scale 1.15 → 1` (origem `center bottom`) entre `top bottom` e `bottom bottom`, scrub 0,25.
- **Adaptação:** `appImageZoom mode="settle"`, usado em **O que é a blefaroplastia** e **A clínica**.

### 2.12 "Mergulho" com fade (`.amen-scroll-area`)
- Área sticky: lista `scale 1 → 2`, wrapper `opacity 1 → 0`, scrub.
- **Adaptação:** não usar como está (o zoom 2× é forte demais). A ideia de **sair de uma seção com leve zoom e fade** entra na saída do Manifesto (scale 1 → 1,08, opacidade 1 → 0).

### 2.13 Janela que se abre (`.arch-scroll-area`, desktop) ⭐
- Seção sticky. Duas camadas com `clip-path: polygon` recortam uma "janela" que **se abre verticalmente** (36% → 18% no topo, 99% → 81% na base) e depois se alarga até a borda. Aí a cena faz `scale 1 → 1,84`, os elementos laterais se afastam (`xPercent ±50`) e o bloco seguinte entra de `scale 0.75 → 1`. O texto revela em `30% top`, e a imagem interna tem parallax de `yPercent 25`.
- **É o padrão mais próximo do conceito "o olhar se abrindo".**
- **Adaptação:** é o coração do `appEyeReveal` em modo **scrub** (ver §4), usado na **seção A Médica** (retrato revelado por uma pálpebra que abre) e, de forma mais curta, no Manifesto.

### 2.14 Rodapé que "fecha" (`.footer-w`)
- O conteúdo anterior (`[data-footer-clip]`) recebe `clip-path: inset(0)` → `inset(8% 22%)` (mobile `inset(4% 32%)`) enquanto o rodapé entra com `scale 0.75 → 1` + `opacity`. Scrub 0,5.
- **Adaptação:** na passagem **Contato → Footer**, a imagem final do Contato se recolhe numa amêndoa ("o olhar descansa"). Desliga no mobile < 768 e vira fade.

### 2.15 Indicador de progresso lateral (`initScrollBar`, desktop)
- Barra vertical fixa com `--progress` e contador `00–100`. O "thumb" pode ser arrastado.
- **Adaptação:** `ScrollProgressComponent` discreto, com filete dourado e número, decorativo (`aria-hidden`), sem arrasto. Só desktop. Opcional.

### 2.16 Hovers
| Clone | Comportamento | Adaptação |
|---|---|---|
| `initNavItemHover` | o texto do link sobe letra a letra (`yPercent -100`) e uma cópia entra por baixo; stagger proporcional à posição horizontal, 0,8s, `Ease` | ✅ `appTextRoll` nos links do header e do menu (`pointer: fine`) |
| `initLinkHover` | sublinhado `scaleX 1 → 0` (origem direita) e volta da esquerda; letras com `rotateY` | ✅ Sublinhado sim; **troca de letras sem rotateY** (só yPercent) |
| `initMagneticEffect` | botão segue o cursor (força 25), volta com `elastic.out` | ⚠️ Usar só o seguimento suave (`power4.out`, 1,6s). **Retorno sem elastic** (bounce proibido). Só nos CTAs principais, em `pointer: fine` |
| `initBtnCircleHover` | arco SVG (`stroke-dasharray`) cresce de 4% a 50% do círculo | ✅ Ótimo para o CTA circular "Entenda o procedimento" e o FAB no desktop. É uma "pálpebra" desenhando |
| `initCardParts` | card mostra título, parágrafo e linha ao passar o mouse | ✅ Cards de "Para quem é indicada" no desktop. No toque e no teclado, conteúdo sempre visível |
| `initPins` | pulso infinito (`repeat: -1`) | ❌ Pulsação contínua proibida (AGENTS §7) |
| `initLogo` | logo gira sem parar, acelerando com a velocidade do scroll | ❌ Giro proibido |
| `initFloatingTips` | tooltip que segue o cursor (`power3`, 2,4s) | ✅ Opcional: rótulo "Passe o mouse para ver depois" no `before-after-reveal` (desktop) |

### 2.17 Componentes interativos
| Clone | Comportamento | Adaptação |
|---|---|---|
| `initAccordion` | um aberto por vez; `height 0 → auto` 1,2s `Out`; ícone + gira -45°; parágrafo com reveal `p`; `ScrollTrigger.refresh()` ao final | ✅ **FAQ.** Construído sobre `<button aria-expanded>` + região, Enter/Espaço, refresh ao abrir |
| `initTabs` | troca de abas: conteúdo antigo `hide` (0,4s), novo com `slide` (wipe diagonal) e textos `h/p/ctn` em sequência | ✅ **Blefaroplastia superior × inferior** (abas acessíveis, `role="tablist"`, setas do teclado) |
| `initTabsHilight` | marcador deslizante sob a aba ativa (x/width, 0,8s, InOut) | ✅ Junto com as abas acima |
| `initSlider` | slider com autoplay de 6s e barra de progresso, pausa fora da tela | ⚠️ Sem autoplay (acessibilidade). Se houver mais de um caso de antes e depois, usar navegação manual com a mesma transição |
| `initModalMenu` | menu em tela cheia: overlay com fade 0,8s, textos `a/h/p/ctn` em reveal, ícone de 2 traços que gira para virar X, `lockScroll`, Esc fecha | ✅ **Menu mobile**, com trap de foco, `aria-expanded` e foco devolvido ao botão. Os textos usam reveal `h` (sem giro) |
| `initModalCta` | modal com `rotateX -90, rotate -25` | ❌ Agressivo. Não usar |
| `initLightbox` / `initImageZoom` | lightbox com zoom/pinch | ❌ Fora do escopo |
| `initPlayPauseVideoScroll` | vídeo toca só quando está visível | ✅ Se os vídeos de `public/` forem usados: `appVideoInView` (muted, playsinline, sem autoplay com `prefers-reduced-motion`) |
| `initCookies` | banner que sobe (`yPercent 100 → 0`) | ⏸️ Só se houver analytics com cookies (LGPD). Por enquanto não há |
| `fitText` | ajusta o font-size para o texto caber na largura | ⚠️ Substituir por `clamp()`/`cqi` em CSS |
| `initIndexCounter` | numera itens "1.0, 2.0…" | ✅ Ideia para os números 01–05 da Jornada |

---

## 3. Mapeamento: animação do clone → seção → diretiva Angular

| # | Seção do novo site | Padrão do clone | Diretiva / componente | Mobile (< 768) | Reduced motion |
|---|---|---|---|---|---|
| 0 | **Loader** | 2.1 portal do preloader | `LoaderComponent` + `appEyeReveal mode="intro"` + `appDrawSvg` | igual, mais curto (0,9s) | sem loader |
| — | **Smooth scroll** | 2.2 Lenis | `ScrollAnimationService` | Lenis com `syncTouch: false` (scroll nativo no toque) | desligado |
| 1 | **Header** | 2.6 troca de tema + 2.16 nav hover + mag. CTA | `HeaderComponent`, `appBgShift`, `appTextRoll`, `appMagnetic` | sem hover/magnético | trocas instantâneas |
| 1b | **Menu mobile** | 2.17 modal menu | `MobileMenuComponent` (reveal `h`/`ctn`) | — | fade curto |
| 2 | **Hero** | 2.1 (entrada) + 2.3 `h` (slogan) + 2.3 `p` | `appEyeReveal mode="enter"`, `appSplitText type="chars"` no slogan, `appSplitText type="lines"` no subtítulo, `appReveal` nos CTAs | igual | conteúdo estático |
| 3 | **Manifesto** | 2.5 hero scroll + 2.13 janela + 2.12 saída | `appEyeReveal mode="scrub"` (amêndoa expande até a tela cheia), `appWordReveal` (palavra a palavra, scrub) | sem sticky: imagem com reveal + texto palavra a palavra | texto visível, sem máscara |
| 4 | **O que é a blefaroplastia** | 2.11 zoom de fundo + 2.4 parallax + 2.3 `line` + 2.17 abas | `appImageZoom mode="settle"`, `appParallax`, `appDrawSvg` (contorno da pálpebra), `TabsComponent` (superior/inferior) | parallax ±7%; abas iguais | sem parallax/zoom; troca de aba instantânea |
| 5 | **Para quem é indicada** | 2.9 bloco cresce + 2.3 `ctn` em stagger + 2.16 card hover | `appImageZoom mode="grow"`, `appReveal` (stagger 0,1) | sem grow; reveals simples | visível |
| 6 | **A médica** | 2.13 janela que se abre ⭐ + 2.4 parallax `img` + 2.8 palavras se afastando | `appEyeReveal mode="scrub"` no retrato, `appParallax`, `appSpreadWords` (opcional) | `appEyeReveal mode="enter"` (sem sticky) | retrato direto |
| 7 | **A jornada do paciente** | sticky (2.5/2.13) + 2.3 `line` + numeração | `appPinSection` + `appDrawSvg` (linha conectando 01–05 com scrub) + `appReveal` por etapa | sem pin: lista vertical, linha desenhada por etapa | lista estática |
| 8 | **Recuperação** | 2.10 scroll horizontal (+ reveals com `containerAnimation`) | `appHorizontalScroll` + `appReveal` | lista vertical com reveals | lista estática |
| 9 | **Casos / bloco educativo** | 2.3 `slide` + 2.17 slider (manual) + tooltip 2.16 | `BeforeAfterRevealComponent` (cortina-pálpebra), `appImageMask` | botão "Ver depois" | troca instantânea |
| 10 | **A clínica** | 2.11 zoom + 2.3 `slide` | `appImageZoom`, `appImageMask` | igual | estático |
| 11 | **FAQ** | 2.17 acordeão | `FaqComponent` (acordeão GSAP `height:auto`) | igual | sem animação de altura |
| 12 | **Contato** | 2.9 grow + 2.14 clip que fecha | `appImageZoom mode="grow"`, `appEyeReveal mode="close"` (scrub inverso) | fade | estático |
| 13 | **Footer** | 2.14 entrada com scale | `appReveal` | igual | estático |
| — | **FAB WhatsApp** | 2.16 arco do botão circular | `WhatsappFabComponent` (entra depois do hero via ScrollTrigger, arco desenha no hover) | sem rótulo; respeita `safe-area` | aparece sem transição |
| — | **Progresso lateral** | 2.15 | `ScrollProgressComponent` (opcional) | oculto | oculto |

**Diretivas criadas (Fase 1, em `src/app/core/animations/`):** `appReveal`, `appSplitText`, `appWordReveal`, `appParallax`, `appImageMask`, `appEyeReveal`, `appDrawSvg`, `appImageZoom`, `appPinSection`, `appHorizontalScroll`, `appBgShift`, `appMagnetic`.
**Diferenças em relação ao plano:**
- O hover de navegação (`appTextRoll`) ficou em **CSS puro** (`.text-roll` no header), sem precisar de JS.
- O hero (revelação em amêndoa, linha da pálpebra e letras do slogan) e o loader rodam em **CSS** desde o primeiro paint, com os mesmos polígonos do `appEyeReveal` (`src/styles/_eye-shapes.scss`). Assim, o LCP não espera o bundle.
- `appSpreadWords` e o indicador de progresso lateral (§2.8 e §2.15, opcionais) não foram implementados.
- O GSAP e o Lenis carregam sob demanda (import dinâmico, depois do `load` + idle). As seções abaixo da dobra usam hidratação incremental (`@defer (hydrate on viewport)`).

**`appMarquee`:** o clone **não tem marquee**, então não foi criado (AGENTS: "cada padrão encontrado no clone vira uma diretiva").

---

## 4. Como o `appEyeReveal` combina com as máscaras do clone

O clone revela quase tudo com **clip-path** (`inset` nas linhas, `polygon` nos slides e na janela da seção "arch") e usa um **portal com cantos arredondados** no loader. O `appEyeReveal` aplica a mesma mecânica com outra forma, a amêndoa.

**Forma:** `clip-path: path()` não aceita porcentagens. Por isso, a máscara é um `<clipPath clipPathUnits="objectBoundingBox">` em SVG inline (coordenadas 0–1, escala com o elemento), com uma amêndoa feita de **duas curvas Bézier** (pálpebra superior e inferior):

```
M 0,0.5  C 0.25,0.5-a  0.75,0.5-a  1,0.5   (pálpebra superior)
         C 0.75,0.5+a  0.25,0.5+a  0,0.5   (pálpebra inferior)
```

`a` é a **abertura** (0 = linha fina/pálpebra fechada → 0,5 = amêndoa cheia → >0,7 = transborda o quadro). O GSAP anima um objeto `{ open, width }` e reescreve o atributo `d` a cada frame. O custo é baixo (um path de 2 curvas) e a mudança é só de pintura, sem layout. A largura também anima (amêndoa estreita → mais larga que o quadro), o que reproduz o `--arch-w` do loader do clone.

**Fases (equivalentes ao clone):**

| Fase | Clone | `appEyeReveal` |
|---|---|---|
| 1. Linha | `animateLine` (`inset` vertical) | `appDrawSvg` desenha o **contorno curvo da pálpebra** (stroke-dashoffset, 0,5s, ease `Write`) |
| 2. Abertura | portal sobe/abre (`--arch-w/-y`, `InOut`) | `open 0 → 0.5` (pálpebra abre verticalmente), `InOut`, ≈0,6s |
| 3. Expansão | "dive" (`--arch-w 125`, ease `diveIn`) + imagem `scale 0.75 → 1` | `open 0.5 → 0.8` e `width 1 → 1.6` (a amêndoa passa das bordas = quadro inteiro), ease `diveIn`; a imagem vai de `scale 1.12 → 1` |
| Total | 3,5–6s | **1,2–1,6s** no hero, **≤ 1,2s** no loader |

**Modos (`input() mode`):**
- `intro`: loader (fases 1 → 3, uma vez por sessão).
- `enter`: ao entrar na tela (`once`, `top 80%`). Usado no hero e no retrato da médica no mobile.
- `scrub`: ligado ao scroll em seção sticky, como a janela da seção "arch" do clone. Usado no Manifesto e no retrato no desktop.
- `close`: inverso com scrub, como o rodapé que "fecha" no clone. Usado na passagem Contato → Footer.
- **variante `curtain`** (em `before-after-reveal`): só a pálpebra superior sobe (curva inferior fixa na base), revelando o DEPOIS por cima do ANTES.

**Sem JS / SSR:** a imagem renderiza **sem máscara**. A classe `.js-anim` no `<html>` (aplicada no browser) é que liga o estado fechado, então o HTML pré-renderizado continua legível. Com `prefers-reduced-motion`, a máscara nunca é aplicada.

---

## 5. Diferenças intencionais em relação ao clone (por regra do AGENTS.md)

| Clone | Projeto | Motivo |
|---|---|---|
| Rotações 3D em letras (`rotateX/Y 90°`) | só `yPercent` mascarado | "evitar giros" |
| `elastic.out` no botão magnético | `power3.out` | "evitar bounces" |
| Loader de 3,5–6s com scroll travado | ≤ 1,2s, sem travar, uma vez por sessão | LCP / AGENTS §4.5 |
| Snap de seções | removido | acessibilidade |
| Logo girando, pulso infinito | removidos | "sem pulsação agressiva", sem giros |
| `word-spacing` animado | `transform` por palavra | só transform/opacity/clip-path |
| Breakpoint 992 | 768 | AGENTS §4.9 |
| Zoom 2× nas transições | 1,08–1,15× | movimento "suave e sofisticado" |

---

## 6. Assets de `public/` e uso proposto

| Arquivo | Dimensões | Conteúdo | Uso proposto | Pendência |
|---|---|---|---|---|
| `logo.png` | 150×150 | Perfil feminino em dourado + "FACIAL CLINIC SALVADOR", **fundo preto** | Header, footer, loader, favicon (provisório) | ⚠️ **Resolução baixa e fundo opaco.** Precisa de SVG ou PNG transparente ≥ 1024px, em versão dourada e versão escura (para fundo claro) |
| `Clínica Facial_ Pálpebra Superior ou Inferior_.png` | 1128×1394 | Rosto frontal, olhar sereno, luz suave. **Texto embutido** ("Pálpebra superior ou inferior?" e "Facial Clinic") | **Hero** (recorte da região dos olhos e sobrancelhas, sem o texto) com `appEyeReveal`, que depois expande no **Manifesto**. Também **og-image** | Recortar para tirar o texto. Confirmar se é banco de imagens ou IA com licença de uso |
| `Avaliação Estética da Região dos Olhos.png` | 1536×1024 | Close do olho com mãos de luva avaliando a pálpebra (sem procedimento) | **O que é a blefaroplastia** (parallax + zoom) ou **Jornada → consulta de avaliação** | Confirmar licença. Close relativamente próximo, mas é avaliação, não cirurgia ✅ |
| `Clínica Facial_ Beleza e Estética.png` | 1128×1394 | Perfil com mão de luva na testa. **Texto embutido** ("Isso não é apenas ESTÉTICA") | **Para quem é indicada** (recorte superior, sem o texto) | Recortar. Confirmar licença |
| `dra.thássia.png` | 480×853 | Retrato da Drª. Thássia, blazer claro, fundo escuro | **A médica** (`appEyeReveal` scrub + parallax) | ⚠️ **480px de largura é pouco** para desktop e retina (≥ 1200px ideal). Pedir o original em alta |
| `827773928_…_n.jpg` | 1080×1350 | **Antes e depois** (paciente masculino), arte de Instagram com selo "Facial Clinic @facialclinic" e etiqueta "Antes x Depois" | ❌ **Não usar como está** | Ver §7 |
| `snapinsta-1795696481382.jpg` | 1088×1344 | **Antes e depois** (paciente feminina), montagem vertical | ❌ **Não usar como está** | Ver §7 |
| `AQP8Fn7S…mp4` | 1280 px de largura, 25s | (não foi possível ver o conteúdo aqui) | A definir: possível fundo de vídeo no **Manifesto** ou na **Clínica** | Perguntar o conteúdo. Se mostrar procedimento ou pós-operatório imediato, não usar |
| `AQPYWa7X…mp4` | 1280 px de largura, 26s | (idem) | A definir | idem |
| `public/casos/` | — | **não existe** | — | — |

**Faltam:** fotos do ambiente da clínica (recepção, consultório), og-image 1200×630 (pode ser gerada do hero), favicon completo (depende do logo vetorial), segunda foto da médica (ambiente ou atendimento) e foto de detalhe para a Recuperação (ex.: textura, objetos de cuidado, nada clínico).

## 7. ⚠️ Antes e depois encontrados: por que não podem ser usados como estão

As duas imagens de antes e depois em `public/` **não atendem à Resolução CFM 2.336/2023 nem às regras do AGENTS.md §6**:
1. **Condições diferentes entre antes e depois:** fundo, iluminação e enquadramento mudam (antes com touca e avental hospitalar, depois em ambiente comum). A regra exige **mesma luz, ângulo e expressão**.
2. **Edição e montagem:** uma delas tem granulação, selo de marca e etiqueta "Antes x Depois" sobrepostos. São artes de rede social, não fotos originais.
3. **Sem o contexto educativo exigido** (indicação, tempo após a cirurgia, aviso de variação de resultados, possíveis complicações).
4. **Sem a confirmação do termo de autorização** de cada paciente.

**Proposta:** a seção de casos começa **desligada** (`cases.enabled = false`) e o bloco educativo "Para quem a blefaroplastia é indicada" entra no lugar. Se houver casos elegíveis, envie os **arquivos originais separados** (antes e depois como arquivos distintos, mesmas condições de foto) para `public/casos/` com as informações de cada caso.

---

## 8. Paleta proposta (extraída do logo)

O logo é **dourado sobre preto**. A proposta é uma base clara e editorial (porcelana/areia, para o site respirar), com o **preto quente do logo** nas seções escuras (hero, manifesto, footer) e o **dourado fosco** só como detalhe.

| Token | Hex | Uso | Contraste (WCAG) |
|---|---|---|---|
| `--c-porcelain` | `#F7F3EE` | fundo principal | — |
| `--c-sand` | `#EDE4D9` | fundo alternado, cards | — |
| `--c-nude` | `#D8C2AE` | blocos, linhas, fundos de imagem (**nunca texto**) | — |
| `--c-cocoa` | `#2B211C` | texto principal, CTA sólido | 14,2:1 sobre porcelana ✅ |
| `--c-cocoa-soft` | `#5C4B40` | texto secundário | 7,5:1 sobre porcelana ✅ |
| `--c-night` | `#14110F` | seções escuras (eco do fundo do logo) | porcelana sobre night 17:1 ✅ |
| `--c-gold` | `#B38F55` | filetes, ícones, contorno da pálpebra, detalhes **sobre fundo escuro** | 6,3:1 sobre night ✅ · 2,7:1 sobre porcelana ❌ (só decorativo no claro) |
| `--c-gold-text` | `#86683A` | rótulos dourados pequenos **sobre fundo claro** | 4,7:1 sobre porcelana ✅ · 4,1:1 sobre areia (só ≥ 18px) |

## 9. Tipografia proposta
- **Títulos:** *Cormorant Garamond* (300/400/500 + itálico 400). Serifa editorial fina, com itálico elegante para palavras-chave ("o *olhar*").
- **Texto:** *Jost* (300/400/500). Sans geométrica e leve, que conversa com o "FACIAL CLINIC" do logo.
- Ambas são OFL, auto-hospedadas em `public/fonts/` (woff2, subset latin + latin-ext), com `font-display: swap` e preload só do peso usado no h1.
