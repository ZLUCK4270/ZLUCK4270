import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderTokenCss } from './design-tokens.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ASSETS_DIR = resolve(__dirname, '..', 'assets');

function renderHeroSvg() {
  const css = renderTokenCss(`
    @keyframes floatSlow {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-7px); }
    }
    @keyframes floatMid {
      0%, 100% { transform: translateY(-3px); }
      50% { transform: translateY(5px); }
    }
    @keyframes axisFlow {
      0% { stroke-dashoffset: 120; }
      100% { stroke-dashoffset: 0; }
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
      0% { transform: translateX(-408px); }
      14%, 33.33% { transform: translateX(0px); }
      100% { transform: translateX(0px); }
    }
    @keyframes reveal2 {
      0%, 33.33% { transform: translateX(-408px); }
      48%, 66.66% { transform: translateX(0px); }
      100% { transform: translateX(0px); }
    }
    @keyframes reveal3 {
      0%, 66.66% { transform: translateX(-408px); }
      81%, 100% { transform: translateX(0px); }
    }

    .iso-main { animation: floatSlow 5.6s ease-in-out infinite; }
    .iso-left { animation: floatMid 6.2s ease-in-out infinite; }
    .iso-right { animation: floatSlow 5.8s ease-in-out infinite 1.2s; }
    .axis-dash { stroke-dasharray: 8 16; animation: axisFlow 4.2s linear infinite; }
    .status-dot { animation: calmPulse 3.2s ease-in-out infinite; }
    .cursor { animation: cursorBlink 1s step-end infinite; }

    .t-line-1 { animation: line1Show 12s linear infinite; }
    .t-line-2 { animation: line2Show 12s linear infinite; opacity: 0; }
    .t-line-3 { animation: line3Show 12s linear infinite; opacity: 0; }
    .clip-r1 { animation: reveal1 12s steps(44, end) infinite; }
    .clip-r2 { animation: reveal2 12s steps(40, end) infinite; }
    .clip-r3 { animation: reveal3 12s steps(48, end) infinite; }

    @media (prefers-reduced-motion: reduce) {
      .iso-main, .iso-left, .iso-right, .axis-dash, .status-dot, .cursor,
      .t-line-1, .t-line-2, .t-line-3, .clip-r1, .clip-r2, .clip-r3 {
        animation: none !important;
      }
      .t-line-1 { opacity: 1 !important; }
      .t-line-2, .t-line-3 { opacity: 0 !important; }
      .clip-r1 { transform: translateX(0px) !important; }
    }
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 310" width="100%" role="img" aria-labelledby="hero-title hero-desc">
  <title id="hero-title">Luciano Acuña (@ZLUCK4270) — Ingeniería de Software e IA</title>
  <desc id="hero-desc">Cabecera editorial en modo oscuro cálido con escultura isométrica mate y consola de enfoque profesional.</desc>

  <defs>
    <pattern id="draftGrid" width="44" height="25.4" patternUnits="userSpaceOnUse">
      <path d="M 22 0 L 44 12.7 L 22 25.4 L 0 12.7 Z" fill="none" class="stroke-subtle" stroke-width="0.6" stroke-opacity="0.45" />
    </pattern>
    <clipPath id="heroClip">
      <rect x="1" y="1" width="838" height="308" rx="10" />
    </clipPath>
    <clipPath id="typeClip1">
      <rect class="clip-r1" x="92" y="221" width="408" height="28" />
    </clipPath>
    <clipPath id="typeClip2">
      <rect class="clip-r2" x="92" y="221" width="408" height="28" />
    </clipPath>
    <clipPath id="typeClip3">
      <rect class="clip-r3" x="92" y="221" width="408" height="28" />
    </clipPath>
  </defs>

  ${css}

  <!-- Base Canvas & Subtle Drafting Lattice -->
  <g clip-path="url(#heroClip)">
    <rect x="1" y="1" width="838" height="308" rx="10" class="bg-canvas" />
    <rect x="1" y="1" width="838" height="308" fill="url(#draftGrid)" />
  </g>
  <rect x="1" y="1" width="838" height="308" rx="10" fill="none" class="stroke-subtle" stroke-width="1" />

  <!-- Editorial Left Column -->
  <g>
    <rect x="44" y="30" width="214" height="26" rx="4" class="bg-surface stroke-subtle" stroke-width="1" />
    <circle class="status-dot fill-success" cx="59" cy="43" r="3.5" />
    <text x="72" y="47" class="font-sans text-secondary" font-size="12" font-weight="500">Lima, Perú · SENATI</text>

    <text x="44" y="122" class="font-sans heading-tight text-primary" font-size="46" font-weight="700">Luciano Acuña</text>
    <text x="44" y="156" font-size="16">
      <tspan class="font-mono text-accent" font-weight="600">@ZLUCK4270</tspan>
      <tspan class="font-sans text-secondary" font-weight="500"> · Ingeniería de Software e IA</tspan>
    </text>
    <text x="44" y="180" class="font-sans text-muted" font-size="14" font-weight="400">Full Stack Developer &amp; AI Systems Builder</text>

    <!-- Focus Console Strip -->
    <rect x="44" y="212" width="484" height="44" rx="6" class="bg-surface stroke-subtle" stroke-width="1" />
    <rect x="56" y="224" width="26" height="20" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="69" y="238" text-anchor="middle" class="font-mono text-accent" font-size="11.5" font-weight="700">&gt;_</text>

    <g class="t-line-1" clip-path="url(#typeClip1)">
      <text x="92" y="239" class="font-mono text-primary" font-size="13" font-weight="500">Ingeniería de Software con Inteligencia Artificial</text>
    </g>
    <g class="t-line-2" clip-path="url(#typeClip2)">
      <text x="92" y="239" class="font-mono text-primary" font-size="13" font-weight="500">Desarrollador Full Stack &amp; Analista de Datos</text>
    </g>
    <g class="t-line-3" clip-path="url(#typeClip3)">
      <text x="92" y="239" class="font-mono text-primary" font-size="13" font-weight="500">Construyendo arquitecturas escalables y sistemas RAG</text>
    </g>

    <rect class="cursor fill-accent" x="507" y="225" width="7" height="18" rx="1.5" />
  </g>

  <!-- Right Column: Matte Architectural Isometric Sculpture -->
  <g transform="translate(678, 174)">
    <polygon points="0,-60 124,0 0,60 -124,0" class="bg-surface stroke-subtle" stroke-width="1" />
    <path d="M -72 10 L 0 -24 L 72 -8" fill="none" class="stroke-strong" stroke-width="1.2" />
    <path class="axis-dash stroke-accent" d="M -72 10 L 0 -24 L 72 -8" fill="none" stroke-width="1.5" stroke-linecap="round" />

    <!-- Center Focal Block (Single Terracotta Top Facet) -->
    <g class="iso-main" transform="translate(0, -32)">
      <polygon points="0,-42 42,-21 0,0 -42,-21" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-42,-21 0,0 0,50 -42,29" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="42,-21 0,0 0,50 42,29" class="bg-surface stroke-strong" stroke-width="1" />
      <line x1="-26" y1="2" x2="-10" y2="10" class="stroke-strong" stroke-width="1.4" stroke-linecap="round" />
      <line x1="-26" y1="11" x2="-14" y2="17" class="stroke-strong" stroke-width="1.4" stroke-linecap="round" />
    </g>

    <!-- Left Matte Satellite Block -->
    <g class="iso-left" transform="translate(-72, 6)">
      <polygon points="0,-22 24,-10 0,2 -24,-10" class="bg-hover stroke-strong" stroke-width="1" />
      <polygon points="-24,-10 0,2 0,26 -24,14" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="24,-10 0,2 0,26 24,14" class="bg-surface stroke-strong" stroke-width="1" />
    </g>

    <!-- Right Matte Satellite Block -->
    <g class="iso-right" transform="translate(72, -10)">
      <polygon points="0,-22 24,-10 0,2 -24,-10" class="bg-hover stroke-strong" stroke-width="1" />
      <polygon points="-24,-10 0,2 0,26 -24,14" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="24,-10 0,2 0,26 24,14" class="bg-surface stroke-strong" stroke-width="1" />
    </g>
  </g>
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

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 318" width="100%" role="img" aria-labelledby="about-title about-desc">
  <title id="about-title">Sobre mí — Luciano Acuña</title>
  <desc id="about-desc">Cuadrícula editorial de cuatro tarjetas con formación, desarrollo Full Stack, IA y datos, e impacto práctico.</desc>

  ${css}

  <!-- Base Canvas -->
  <rect x="1" y="1" width="838" height="316" rx="10" class="bg-canvas stroke-subtle" stroke-width="1" />

  <!-- Editorial Section Header -->
  <text x="26" y="33" class="font-mono text-accent" font-size="12" font-weight="700">01</text>
  <text x="50" y="33" class="font-sans heading-tight text-primary" font-size="16" font-weight="700">Sobre mí</text>
  <text x="814" y="33" text-anchor="end" class="font-sans text-muted" font-size="12">Perfil técnico · Lima, Perú</text>
  <line x1="24" y1="46" x2="816" y2="46" class="stroke-subtle" stroke-width="1" />

  <!-- Card 1: Formación -->
  <g transform="translate(24, 60)">
    <rect width="386" height="112" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <g transform="translate(34, 34)">
      <polygon points="0,-9 13,-2.5 0,4 -13,-2.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <g class="iso-a" transform="translate(0, -5)">
        <polygon points="0,-9 13,-2.5 0,4 -13,-2.5" class="fill-accent stroke-strong" stroke-width="1" />
        <polygon points="-13,-2.5 0,4 0,12 -13,5.5" class="bg-elevated stroke-strong" stroke-width="1" />
        <polygon points="13,-2.5 0,4 0,12 13,5.5" class="bg-hover stroke-strong" stroke-width="1" />
      </g>
    </g>
    <text x="60" y="32" class="font-sans heading-tight text-primary" font-size="15" font-weight="700">Formación</text>
    <rect x="304" y="18" width="66" height="20" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="337" y="31.5" text-anchor="middle" class="font-mono text-secondary" font-size="10.5" font-weight="600">SENATI</text>
    <text x="18" y="70" class="font-sans text-secondary" font-size="13">Estudiante de Ingeniería de Software con</text>
    <text x="18" y="90" class="font-sans text-secondary" font-size="13">Inteligencia Artificial en <tspan class="text-primary" font-weight="600">SENATI</tspan>, desde Lima, Perú.</text>
  </g>

  <!-- Card 2: Desarrollo Full Stack -->
  <g transform="translate(430, 60)">
    <rect width="386" height="112" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <g transform="translate(34, 34)">
      <polygon points="0,0 13,5.5 0,11 -13,5.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon class="iso-b" points="0,-6 13,-0.5 0,5 -13,-0.5" class="bg-hover stroke-strong" stroke-width="1" />
      <polygon class="iso-a" points="0,-12 13,-6.5 0,-1 -13,-6.5" class="fill-accent stroke-strong" stroke-width="1" />
    </g>
    <text x="60" y="32" class="font-sans heading-tight text-primary" font-size="15" font-weight="700">Desarrollo Full Stack</text>
    <rect x="292" y="18" width="78" height="20" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="331" y="31.5" text-anchor="middle" class="font-sans text-secondary" font-size="10.5" font-weight="600">Web Apps</text>
    <text x="18" y="70" class="font-sans text-secondary" font-size="13">Construcción de aplicaciones web modernas y</text>
    <text x="18" y="90" class="font-sans text-secondary" font-size="13">escalables con <tspan class="text-primary" font-weight="600">TypeScript, JavaScript y Python</tspan>.</text>
  </g>

  <!-- Card 3: IA y Datos -->
  <g transform="translate(24, 186)">
    <rect width="386" height="112" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <g transform="translate(34, 34)">
      <line x1="-10" y1="6" x2="0" y2="-4" class="stroke-strong" stroke-width="1.2" />
      <line x1="10" y1="6" x2="0" y2="-4" class="stroke-strong" stroke-width="1.2" />
      <g class="iso-c" transform="translate(0, -4)">
        <polygon points="0,-8 10,-3.5 0,1 -10,-3.5" class="fill-accent stroke-strong" stroke-width="1" />
        <polygon points="-10,-3.5 0,1 0,8 -10,3.5" class="bg-elevated stroke-strong" stroke-width="1" />
        <polygon points="10,-3.5 0,1 0,8 10,3.5" class="bg-hover stroke-strong" stroke-width="1" />
      </g>
      <circle class="pulse fill-accent" cx="-10" cy="7" r="2.2" />
      <circle class="pulse fill-accent" cx="10" cy="7" r="2.2" />
    </g>
    <text x="60" y="32" class="font-sans heading-tight text-primary" font-size="15" font-weight="700">IA y Datos</text>
    <rect x="284" y="18" width="86" height="20" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="327" y="31.5" text-anchor="middle" class="font-mono text-secondary" font-size="10.5" font-weight="600">RAG · Data</text>
    <text x="18" y="70" class="font-sans text-secondary" font-size="13">Arquitecturas con IA (<tspan class="text-primary" font-weight="600">sistemas RAG</tspan> y búsqueda</text>
    <text x="18" y="90" class="font-sans text-secondary" font-size="13">visual multimodal), automatización y dashboards.</text>
  </g>

  <!-- Card 4: Impacto Práctico -->
  <g transform="translate(430, 186)">
    <rect width="386" height="112" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <g transform="translate(34, 34)">
      <g transform="translate(-8, 4)">
        <polygon points="0,-5 7,-2 0,1 -7,-2" class="bg-hover stroke-strong" stroke-width="1" />
        <polygon points="-7,-2 0,1 0,8 -7,5" class="bg-elevated stroke-strong" stroke-width="1" />
        <polygon points="7,-2 0,1 0,8 7,5" class="bg-surface stroke-strong" stroke-width="1" />
      </g>
      <g class="iso-d" transform="translate(6, -3)">
        <polygon points="0,-7 9,-3 0,1 -9,-3" class="fill-accent stroke-strong" stroke-width="1" />
        <polygon points="-9,-3 0,1 0,10 -9,6" class="bg-elevated stroke-strong" stroke-width="1" />
        <polygon points="9,-3 0,1 0,10 9,6" class="bg-hover stroke-strong" stroke-width="1" />
      </g>
    </g>
    <text x="60" y="32" class="font-sans heading-tight text-primary" font-size="15" font-weight="700">Impacto Práctico</text>
    <rect x="282" y="18" width="88" height="20" rx="4" class="bg-elevated stroke-subtle" stroke-width="1" />
    <text x="326" y="31.5" text-anchor="middle" class="font-sans text-secondary" font-size="10.5" font-weight="600">End-to-end</text>
    <text x="18" y="70" class="font-sans text-secondary" font-size="13">Transformar problemas reales en productos</text>
    <text x="18" y="90" class="font-sans text-secondary" font-size="13">funcionales, hackathons y proyectos técnicos.</text>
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
    @keyframes axisSignal {
      0% { stroke-dashoffset: 100; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes hubRest {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3px); }
    }
    .signal-line { stroke-dasharray: 10 22; animation: axisSignal 4.5s linear infinite; }
    .hub { animation: hubRest 5.4s ease-in-out infinite; }

    @media (prefers-reduced-motion: reduce) {
      .signal-line, .hub { animation: none !important; }
    }
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 368" width="100%" role="img" aria-labelledby="stack-title stack-desc">
  <title id="stack-title">Stack técnico — Luciano Acuña</title>
  <desc id="stack-desc">Ecosistema tecnológico organizado en Lenguajes, Frontend &amp; UI, Backend &amp; Datos y Herramientas &amp; Cloud.</desc>

  ${css}

  <!-- Base Canvas -->
  <rect x="1" y="1" width="838" height="366" rx="10" class="bg-canvas stroke-subtle" stroke-width="1" />

  <!-- Editorial Header -->
  <text x="26" y="33" class="font-mono text-accent" font-size="12" font-weight="700">02</text>
  <text x="50" y="33" class="font-sans heading-tight text-primary" font-size="16" font-weight="700">Stack técnico</text>
  <text x="814" y="33" text-anchor="end" class="font-mono text-muted" font-size="11.5">21 tecnologías</text>
  <line x1="24" y1="46" x2="816" y2="46" class="stroke-subtle" stroke-width="1" />

  <!-- Subtle Structural Drafting Axes & Isometric Junction -->
  <g fill="none" stroke-width="1">
    <path d="M 410 126 H 430 M 410 278 H 430 M 217 192 V 210 M 623 192 V 210" class="stroke-subtle" />
    <path class="signal-line stroke-accent" d="M 410 126 H 430 M 410 278 H 430 M 217 192 V 210 M 623 192 V 210" stroke-opacity="0.7" />
  </g>
  <g transform="translate(420, 201)">
    <g class="hub">
      <polygon points="0,-9 11,-3.5 0,2 -11,-3.5" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-11,-3.5 0,2 0,10 -11,4.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="11,-3.5 0,2 0,10 11,4.5" class="bg-surface stroke-strong" stroke-width="1" />
    </g>
  </g>

  <!-- Panel 1: Lenguajes -->
  <g transform="translate(24, 60)">
    <rect width="386" height="132" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <text x="18" y="27" class="font-sans heading-tight text-primary" font-size="14" font-weight="700">Lenguajes</text>
    <text x="368" y="27" text-anchor="end" class="font-mono text-muted" font-size="11">04</text>
    <line x1="16" y1="40" x2="370" y2="40" class="stroke-subtle" stroke-width="1" />
    <g transform="translate(16, 54)">
      ${renderTechChip('TypeScript', 0, 0, 98)}
      ${renderTechChip('JavaScript', 106, 0, 98)}
      ${renderTechChip('Python', 212, 0, 80)}
      ${renderTechChip('SQL', 300, 0, 54)}
    </g>
  </g>

  <!-- Panel 2: Frontend & UI -->
  <g transform="translate(430, 60)">
    <rect width="386" height="132" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <text x="18" y="27" class="font-sans heading-tight text-primary" font-size="14" font-weight="700">Frontend &amp; UI</text>
    <text x="368" y="27" text-anchor="end" class="font-mono text-muted" font-size="11">05</text>
    <line x1="16" y1="40" x2="370" y2="40" class="stroke-subtle" stroke-width="1" />
    <g transform="translate(16, 54)">
      ${renderTechChip('React', 0, 0, 74)}
      ${renderTechChip('Next.js', 82, 0, 82)}
      ${renderTechChip('Tailwind CSS', 172, 0, 114)}
      ${renderTechChip('HTML5', 0, 36, 78)}
      ${renderTechChip('CSS3', 86, 36, 70)}
    </g>
  </g>

  <!-- Panel 3: Backend & Datos -->
  <g transform="translate(24, 210)">
    <rect width="386" height="136" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <text x="18" y="27" class="font-sans heading-tight text-primary" font-size="14" font-weight="700">Backend &amp; Datos</text>
    <text x="368" y="27" text-anchor="end" class="font-mono text-muted" font-size="11">07</text>
    <line x1="16" y1="40" x2="370" y2="40" class="stroke-subtle" stroke-width="1" />
    <g transform="translate(16, 54)">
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
  <g transform="translate(430, 210)">
    <rect width="386" height="136" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <text x="18" y="27" class="font-sans heading-tight text-primary" font-size="14" font-weight="700">Herramientas &amp; Cloud</text>
    <text x="368" y="27" text-anchor="end" class="font-mono text-muted" font-size="11">05</text>
    <line x1="16" y1="40" x2="370" y2="40" class="stroke-subtle" stroke-width="1" />
    <g transform="translate(16, 54)">
      ${renderTechChip('Docker', 0, 0, 80)}
      ${renderTechChip('Git', 88, 0, 56)}
      ${renderTechChip('GitHub', 152, 0, 80)}
      ${renderTechChip('Vercel', 0, 36, 76)}
      ${renderTechChip('Linux', 84, 36, 72)}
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

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 272" width="100%" role="img" aria-labelledby="sirep-title sirep-desc">
  <title id="sirep-title">Proyecto destacado: SIREP</title>
  <desc id="sirep-desc">Tarjeta editorial de SIREP: aplicación web Full Stack para digitalización e ingesta automatizada de reportes técnicos con bot de Telegram.</desc>

  ${css}

  <!-- Surface Card -->
  <rect x="1" y="1" width="418" height="270" rx="10" class="bg-surface stroke-subtle" stroke-width="1" />

  <!-- Top Row -->
  <text x="22" y="30" class="font-mono text-accent" font-size="11.5" font-weight="700">01</text>
  <text x="44" y="30" class="font-sans text-muted" font-size="12" font-weight="500">Full Stack · Tiempo real</text>
  <line x1="22" y1="42" x2="398" y2="42" class="stroke-subtle" stroke-width="1" />

  <!-- Title + Matte 3D Isometric Mini-Pipeline -->
  <text x="22" y="76" class="font-sans heading-tight text-primary" font-size="24" font-weight="700">SIREP</text>
  <text x="22" y="96" class="font-sans text-secondary" font-size="12.5" font-weight="500">Ingesta y reportes en tiempo real</text>

  <g transform="translate(340, 74)">
    <path d="M -36 8 L 0 -6 L 36 8" fill="none" class="stroke-strong" stroke-width="1.4" />
    <path class="beam stroke-accent" d="M -36 8 L 0 -6 L 36 8" fill="none" stroke-width="1.4" stroke-linecap="round" />
    <g class="iso-1" transform="translate(-36, 7)">
      <polygon points="0,-7 10,-2.5 0,2 -10,-2.5" class="bg-hover stroke-strong" stroke-width="1" />
      <polygon points="-10,-2.5 0,2 0,10 -10,5.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="10,-2.5 0,2 0,10 10,5.5" class="bg-canvas stroke-strong" stroke-width="1" />
    </g>
    <g class="iso-2" transform="translate(0, -9)">
      <polygon points="0,-9 12,-3.5 0,2 -12,-3.5" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-12,-3.5 0,2 0,12 -12,6.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="12,-3.5 0,2 0,12 12,6.5" class="bg-canvas stroke-strong" stroke-width="1" />
    </g>
    <g class="iso-3" transform="translate(36, 7)">
      <polygon points="0,-7 10,-2.5 0,2 -10,-2.5" class="bg-hover stroke-strong" stroke-width="1" />
      <polygon points="-10,-2.5 0,2 0,10 -10,5.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="10,-2.5 0,2 0,10 10,5.5" class="bg-canvas stroke-strong" stroke-width="1" />
    </g>
  </g>

  <!-- Description -->
  <text x="22" y="124" class="font-sans text-secondary" font-size="13">Aplicación web Full Stack para digitalización e</text>
  <text x="22" y="143" class="font-sans text-secondary" font-size="13">ingesta automatizada de reportes técnicos, con</text>
  <text x="22" y="162" class="font-sans text-secondary" font-size="13">procesamiento en vivo y módulo bot en Telegram.</text>

  <!-- Tech Tags -->
  <g transform="translate(22, 182)">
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
  <line x1="22" y1="222" x2="398" y2="222" class="stroke-subtle" stroke-width="1" />
  <text x="22" y="248" class="font-mono text-muted" font-size="11.5">ZLUCK4270/SIREP</text>
  <rect x="268" y="232" width="130" height="26" rx="5" class="fill-accent" />
  <text x="333" y="249" text-anchor="middle" class="font-sans text-on-accent" font-size="11.5" font-weight="700">Ver repositorio →</text>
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

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 272" width="100%" role="img" aria-labelledby="rag-title rag-desc">
  <title id="rag-title">Proyecto destacado: RAG-V2</title>
  <desc id="rag-desc">Tarjeta editorial de RAG-V2: motor de búsqueda visual multimodal sobre bases vectoriales.</desc>

  ${css}

  <!-- Surface Card -->
  <rect x="1" y="1" width="418" height="270" rx="10" class="bg-surface stroke-subtle" stroke-width="1" />

  <!-- Top Row -->
  <text x="22" y="30" class="font-mono text-accent" font-size="11.5" font-weight="700">02</text>
  <text x="44" y="30" class="font-sans text-muted" font-size="12" font-weight="500">IA · Base vectorial</text>
  <line x1="22" y1="42" x2="398" y2="42" class="stroke-subtle" stroke-width="1" />

  <!-- Title + Matte 3D Isometric Stacked Prisms -->
  <text x="22" y="76" class="font-sans heading-tight text-primary" font-size="24" font-weight="700">RAG-V2</text>
  <text x="22" y="96" class="font-sans text-secondary" font-size="12.5" font-weight="500">Búsqueda visual multimodal</text>

  <g transform="translate(342, 74)">
    <polygon points="0,-14 34,2 0,18 -34,2" class="bg-elevated stroke-subtle" stroke-width="1" />
    <g class="crys-b" transform="translate(-14, 2)">
      <polygon points="0,-8 11,-2.5 0,3 -11,-2.5" class="bg-hover stroke-strong" stroke-width="1" />
      <polygon points="-11,-2.5 0,3 0,12 -11,6.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="11,-2.5 0,3 0,12 11,6.5" class="bg-canvas stroke-strong" stroke-width="1" />
    </g>
    <g class="crys-a" transform="translate(12, -9)">
      <polygon points="0,-10 13,-3.5 0,3 -13,-3.5" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-13,-3.5 0,3 0,15 -13,8.5" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="13,-3.5 0,3 0,15 13,8.5" class="bg-canvas stroke-strong" stroke-width="1" />
    </g>
    <circle class="node fill-accent" cx="12" cy="-22" r="2.5" />
  </g>

  <!-- Description -->
  <text x="22" y="124" class="font-sans text-secondary" font-size="13">Motor de búsqueda visual multimodal impulsado</text>
  <text x="22" y="143" class="font-sans text-secondary" font-size="13">por embeddings de visión por computadora para</text>
  <text x="22" y="162" class="font-sans text-secondary" font-size="13">recuperación semántica sobre bases vectoriales.</text>

  <!-- Tech Tags -->
  <g transform="translate(22, 182)">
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
  <line x1="22" y1="222" x2="398" y2="222" class="stroke-subtle" stroke-width="1" />
  <text x="22" y="248" class="font-mono text-muted" font-size="11.5">ZLUCK4270/RAG-V2</text>
  <rect x="268" y="232" width="130" height="26" rx="5" class="fill-accent" />
  <text x="333" y="249" text-anchor="middle" class="font-sans text-on-accent" font-size="11.5" font-weight="700">Ver repositorio →</text>
</svg>
`;
}

function renderFooterSvg() {
  const css = renderTokenCss(`
    @keyframes ruleBreath {
      0%, 100% { opacity: 0.95; }
      50% { opacity: 0.45; }
    }
    @keyframes blockFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }
    .accent-rule { animation: ruleBreath 4.6s ease-in-out infinite; }
    .cube-l { animation: blockFloat 5.4s ease-in-out infinite; }
    .cube-r { animation: blockFloat 5.4s ease-in-out infinite 2.7s; }

    @media (prefers-reduced-motion: reduce) {
      .accent-rule, .cube-l, .cube-r { animation: none !important; }
    }
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 128" width="100%" role="img" aria-labelledby="footer-title footer-desc">
  <title id="footer-title">Pie de perfil — Luciano Acuña (@ZLUCK4270)</title>
  <desc id="footer-desc">Colofón editorial con disponibilidad para colaborar en ingeniería de software, IA aplicada y hackathons.</desc>

  ${css}

  <rect x="1" y="1" width="838" height="126" rx="10" class="bg-canvas stroke-subtle" stroke-width="1" />
  <line x1="120" y1="24" x2="720" y2="24" class="stroke-subtle" stroke-width="1" />
  <line class="accent-rule stroke-accent" x1="380" y1="24" x2="460" y2="24" stroke-width="2" stroke-linecap="round" />

  <g transform="translate(56, 66)">
    <g class="cube-l">
      <polygon points="0,-9 12,-3 0,3 -12,-3" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-12,-3 0,3 0,13 -12,7" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="12,-3 0,3 0,13 12,7" class="bg-surface stroke-strong" stroke-width="1" />
    </g>
  </g>

  <g transform="translate(784, 66)">
    <g class="cube-r">
      <polygon points="0,-9 12,-3 0,3 -12,-3" class="fill-accent stroke-strong" stroke-width="1" />
      <polygon points="-12,-3 0,3 0,13 -12,7" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="12,-3 0,3 0,13 12,7" class="bg-surface stroke-strong" stroke-width="1" />
    </g>
  </g>

  <text x="420" y="62" text-anchor="middle" class="font-sans text-primary" font-size="14.5" font-weight="500">Abierto a colaborar en proyectos de ingeniería de software, Inteligencia Artificial aplicada y hackathons.</text>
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
  console.log(`Built ${files.length} editorial SVG assets in ${ASSETS_DIR}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  buildAllAssets().catch((error) => {
    console.error(`Failed to build editorial SVG assets: ${error.message}`);
    process.exitCode = 1;
  });
}
