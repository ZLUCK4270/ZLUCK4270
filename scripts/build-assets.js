import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderTokenCss } from './design-tokens.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ASSETS_DIR = resolve(__dirname, '..', 'assets');

const DRAGON_CSS = `
    @keyframes wingFlapA {
      0%, 100% { transform: rotate(-22deg); }
      50% { transform: rotate(20deg); }
    }
    @keyframes wingFlapB {
      0%, 100% { transform: rotate(-16deg); }
      50% { transform: rotate(24deg); }
    }
    @keyframes tailWave {
      0%, 100% { transform: rotate(-7deg); }
      50% { transform: rotate(9deg); }
    }
    @keyframes dragonBob {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }
    @keyframes emberTrail {
      0% { transform: translate(0px, 0px); opacity: 0.9; }
      100% { transform: translate(-18px, 5px); opacity: 0; }
    }

    .dragon-bob { animation: dragonBob 1.1s ease-in-out infinite; }
    .dragon-wing-a { animation: wingFlapA 0.56s ease-in-out infinite; }
    .dragon-wing-b { animation: wingFlapB 0.56s ease-in-out infinite 0.08s; }
    .dragon-tail { animation: tailWave 0.95s ease-in-out infinite; }
    .ember-1 { animation: emberTrail 0.9s ease-out infinite; }
    .ember-2 { animation: emberTrail 0.9s ease-out infinite 0.3s; }
    .ember-3 { animation: emberTrail 0.9s ease-out infinite 0.6s; }
`;

function renderDragonGroup(flipX = false) {
  const inner = `
      <g class="dragon-bob">
        <!-- Trailing Ember Sparks -->
        <circle class="ember-1 fill-accent" cx="-36" cy="2" r="1.8" />
        <circle class="ember-2 fill-accent" cx="-42" cy="-2" r="1.3" />
        <circle class="ember-3 fill-accent" cx="-38" cy="6" r="1.2" />

        <!-- Back Wing -->
        <g transform="translate(-1, -4)">
          <g class="dragon-wing-b">
            <path d="M 0 0 L -14 -20 L -2 -16 L 6 -21 L 8 -4 Z" class="bg-recessed stroke-strong" stroke-width="1" stroke-linejoin="round" />
          </g>
        </g>

        <!-- Articulated Waving Tail -->
        <g transform="translate(-12, 2)">
          <g class="dragon-tail">
            <path d="M 0 0 Q -12 5 -22 -2 L -27 -5 L -22 1 Q -11 8 0 4 Z" class="bg-elevated stroke-strong" stroke-width="1" stroke-linejoin="round" />
            <polygon points="-24,-3 -29,-6 -24,0" class="fill-accent" />
          </g>
        </g>

        <!-- Dragon Torso & Dorsal Crest -->
        <path d="M -14 2 Q -2 -5 12 0 Q 19 2 24 -5 L 28 -4 Q 23 5 12 6 Q -2 8 -14 4 Z" class="bg-elevated stroke-strong" stroke-width="1.1" stroke-linejoin="round" />
        <path d="M -8 -2 L -5 -6 L -2 -2 L 1 -6 L 4 -2 L 8 -5 L 10 -1" fill="none" class="stroke-accent" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />

        <!-- Horned Head & Terracotta Eye -->
        <g transform="translate(24, -6)">
          <path d="M -4 2 L 2 -4 L 13 -1 L 16 3 L 7 5 L -2 5 Z" class="bg-hover stroke-strong" stroke-width="1.1" stroke-linejoin="round" />
          <path d="M 1 -3 L -6 -9 L 4 -4 M 3 -3 L -2 -8" fill="none" class="stroke-accent" stroke-width="1.2" stroke-linecap="round" />
          <circle cx="9" cy="0.5" r="1.5" class="fill-accent" />
        </g>

        <!-- Front Articulated Wing -->
        <g transform="translate(2, -1)">
          <g class="dragon-wing-a">
            <path d="M 0 0 L -16 -24 L -4 -18 L 4 -25 L 9 -14 L 10 -2 Z" class="bg-elevated stroke-accent" stroke-width="1.1" stroke-linejoin="round" />
            <path d="M -1 -1 L -12 -18 M 1 -1 L 3 -19" fill="none" class="stroke-strong" stroke-width="0.9" />
          </g>
        </g>
      </g>`;

  return flipX ? `<g transform="scale(-1, 1)">${inner}</g>` : inner;
}

function renderProgrammerWorkstation() {
  return `
  <!-- Right Column: Animated Programmer Workstation -->
  <g transform="translate(534, 48)">
    <!-- Desk Slab & Legs -->
    <rect x="6" y="166" width="286" height="9" rx="3" class="bg-surface stroke-subtle" stroke-width="1" />
    <rect x="24" y="175" width="7" height="22" rx="2" class="bg-recessed stroke-subtle" stroke-width="1" />
    <rect x="267" y="175" width="7" height="22" rx="2" class="bg-recessed stroke-subtle" stroke-width="1" />

    <!-- Wide Monitor & Stand -->
    <rect x="168" y="140" width="28" height="26" class="bg-elevated stroke-subtle" stroke-width="1" />
    <rect x="148" y="160" width="68" height="6" rx="2" class="bg-elevated stroke-strong" stroke-width="1" />
    <rect x="98" y="26" width="168" height="114" rx="7" class="bg-recessed stroke-strong" stroke-width="1.2" />
    <rect x="106" y="34" width="152" height="96" rx="4" class="bg-surface stroke-subtle" stroke-width="1" />

    <!-- Window Header Dots -->
    <circle cx="116" cy="43" r="2.2" class="fill-accent" />
    <circle cx="124" cy="43" r="2.2" class="fill-muted" />
    <circle cx="132" cy="43" r="2.2" class="fill-muted" />
    <line x1="106" y1="51" x2="258" y2="51" class="stroke-subtle" stroke-width="1" />

    <!-- Live Typing Code Lines -->
    <g transform="translate(116, 61)">
      <rect class="code-l1 fill-accent" x="0" y="0" width="84" height="5" rx="2" />
    </g>
    <g transform="translate(124, 74)">
      <rect class="code-l2 bg-hover" x="0" y="0" width="108" height="5" rx="2" />
    </g>
    <g transform="translate(124, 87)">
      <rect class="code-l3 bg-elevated" x="0" y="0" width="72" height="5" rx="2" />
    </g>
    <g transform="translate(116, 100)">
      <rect class="code-l4 fill-accent" x="0" y="0" width="96" height="5" rx="2" />
    </g>
    <g transform="translate(124, 113)">
      <rect class="code-l5 bg-hover" x="0" y="0" width="64" height="5" rx="2" />
    </g>

    <!-- Mechanical Keyboard -->
    <rect x="92" y="160" width="46" height="6" rx="2" class="bg-elevated stroke-strong" stroke-width="1" />

    <!-- Minimalist Programmer Silhouette -->
    <rect x="16" y="106" width="9" height="56" rx="3" class="bg-recessed stroke-subtle" stroke-width="1" />
    <path d="M 27 166 C 27 132, 42 122, 57 122 C 72 122, 81 133, 83 166 Z" class="bg-elevated stroke-strong" stroke-width="1.1" />
    <g class="dev-head" transform="translate(55, 98)">
      <circle cx="0" cy="0" r="15" class="bg-hover stroke-strong" stroke-width="1.1" />
      <rect x="2" y="-4" width="13" height="5" rx="2" class="fill-accent" />
    </g>
    <!-- Typing Forearms -->
    <g transform="translate(74, 146)">
      <rect class="dev-hand-l bg-hover stroke-strong" x="0" y="0" width="24" height="6" rx="3" stroke-width="1" />
    </g>
    <g transform="translate(78, 152)">
      <rect class="dev-hand-r bg-elevated stroke-strong" x="0" y="0" width="26" height="6" rx="3" stroke-width="1" />
    </g>

    <!-- Coffee Mug & Rising Steam -->
    <g transform="translate(262, 144)">
      <rect x="0" y="0" width="18" height="22" rx="3" class="bg-elevated stroke-strong" stroke-width="1" />
      <path d="M 18 5 H 23 V 15 H 18" fill="none" class="stroke-strong" stroke-width="1.2" stroke-linejoin="round" />
      <path class="steam-1 stroke-muted" d="M 6 -4 Q 3 -10 7 -15" fill="none" stroke-width="1.2" stroke-linecap="round" />
      <path class="steam-2 stroke-muted" d="M 12 -3 Q 15 -9 11 -14" fill="none" stroke-width="1.2" stroke-linecap="round" />
    </g>
  </g>`;
}

function renderHeroSvg() {
  const css = renderTokenCss(`
    ${DRAGON_CSS}
    @keyframes dragonHero {
      0% { transform: translate(-110px, 28px); opacity: 0; }
      3% { opacity: 1; }
      17% { transform: translate(420px, 16px); opacity: 1; }
      31% { opacity: 1; }
      34% { transform: translate(950px, 24px); opacity: 0; }
      100% { transform: translate(950px, 24px); opacity: 0; }
    }
    @keyframes devBob {
      0%, 100% { transform: translate(55px, 98px); }
      50% { transform: translate(55px, 96px); }
    }
    @keyframes handTapL {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(2px); }
    }
    @keyframes handTapR {
      0%, 100% { transform: translateY(2px); }
      50% { transform: translateY(0px); }
    }
    @keyframes steamRise {
      0% { transform: translateY(2px); opacity: 0; }
      35% { opacity: 0.75; }
      100% { transform: translateY(-10px); opacity: 0; }
    }
    @keyframes codeType {
      0%, 10% { transform: scaleX(0.12); opacity: 0.45; }
      45%, 88% { transform: scaleX(1); opacity: 1; }
      100% { transform: scaleX(0.12); opacity: 0.45; }
    }
    @keyframes calmPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.45; }
    }
    @keyframes cursorBlink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }

    @keyframes line1Show {
      0%, 2% { opacity: 1; }
      30% { opacity: 1; }
      33.33%, 100% { opacity: 0; }
    }
    @keyframes line2Show {
      0%, 33.33% { opacity: 0; }
      35%, 63% { opacity: 1; }
      66.66%, 100% { opacity: 0; }
    }
    @keyframes line3Show {
      0%, 66.66% { opacity: 0; }
      68%, 96% { opacity: 1; }
      100% { opacity: 0; }
    }

    @keyframes reveal1 {
      0% { transform: translateX(-414px); }
      14%, 33.33% { transform: translateX(0px); }
      100% { transform: translateX(0px); }
    }
    @keyframes reveal2 {
      0%, 33.33% { transform: translateX(-414px); }
      48%, 66.66% { transform: translateX(0px); }
      100% { transform: translateX(0px); }
    }
    @keyframes reveal3 {
      0%, 66.66% { transform: translateX(-414px); }
      81%, 100% { transform: translateX(0px); }
    }

    .dragon-flight-1 { animation: dragonHero 18s linear infinite; }
    .dev-head { animation: devBob 3.6s ease-in-out infinite; }
    .dev-hand-l { animation: handTapL 0.42s ease-in-out infinite; }
    .dev-hand-r { animation: handTapR 0.42s ease-in-out infinite; }
    .steam-1 { animation: steamRise 2.8s ease-out infinite; }
    .steam-2 { animation: steamRise 2.8s ease-out infinite 1.4s; }
    .code-l1 { animation: codeType 4.8s ease-in-out infinite; }
    .code-l2 { animation: codeType 4.8s ease-in-out infinite 0.5s; }
    .code-l3 { animation: codeType 4.8s ease-in-out infinite 1.0s; }
    .code-l4 { animation: codeType 4.8s ease-in-out infinite 1.5s; }
    .code-l5 { animation: codeType 4.8s ease-in-out infinite 2.0s; }
    .status-dot { animation: calmPulse 3.2s ease-in-out infinite; }
    .cursor { animation: cursorBlink 1s step-end infinite; }

    .t-line-1 { animation: line1Show 12s linear infinite; }
    .t-line-2 { animation: line2Show 12s linear infinite; opacity: 0; }
    .t-line-3 { animation: line3Show 12s linear infinite; opacity: 0; }
    .clip-r1 { animation: reveal1 12s steps(44, end) infinite; }
    .clip-r2 { animation: reveal2 12s steps(40, end) infinite; }
    .clip-r3 { animation: reveal3 12s steps(48, end) infinite; }

    @media (prefers-reduced-motion: reduce) {
      .dragon-flight-1, .dragon-bob, .dragon-wing-a, .dragon-wing-b, .dragon-tail,
      .ember-1, .ember-2, .ember-3, .dev-head, .dev-hand-l, .dev-hand-r,
      .steam-1, .steam-2, .code-l1, .code-l2, .code-l3, .code-l4, .code-l5,
      .status-dot, .cursor, .t-line-1, .t-line-2, .t-line-3,
      .clip-r1, .clip-r2, .clip-r3 {
        animation: none !important;
      }
      .dragon-flight-1 { transform: translate(774px, 24px) !important; opacity: 1 !important; }
      .t-line-1 { opacity: 1 !important; }
      .t-line-2, .t-line-3 { opacity: 0 !important; }
      .clip-r1 { transform: translateX(0px) !important; }
    }
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 272" width="100%" role="img" aria-labelledby="hero-title hero-desc">
  <title id="hero-title">Luciano Acuña (@ZLUCK4270) — Ingeniería de Software e IA</title>
  <desc id="hero-desc">Cabecera editorial integrada con programador animado escribiendo código y dragón vectorial patrullando el perfil.</desc>

  <defs>
    <clipPath id="heroDragonClip">
      <rect x="0" y="0" width="840" height="272" />
    </clipPath>
    <clipPath id="typeClip1">
      <rect class="clip-r1" x="56" y="201" width="414" height="28" />
    </clipPath>
    <clipPath id="typeClip2">
      <rect class="clip-r2" x="56" y="201" width="414" height="28" />
    </clipPath>
    <clipPath id="typeClip3">
      <rect class="clip-r3" x="56" y="201" width="414" height="28" />
    </clipPath>
  </defs>

  ${css}

  <!-- Transparent Canvas -->
  <rect x="0" y="0" width="840" height="272" class="bg-canvas" />

  <!-- Editorial Left Column -->
  <g>
    <rect x="8" y="18" width="206" height="26" rx="4" class="bg-surface stroke-subtle" stroke-width="1" />
    <circle class="status-dot fill-success" cx="23" cy="31" r="3.5" />
    <text x="36" y="35" class="font-sans text-secondary" font-size="12" font-weight="500">Lima, Perú · SENATI</text>

    <text x="8" y="104" class="font-sans heading-tight text-primary" font-size="44" font-weight="700">Luciano Acuña</text>
    <text x="8" y="138" font-size="16">
      <tspan class="font-mono text-accent" font-weight="600">@ZLUCK4270</tspan>
      <tspan class="font-sans text-secondary" font-weight="500"> · Ingeniería de Software e IA</tspan>
    </text>
    <text x="8" y="162" class="font-sans text-muted" font-size="14" font-weight="400">Full Stack Developer &amp; AI Systems Builder</text>

    <!-- Focus Console Strip -->
    <rect x="8" y="192" width="496" height="44" rx="6" class="bg-surface stroke-subtle" stroke-width="1" />
    <rect x="20" y="204" width="26" height="20" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="33" y="218" text-anchor="middle" class="font-mono text-accent" font-size="11.5" font-weight="700">&gt;_</text>

    <g class="t-line-1" clip-path="url(#typeClip1)">
      <text x="56" y="219" class="font-mono text-primary" font-size="13" font-weight="500">Ingeniería de Software con Inteligencia Artificial</text>
    </g>
    <g class="t-line-2" clip-path="url(#typeClip2)">
      <text x="56" y="219" class="font-mono text-primary" font-size="13" font-weight="500">Desarrollador Full Stack &amp; Analista de Datos</text>
    </g>
    <g class="t-line-3" clip-path="url(#typeClip3)">
      <text x="56" y="219" class="font-mono text-primary" font-size="13" font-weight="500">Construyendo arquitecturas escalables y sistemas RAG</text>
    </g>

    <rect class="cursor fill-accent" x="480" y="205" width="7" height="18" rx="1.5" />
  </g>

  ${renderProgrammerWorkstation()}

  <!-- Synchronized Dragon Flight (Phase 1: 0% -> 34%) -->
  <g clip-path="url(#heroDragonClip)">
    <g class="dragon-flight-1">
      ${renderDragonGroup(false)}
    </g>
  </g>

  <line x1="8" y1="266" x2="832" y2="266" class="stroke-subtle" stroke-width="1" />
</svg>
`;
}

function renderAboutBentoSvg() {
  const css = renderTokenCss(`
    @keyframes floatRestrained {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3px); }
    }
    @keyframes nodeBreath {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.45; }
    }
    .iso-a { animation: floatRestrained 5.2s ease-in-out infinite; }
    .iso-b { animation: floatRestrained 5.2s ease-in-out infinite 1.3s; }
    .iso-c { animation: floatRestrained 5.2s ease-in-out infinite 2.6s; }
    .iso-d { animation: floatRestrained 5.2s ease-in-out infinite 3.9s; }
    .pulse { animation: nodeBreath 3.4s ease-in-out infinite; }

    @media (prefers-reduced-motion: reduce) {
      .iso-a, .iso-b, .iso-c, .iso-d, .pulse { animation: none !important; }
    }
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 278" width="100%" role="img" aria-labelledby="about-title about-desc">
  <title id="about-title">Sobre mí — Luciano Acuña</title>
  <desc id="about-desc">Cuadrícula editorial transparente de cuatro tarjetas con formación, desarrollo Full Stack, IA y datos, e impacto práctico.</desc>

  ${css}

  <!-- Transparent Canvas -->
  <rect x="0" y="0" width="840" height="278" class="bg-canvas" />

  <!-- Editorial Section Header -->
  <text x="8" y="22" class="font-mono text-accent" font-size="12" font-weight="700">01</text>
  <text x="32" y="22" class="font-sans heading-tight text-primary" font-size="16" font-weight="700">Sobre mí</text>
  <text x="832" y="22" text-anchor="end" class="font-sans text-muted" font-size="12">Perfil técnico · Lima, Perú</text>
  <line x1="8" y1="32" x2="832" y2="32" class="stroke-subtle" stroke-width="1" />

  <!-- Card 1: Formación -->
  <g transform="translate(8, 46)">
    <rect width="404" height="108" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <g transform="translate(34, 34)">
      <polygon points="0,-9 13,-2.5 0,4 -13,-2.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <g class="iso-a" transform="translate(0, -5)">
        <polygon points="0,-9 13,-2.5 0,4 -13,-2.5" class="fill-accent stroke-strong" stroke-width="1" />
        <polygon points="-13,-2.5 0,4 0,12 -13,5.5" class="bg-elevated stroke-strong" stroke-width="1" />
        <polygon points="13,-2.5 0,4 0,12 13,5.5" class="bg-recessed stroke-strong" stroke-width="1" />
      </g>
    </g>
    <text x="60" y="32" class="font-sans heading-tight text-primary" font-size="15" font-weight="700">Formación</text>
    <rect x="322" y="18" width="66" height="20" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="355" y="31.5" text-anchor="middle" class="font-mono text-secondary" font-size="10.5" font-weight="600">SENATI</text>
    <text x="18" y="68" class="font-sans text-secondary" font-size="13">Estudiante de Ingeniería de Software con</text>
    <text x="18" y="88" class="font-sans text-secondary" font-size="13">Inteligencia Artificial en <tspan class="text-primary" font-weight="600">SENATI</tspan>, desde Lima, Perú.</text>
  </g>

  <!-- Card 2: Desarrollo Full Stack -->
  <g transform="translate(428, 46)">
    <rect width="404" height="108" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <g transform="translate(34, 34)">
      <polygon points="0,0 13,5.5 0,11 -13,5.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon class="iso-b bg-hover stroke-strong" points="0,-6 13,-0.5 0,5 -13,-0.5" stroke-width="1" />
      <polygon class="iso-a fill-accent stroke-strong" points="0,-12 13,-6.5 0,-1 -13,-6.5" stroke-width="1" />
    </g>
    <text x="60" y="32" class="font-sans heading-tight text-primary" font-size="15" font-weight="700">Desarrollo Full Stack</text>
    <rect x="310" y="18" width="78" height="20" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="349" y="31.5" text-anchor="middle" class="font-sans text-secondary" font-size="10.5" font-weight="600">Web Apps</text>
    <text x="18" y="68" class="font-sans text-secondary" font-size="13">Construcción de aplicaciones web modernas y</text>
    <text x="18" y="88" class="font-sans text-secondary" font-size="13">escalables con <tspan class="text-primary" font-weight="600">TypeScript, JavaScript y Python</tspan>.</text>
  </g>

  <!-- Card 3: IA y Datos -->
  <g transform="translate(8, 166)">
    <rect width="404" height="108" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <g transform="translate(34, 34)">
      <line x1="-10" y1="6" x2="0" y2="-4" class="stroke-strong" stroke-width="1.2" />
      <line x1="10" y1="6" x2="0" y2="-4" class="stroke-strong" stroke-width="1.2" />
      <g class="iso-c" transform="translate(0, -4)">
        <polygon points="0,-8 10,-3.5 0,1 -10,-3.5" class="fill-accent stroke-strong" stroke-width="1" />
        <polygon points="-10,-3.5 0,1 0,8 -10,3.5" class="bg-elevated stroke-strong" stroke-width="1" />
        <polygon points="10,-3.5 0,1 0,8 10,3.5" class="bg-recessed stroke-strong" stroke-width="1" />
      </g>
      <circle class="pulse fill-accent" cx="-10" cy="7" r="2.2" />
      <circle class="pulse fill-accent" cx="10" cy="7" r="2.2" />
    </g>
    <text x="60" y="32" class="font-sans heading-tight text-primary" font-size="15" font-weight="700">IA y Datos</text>
    <rect x="302" y="18" width="86" height="20" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="345" y="31.5" text-anchor="middle" class="font-mono text-secondary" font-size="10.5" font-weight="600">RAG · Data</text>
    <text x="18" y="68" class="font-sans text-secondary" font-size="13">Arquitecturas con IA (<tspan class="text-primary" font-weight="600">sistemas RAG</tspan> y búsqueda</text>
    <text x="18" y="88" class="font-sans text-secondary" font-size="13">visual multimodal), automatización y dashboards.</text>
  </g>

  <!-- Card 4: Impacto Práctico -->
  <g transform="translate(428, 166)">
    <rect width="404" height="108" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <g transform="translate(34, 34)">
      <g transform="translate(-8, 4)">
        <polygon points="0,-5 7,-2 0,1 -7,-2" class="bg-hover stroke-strong" stroke-width="1" />
        <polygon points="-7,-2 0,1 0,8 -7,5" class="bg-elevated stroke-strong" stroke-width="1" />
        <polygon points="7,-2 0,1 0,8 7,5" class="bg-recessed stroke-strong" stroke-width="1" />
      </g>
      <g class="iso-d" transform="translate(6, -3)">
        <polygon points="0,-7 9,-3 0,1 -9,-3" class="fill-accent stroke-strong" stroke-width="1" />
        <polygon points="-9,-3 0,1 0,10 -9,6" class="bg-elevated stroke-strong" stroke-width="1" />
        <polygon points="9,-3 0,1 0,10 9,6" class="bg-recessed stroke-strong" stroke-width="1" />
      </g>
    </g>
    <text x="60" y="32" class="font-sans heading-tight text-primary" font-size="15" font-weight="700">Impacto Práctico</text>
    <rect x="300" y="18" width="88" height="20" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="344" y="31.5" text-anchor="middle" class="font-sans text-secondary" font-size="10.5" font-weight="600">End-to-end</text>
    <text x="18" y="68" class="font-sans text-secondary" font-size="13">Transformar problemas reales en productos</text>
    <text x="18" y="88" class="font-sans text-secondary" font-size="13">funcionales, hackathons y proyectos técnicos.</text>
  </g>
</svg>
`;
}

function renderTechChip(label, x, y, width) {
  return `<rect x="${x}" y="${y}" width="${width}" height="28" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
      <text x="${x + width / 2}" y="${y + 18}" text-anchor="middle" class="font-sans text-primary" font-size="12.5" font-weight="500">${label}</text>`;
}

function renderTechStackSvg() {
  const css = renderTokenCss(`
    ${DRAGON_CSS}
    @keyframes axisSignal {
      0% { stroke-dashoffset: 100; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes hubRest {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3px); }
    }
    @keyframes dragonStack {
      0%, 33.9% { transform: translate(950px, 348px); opacity: 0; }
      36% { opacity: 1; }
      51% { transform: translate(420px, 345px); opacity: 1; }
      65% { opacity: 1; }
      68%, 100% { transform: translate(-110px, 348px); opacity: 0; }
    }
    .signal-line { stroke-dasharray: 10 22; animation: axisSignal 4.5s linear infinite; }
    .hub { animation: hubRest 5.4s ease-in-out infinite; }
    .dragon-flight-2 { animation: dragonStack 18s linear infinite; }

    @media (prefers-reduced-motion: reduce) {
      .signal-line, .hub, .dragon-flight-2, .dragon-bob,
      .dragon-wing-a, .dragon-wing-b, .dragon-tail, .ember-1, .ember-2, .ember-3 {
        animation: none !important;
      }
      .dragon-flight-2 { opacity: 0 !important; }
    }
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 368" width="100%" role="img" aria-labelledby="stack-title stack-desc">
  <title id="stack-title">Stack técnico — Luciano Acuña</title>
  <desc id="stack-desc">Ecosistema tecnológico transparente organizado en Lenguajes, Frontend &amp; UI, Backend &amp; Datos y Herramientas &amp; Cloud.</desc>

  <defs>
    <clipPath id="stackDragonClip">
      <rect x="0" y="320" width="840" height="48" />
    </clipPath>
  </defs>

  ${css}

  <!-- Transparent Canvas -->
  <rect x="0" y="0" width="840" height="368" class="bg-canvas" />

  <!-- Editorial Header -->
  <text x="8" y="22" class="font-mono text-accent" font-size="12" font-weight="700">02</text>
  <text x="32" y="22" class="font-sans heading-tight text-primary" font-size="16" font-weight="700">Stack técnico</text>
  <text x="832" y="22" text-anchor="end" class="font-mono text-muted" font-size="11.5">21 tecnologías</text>
  <line x1="8" y1="32" x2="832" y2="32" class="stroke-subtle" stroke-width="1" />

  <!-- Subtle Structural Axes & Isometric Junction -->
  <g fill="none" stroke-width="1">
    <path d="M 412 110 H 428 M 412 256 H 428 M 210 174 V 190 M 630 174 V 190" class="stroke-subtle" />
    <path class="signal-line stroke-accent" d="M 412 110 H 428 M 412 256 H 428 M 210 174 V 190 M 630 174 V 190" stroke-opacity="0.7" />
  </g>
  <g transform="translate(420, 182)">
    <g class="hub">
      <polygon points="0,-9 11,-3.5 0,2 -11,-3.5" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-11,-3.5 0,2 0,10 -11,4.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="11,-3.5 0,2 0,10 11,4.5" class="bg-recessed stroke-strong" stroke-width="1" />
    </g>
  </g>

  <!-- Panel 1: Lenguajes -->
  <g transform="translate(8, 46)">
    <rect width="404" height="128" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <text x="18" y="26" class="font-sans heading-tight text-primary" font-size="14" font-weight="700">Lenguajes</text>
    <text x="386" y="26" text-anchor="end" class="font-mono text-muted" font-size="11">04</text>
    <line x1="16" y1="38" x2="388" y2="38" class="stroke-subtle" stroke-width="1" />
    <g transform="translate(16, 52)">
      ${renderTechChip('TypeScript', 0, 0, 98)}
      ${renderTechChip('JavaScript', 106, 0, 98)}
      ${renderTechChip('Python', 212, 0, 80)}
      ${renderTechChip('SQL', 300, 0, 54)}
    </g>
  </g>

  <!-- Panel 2: Frontend & UI -->
  <g transform="translate(428, 46)">
    <rect width="404" height="128" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <text x="18" y="26" class="font-sans heading-tight text-primary" font-size="14" font-weight="700">Frontend &amp; UI</text>
    <text x="386" y="26" text-anchor="end" class="font-mono text-muted" font-size="11">05</text>
    <line x1="16" y1="38" x2="388" y2="38" class="stroke-subtle" stroke-width="1" />
    <g transform="translate(16, 52)">
      ${renderTechChip('React', 0, 0, 74)}
      ${renderTechChip('Next.js', 82, 0, 82)}
      ${renderTechChip('Tailwind CSS', 172, 0, 114)}
      ${renderTechChip('HTML5', 0, 36, 78)}
      ${renderTechChip('CSS3', 86, 36, 70)}
    </g>
  </g>

  <!-- Panel 3: Backend & Datos -->
  <g transform="translate(8, 190)">
    <rect width="404" height="132" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <text x="18" y="26" class="font-sans heading-tight text-primary" font-size="14" font-weight="700">Backend &amp; Datos</text>
    <text x="386" y="26" text-anchor="end" class="font-mono text-muted" font-size="11">07</text>
    <line x1="16" y1="38" x2="388" y2="38" class="stroke-subtle" stroke-width="1" />
    <g transform="translate(16, 52)">
      ${renderTechChip('Node.js', 0, 0, 82)}
      ${renderTechChip('FastAPI', 90, 0, 80)}
      ${renderTechChip('PostgreSQL', 178, 0, 102)}
      ${renderTechChip('MySQL', 288, 0, 66)}
      ${renderTechChip('SQLite', 0, 36, 72)}
      ${renderTechChip('Supabase', 80, 36, 92)}
      ${renderTechChip('Qdrant', 180, 36, 78)}
    </g>
  </g>

  <!-- Panel 4: Herramientas & Cloud -->
  <g transform="translate(428, 190)">
    <rect width="404" height="132" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <text x="18" y="26" class="font-sans heading-tight text-primary" font-size="14" font-weight="700">Herramientas &amp; Cloud</text>
    <text x="386" y="26" text-anchor="end" class="font-mono text-muted" font-size="11">05</text>
    <line x1="16" y1="38" x2="388" y2="38" class="stroke-subtle" stroke-width="1" />
    <g transform="translate(16, 52)">
      ${renderTechChip('Docker', 0, 0, 80)}
      ${renderTechChip('Git', 88, 0, 56)}
      ${renderTechChip('GitHub', 152, 0, 80)}
      ${renderTechChip('Vercel', 0, 36, 76)}
      ${renderTechChip('Linux', 84, 36, 72)}
    </g>
  </g>

  <!-- Dedicated Dragon Patrol Corridor (Phase 2: 34% -> 68%, right to left) -->
  <line x1="8" y1="352" x2="832" y2="352" class="stroke-subtle" stroke-width="1" stroke-dasharray="3 6" />
  <g clip-path="url(#stackDragonClip)">
    <g class="dragon-flight-2">
      ${renderDragonGroup(true)}
    </g>
  </g>
</svg>
`;
}

function renderProjectSirepSvg() {
  const css = renderTokenCss(`
    @keyframes flowBeam { 0% { stroke-dashoffset: 84; } 100% { stroke-dashoffset: 0; } }
    @keyframes floatA { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
    @keyframes floatB { 0%, 100% { transform: translateY(-2px); } 50% { transform: translateY(3px); } }
    .beam { stroke-dasharray: 8 14; animation: flowBeam 3.2s linear infinite; }
    .iso-1 { animation: floatA 4.8s ease-in-out infinite; }
    .iso-2 { animation: floatB 4.8s ease-in-out infinite 0.8s; }
    .iso-3 { animation: floatA 4.8s ease-in-out infinite 1.6s; }

    @media (prefers-reduced-motion: reduce) {
      .beam, .iso-1, .iso-2, .iso-3 { animation: none !important; }
    }
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 414 256" width="100%" role="img" aria-labelledby="sirep-title sirep-desc">
  <title id="sirep-title">Proyecto destacado: SIREP</title>
  <desc id="sirep-desc">Tarjeta editorial de SIREP: aplicación web Full Stack para digitalización e ingesta automatizada de reportes técnicos con bot de Telegram.</desc>

  ${css}

  <!-- Transparent margin + Translucent Surface Card -->
  <rect x="0" y="0" width="414" height="256" class="bg-canvas" />
  <rect x="1" y="1" width="412" height="254" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />

  <!-- Top Row -->
  <text x="20" y="27" class="font-mono text-accent" font-size="11.5" font-weight="700">03.1</text>
  <text x="54" y="27" class="font-sans text-muted" font-size="12" font-weight="500">Full Stack · Tiempo real</text>
  <line x1="20" y1="38" x2="394" y2="38" class="stroke-subtle" stroke-width="1" />

  <!-- Title + Matte 3D Isometric Mini-Pipeline -->
  <text x="20" y="70" class="font-sans heading-tight text-primary" font-size="24" font-weight="700">SIREP</text>
  <text x="20" y="90" class="font-sans text-secondary" font-size="12.5" font-weight="500">Ingesta y reportes en tiempo real</text>

  <g transform="translate(336, 68)">
    <path d="M -36 8 L 0 -6 L 36 8" fill="none" class="stroke-strong" stroke-width="1.4" />
    <path class="beam stroke-accent" d="M -36 8 L 0 -6 L 36 8" fill="none" stroke-width="1.4" stroke-linecap="round" />
    <g class="iso-1" transform="translate(-36, 7)">
      <polygon points="0,-7 10,-2.5 0,2 -10,-2.5" class="bg-hover stroke-strong" stroke-width="1" />
      <polygon points="-10,-2.5 0,2 0,10 -10,5.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="10,-2.5 0,2 0,10 10,5.5" class="bg-recessed stroke-strong" stroke-width="1" />
    </g>
    <g class="iso-2" transform="translate(0, -9)">
      <polygon points="0,-9 12,-3.5 0,2 -12,-3.5" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-12,-3.5 0,2 0,12 -12,6.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="12,-3.5 0,2 0,12 12,6.5" class="bg-recessed stroke-strong" stroke-width="1" />
    </g>
    <g class="iso-3" transform="translate(36, 7)">
      <polygon points="0,-7 10,-2.5 0,2 -10,-2.5" class="bg-hover stroke-strong" stroke-width="1" />
      <polygon points="-10,-2.5 0,2 0,10 -10,5.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="10,-2.5 0,2 0,10 10,5.5" class="bg-recessed stroke-strong" stroke-width="1" />
    </g>
  </g>

  <!-- Description -->
  <text x="20" y="116" class="font-sans text-secondary" font-size="13">Aplicación web Full Stack para digitalización e</text>
  <text x="20" y="135" class="font-sans text-secondary" font-size="13">ingesta automatizada de reportes técnicos, con</text>
  <text x="20" y="154" class="font-sans text-secondary" font-size="13">procesamiento en vivo y módulo bot en Telegram.</text>

  <!-- Tech Tags -->
  <g transform="translate(20, 172)">
    <rect width="68" height="24" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="34" y="16" text-anchor="middle" class="font-sans text-secondary" font-size="11.5" font-weight="500">Next.js</text>

    <rect x="76" y="0" width="48" height="24" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="100" y="16" text-anchor="middle" class="font-sans text-secondary" font-size="11.5" font-weight="500">Bun</text>

    <rect x="132" y="0" width="78" height="24" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="171" y="16" text-anchor="middle" class="font-sans text-secondary" font-size="11.5" font-weight="500">Supabase</text>

    <rect x="218" y="0" width="102" height="24" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="269" y="16" text-anchor="middle" class="font-sans text-secondary" font-size="11.5" font-weight="500">Telegram Bot</text>
  </g>

  <!-- Footer CTA Row -->
  <line x1="20" y1="210" x2="394" y2="210" class="stroke-subtle" stroke-width="1" />
  <text x="20" y="236" class="font-mono text-muted" font-size="11.5">ZLUCK4270/SIREP</text>
  <rect x="264" y="220" width="130" height="26" rx="5" class="fill-accent" />
  <text x="329" y="237" text-anchor="middle" class="font-sans text-on-accent" font-size="11.5" font-weight="700">Ver repositorio →</text>
</svg>
`;
}

function renderProjectRagSvg() {
  const css = renderTokenCss(`
    @keyframes crystalA { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
    @keyframes crystalB { 0%, 100% { transform: translateY(-3px); } 50% { transform: translateY(3px); } }
    @keyframes pulseNode { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
    .crys-a { animation: crystalA 5.0s ease-in-out infinite; }
    .crys-b { animation: crystalB 5.4s ease-in-out infinite; }
    .node { animation: pulseNode 3.4s ease-in-out infinite; }

    @media (prefers-reduced-motion: reduce) {
      .crys-a, .crys-b, .node { animation: none !important; }
    }
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 414 256" width="100%" role="img" aria-labelledby="rag-title rag-desc">
  <title id="rag-title">Proyecto destacado: RAG-V2</title>
  <desc id="rag-desc">Tarjeta editorial de RAG-V2: motor de búsqueda visual multimodal sobre bases vectoriales.</desc>

  ${css}

  <!-- Transparent margin + Translucent Surface Card -->
  <rect x="0" y="0" width="414" height="256" class="bg-canvas" />
  <rect x="1" y="1" width="412" height="254" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />

  <!-- Top Row -->
  <text x="20" y="27" class="font-mono text-accent" font-size="11.5" font-weight="700">03.2</text>
  <text x="54" y="27" class="font-sans text-muted" font-size="12" font-weight="500">IA · Base vectorial</text>
  <line x1="20" y1="38" x2="394" y2="38" class="stroke-subtle" stroke-width="1" />

  <!-- Title + Matte 3D Isometric Stacked Prisms -->
  <text x="20" y="70" class="font-sans heading-tight text-primary" font-size="24" font-weight="700">RAG-V2</text>
  <text x="20" y="90" class="font-sans text-secondary" font-size="12.5" font-weight="500">Búsqueda visual multimodal</text>

  <g transform="translate(338, 68)">
    <polygon points="0,-14 34,2 0,18 -34,2" class="bg-elevated stroke-subtle" stroke-width="1" />
    <g class="crys-b" transform="translate(-14, 2)">
      <polygon points="0,-8 11,-2.5 0,3 -11,-2.5" class="bg-hover stroke-strong" stroke-width="1" />
      <polygon points="-11,-2.5 0,3 0,12 -11,6.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="11,-2.5 0,3 0,12 11,6.5" class="bg-recessed stroke-strong" stroke-width="1" />
    </g>
    <g class="crys-a" transform="translate(12, -9)">
      <polygon points="0,-10 13,-3.5 0,3 -13,-3.5" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-13,-3.5 0,3 0,15 -13,8.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="13,-3.5 0,3 0,15 13,8.5" class="bg-recessed stroke-strong" stroke-width="1" />
    </g>
    <circle class="node fill-accent" cx="12" cy="-22" r="2.5" />
  </g>

  <!-- Description -->
  <text x="20" y="116" class="font-sans text-secondary" font-size="13">Motor de búsqueda visual multimodal impulsado</text>
  <text x="20" y="135" class="font-sans text-secondary" font-size="13">por embeddings de visión por computadora para</text>
  <text x="20" y="154" class="font-sans text-secondary" font-size="13">recuperación semántica sobre bases vectoriales.</text>

  <!-- Tech Tags -->
  <g transform="translate(20, 172)">
    <rect width="62" height="24" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="31" y="16" text-anchor="middle" class="font-sans text-secondary" font-size="11.5" font-weight="500">Python</text>

    <rect x="70" y="0" width="66" height="24" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="103" y="16" text-anchor="middle" class="font-sans text-secondary" font-size="11.5" font-weight="500">FastAPI</text>

    <rect x="144" y="0" width="62" height="24" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="175" y="16" text-anchor="middle" class="font-sans text-secondary" font-size="11.5" font-weight="500">Qdrant</text>

    <rect x="214" y="0" width="64" height="24" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="246" y="16" text-anchor="middle" class="font-sans text-secondary" font-size="11.5" font-weight="500">Docker</text>

    <rect x="286" y="0" width="66" height="24" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="319" y="16" text-anchor="middle" class="font-sans text-secondary" font-size="11.5" font-weight="500">Next.js</text>
  </g>

  <!-- Footer CTA Row -->
  <line x1="20" y1="210" x2="394" y2="210" class="stroke-subtle" stroke-width="1" />
  <text x="20" y="236" class="font-mono text-muted" font-size="11.5">ZLUCK4270/RAG-V2</text>
  <rect x="264" y="220" width="130" height="26" rx="5" class="fill-accent" />
  <text x="329" y="237" text-anchor="middle" class="font-sans text-on-accent" font-size="11.5" font-weight="700">Ver repositorio →</text>
</svg>
`;
}

function renderFooterSvg() {
  const css = renderTokenCss(`
    ${DRAGON_CSS}
    @keyframes ruleBreath {
      0%, 100% { opacity: 0.95; }
      50% { opacity: 0.45; }
    }
    @keyframes blockFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }
    @keyframes dragonFooter {
      0%, 67.9% { transform: translate(-110px, 30px); opacity: 0; }
      70% { opacity: 1; }
      84% { transform: translate(420px, 26px); opacity: 1; }
      97% { opacity: 1; }
      100% { transform: translate(950px, 30px); opacity: 0; }
    }
    .accent-rule { animation: ruleBreath 4.6s ease-in-out infinite; }
    .cube-l { animation: blockFloat 5.4s ease-in-out infinite; }
    .cube-r { animation: blockFloat 5.4s ease-in-out infinite 2.7s; }
    .dragon-flight-3 { animation: dragonFooter 18s linear infinite; }

    @media (prefers-reduced-motion: reduce) {
      .accent-rule, .cube-l, .cube-r, .dragon-flight-3, .dragon-bob,
      .dragon-wing-a, .dragon-wing-b, .dragon-tail, .ember-1, .ember-2, .ember-3 {
        animation: none !important;
      }
      .dragon-flight-3 { opacity: 0 !important; }
    }
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 112" width="100%" role="img" aria-labelledby="footer-title footer-desc">
  <title id="footer-title">Pie de perfil — Luciano Acuña (@ZLUCK4270)</title>
  <desc id="footer-desc">Colofón editorial transparente con cierre del recorrido del dragón y disponibilidad para colaborar.</desc>

  <defs>
    <clipPath id="footerDragonClip">
      <rect x="0" y="0" width="840" height="48" />
    </clipPath>
  </defs>

  ${css}

  <rect x="0" y="0" width="840" height="112" class="bg-canvas" />
  <line x1="8" y1="28" x2="832" y2="28" class="stroke-subtle" stroke-width="1" />
  <line class="accent-rule stroke-accent" x1="380" y1="28" x2="460" y2="28" stroke-width="2" stroke-linecap="round" />

  <!-- Synchronized Dragon Flight (Phase 3: 68% -> 100%) -->
  <g clip-path="url(#footerDragonClip)">
    <g class="dragon-flight-3">
      ${renderDragonGroup(false)}
    </g>
  </g>

  <g transform="translate(40, 68)">
    <g class="cube-l">
      <polygon points="0,-8 11,-2.5 0,3 -11,-2.5" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-11,-2.5 0,3 0,12 -11,6.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="11,-2.5 0,3 0,12 11,6.5" class="bg-recessed stroke-strong" stroke-width="1" />
    </g>
  </g>

  <g transform="translate(800, 68)">
    <g class="cube-r">
      <polygon points="0,-8 11,-2.5 0,3 -11,-2.5" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-11,-2.5 0,3 0,12 -11,6.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="11,-2.5 0,3 0,12 11,6.5" class="bg-recessed stroke-strong" stroke-width="1" />
    </g>
  </g>

  <text x="420" y="66" text-anchor="middle" class="font-sans text-primary" font-size="14" font-weight="500">Abierto a colaborar en proyectos de ingeniería de software, Inteligencia Artificial aplicada y hackathons.</text>
  <text x="420" y="94" text-anchor="middle" class="font-sans text-muted" font-size="12">Luciano Acuña · <tspan class="font-mono text-secondary">@ZLUCK4270</tspan> · Lima, Perú</text>
</svg>
`;
}

export async function buildAllAssets() {
  await mkdir(ASSETS_DIR, { recursive: true });
  const files = [
    ['hero.svg', renderHeroSvg()],
    ['about-bento.svg', renderAboutBentoSvg()],
    ['tech-stack.svg', renderTechStackSvg()],
    ['project-sirep.svg', renderProjectSirepSvg()],
    ['project-ragv2.svg', renderProjectRagSvg()],
    ['footer.svg', renderFooterSvg()],
  ];

  await Promise.all(
    files.map(([name, content]) => writeFile(resolve(ASSETS_DIR, name), content, 'utf8')),
  );
  console.log(`Built ${files.length} transparent editorial SVG assets in ${ASSETS_DIR}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  buildAllAssets().catch((error) => {
    console.error(`Failed to build editorial SVG assets: ${error.message}`);
    process.exitCode = 1;
  });
}
