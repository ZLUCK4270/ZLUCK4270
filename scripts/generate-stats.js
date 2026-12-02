import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderTokenCss } from './design-tokens.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const OUTPUT_PATH = resolve(__dirname, '..', 'assets', 'stats.svg');

const USERNAME_RE = /^[a-zA-Z0-9-]{1,39}$/;
const REQUEST_TIMEOUT_MS = 15_000;
const BAR_TRACK_WIDTH = 344;

/**
 * Validates a GitHub username against GitHub handle rules.
 * @param {string} raw
 * @returns {string}
 */
export function validateUsername(raw) {
  const value = String(raw ?? '').trim();
  if (!USERNAME_RE.test(value)) {
    throw new Error(`Invalid GitHub username: "${value}"`);
  }
  return value;
}

/**
 * Escapes unsafe XML characters for safe SVG text and attribute interpolation.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * Formats integer metrics with compact human-readable notation for large counts.
 * @param {number} value
 * @returns {string}
 */
export function formatMetric(value) {
  const num = Number.isFinite(value) && value >= 0 ? Math.round(value) : 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 10_000) return `${(num / 1_000).toFixed(1)}k`;
  return new Intl.NumberFormat('en-US').format(num);
}

/**
 * Aggregates language byte counts into a sorted Top-N list with normalized percentages and tonal rank.
 * @param {Record<string, number>} languageTotals
 * @param {number} [limit=5]
 * @returns {Array<{ name: string, bytes: number, percent: number, rank: number }>}
 */
export function computeTopLanguages(languageTotals, limit = 5) {
  const entries = Object.entries(languageTotals ?? {})
    .filter(([, bytes]) => Number.isFinite(bytes) && bytes > 0)
    .sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    return [];
  }

  const totalBytes = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (totalBytes <= 0) {
    return [];
  }

  return entries.slice(0, limit).map(([name, bytes], index) => {
    const rawPercent = (bytes / totalBytes) * 100;
    const percent = Math.max(0.1, Math.min(100, Math.round(rawPercent * 10) / 10));
    return {
      name,
      bytes,
      percent,
      rank: index + 1,
    };
  });
}

function buildHeaders(token, accept = 'application/vnd.github+json') {
  const headers = {
    Accept: accept,
    'User-Agent': 'ZLUCK4270-Profile-Generator',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`GitHub API ${response.status} ${response.statusText} (${url})`);
  }
  const data = await response.json();
  return { data, headers: response.headers };
}

async function fetchViaGraphQL(username, token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        followers { totalCount }
        contributionsCollection {
          contributionCalendar {
            totalContributions
          }
        }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, orderBy: { field: UPDATED_AT, direction: DESC }) {
          totalCount
          nodes {
            stargazerCount
            forkCount
            languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node {
                  name
                }
              }
            }
          }
        }
      }
    }
  `;

  const { data } = await fetchJson('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      ...buildHeaders(token, 'application/json'),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  });

  if (data.errors?.length || !data.data?.user) {
    throw new Error(`GraphQL error: ${data.errors?.[0]?.message ?? 'user not found'}`);
  }

  const user = data.data.user;
  const nodes = user.repositories?.nodes ?? [];
  const languageTotals = {};

  let totalStars = 0;
  let totalForks = 0;

  for (const repo of nodes) {
    totalStars += repo.stargazerCount ?? 0;
    totalForks += repo.forkCount ?? 0;
    for (const edge of repo.languages?.edges ?? []) {
      const langName = edge.node?.name;
      if (!langName) continue;
      languageTotals[langName] = (languageTotals[langName] ?? 0) + (edge.size ?? 0);
    }
  }

  return {
    username,
    publicRepos: user.repositories?.totalCount ?? nodes.length,
    totalStars,
    totalForks,
    followers: user.followers?.totalCount ?? 0,
    thirdMetricLabel: 'Contribuciones (1a)',
    thirdMetricValue: user.contributionsCollection?.contributionCalendar?.totalContributions ?? totalForks,
    languages: computeTopLanguages(languageTotals, 5),
    source: 'GitHub GraphQL API',
  };
}

async function fetchViaRest(username, token) {
  const headers = buildHeaders(token);
  const { data: profile, headers: profileHeaders } = await fetchJson(
    `https://api.github.com/users/${encodeURIComponent(username)}`,
    { headers },
  );

  const { data: repos, headers: reposHeaders } = await fetchJson(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&type=owner&sort=updated`,
    { headers },
  );

  const ownRepos = Array.isArray(repos) ? repos.filter((r) => !r.fork) : [];
  let totalStars = 0;
  let totalForks = 0;
  for (const repo of ownRepos) {
    totalStars += repo.stargazers_count ?? 0;
    totalForks += repo.forks_count ?? 0;
  }

  let remaining = Number(
    reposHeaders.get('x-ratelimit-remaining') ?? profileHeaders.get('x-ratelimit-remaining') ?? 0,
  );
  const languageTotals = {};
  let usedRepoLanguageBytes = false;

  if (Number.isFinite(remaining) && remaining > 15 && ownRepos.length > 0) {
    const maxSample = token ? 20 : 8;
    const sampleRepos = ownRepos.slice(0, Math.min(maxSample, Math.max(1, remaining - 10)));
    for (const repo of sampleRepos) {
      try {
        const { data: langMap, headers: langHeaders } = await fetchJson(repo.languages_url, { headers });
        remaining = Number(langHeaders.get('x-ratelimit-remaining') ?? remaining - 1);
        for (const [lang, bytes] of Object.entries(langMap ?? {})) {
          languageTotals[lang] = (languageTotals[lang] ?? 0) + Number(bytes || 0);
        }
        usedRepoLanguageBytes = true;
        if (remaining <= 10) break;
      } catch {
        // Gracefully skip individual repo failures and retain available counts
      }
    }
  }

  if (!usedRepoLanguageBytes || Object.keys(languageTotals).length === 0) {
    for (const repo of ownRepos) {
      if (repo.language) {
        const weight = Math.max(1, repo.size ?? 1);
        languageTotals[repo.language] = (languageTotals[repo.language] ?? 0) + weight;
      }
    }
  }

  return {
    username,
    publicRepos: profile.public_repos ?? ownRepos.length,
    totalStars,
    totalForks,
    followers: profile.followers ?? 0,
    thirdMetricLabel: 'Total Forks',
    thirdMetricValue: totalForks,
    languages: computeTopLanguages(languageTotals, 5),
    source: 'GitHub REST API',
  };
}

/**
 * Fetches live GitHub metrics using GraphQL when authenticated, with REST fallback.
 * @param {string} username
 * @param {string} [token]
 */
export async function fetchGitHubStats(username, token = '') {
  if (token) {
    try {
      return await fetchViaGraphQL(username, token);
    } catch {
      // Fall back to REST API if token lacks GraphQL scope or transient error occurs
    }
  }
  return await fetchViaRest(username, token);
}

/**
 * Renders the editorial GitHub telemetry SVG dashboard using semantic design tokens only.
 * @param {object} stats
 * @returns {string}
 */
export function renderStatsSvg(stats) {
  const safeUser = escapeXml(stats.username);
  const safeDate = escapeXml(stats.updatedAt ?? new Date().toISOString().slice(0, 10));
  const safeSource = escapeXml(stats.source ?? 'GitHub API');

  const kpis = [
    { label: 'Repos públicos', value: formatMetric(stats.publicRepos), x: 24, y: 60, accent: true },
    { label: 'Estrellas', value: formatMetric(stats.totalStars), x: 222, y: 60, accent: false },
    { label: escapeXml(stats.thirdMetricLabel ?? 'Total Forks'), value: formatMetric(stats.thirdMetricValue), x: 24, y: 162, accent: false },
    { label: 'Seguidores', value: formatMetric(stats.followers), x: 222, y: 162, accent: false },
  ];

  const kpiCards = kpis
    .map(
      (kpi, idx) => `  <g transform="translate(${kpi.x}, ${kpi.y})">
    <rect width="186" height="90" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <text x="16" y="30" class="font-sans text-secondary" font-size="12" font-weight="500">${kpi.label}</text>
    <text x="16" y="69" class="font-mono text-primary" font-size="28" font-weight="700">${escapeXml(kpi.value)}</text>
    <g class="mini-cube-${idx + 1}" transform="translate(160, 26)">
      <polygon points="0,-5 6,-2 0,1 -6,-2" class="${kpi.accent ? 'fill-accent' : 'bg-hover'} stroke-strong" stroke-width="1" />
      <polygon points="-6,-2 0,1 0,7 -6,4" class="bg-elevated stroke-strong" stroke-width="1" />
      <polygon points="6,-2 0,1 0,7 6,4" class="bg-canvas stroke-strong" stroke-width="1" />
    </g>
  </g>`,
    )
    .join('\n');

  const languages = Array.isArray(stats.languages) ? stats.languages.slice(0, 5) : [];
  const langRows =
    languages.length > 0
      ? languages
          .map((lang, idx) => {
            const y = 46 + idx * 29;
            const pct = Number.isFinite(lang.percent) ? Math.max(0, Math.min(100, lang.percent)) : 0;
            const fillWidth = Math.max(6, Math.round((pct / 100) * BAR_TRACK_WIDTH));
            const rank = Math.max(1, Math.min(5, Number(lang.rank) || idx + 1));
            return `    <g transform="translate(20, ${y})">
      <circle cx="5" cy="7" r="3.2" class="lang-rank-${rank}" />
      <text x="16" y="10.5" class="font-sans text-primary" font-size="12" font-weight="600">${escapeXml(lang.name)}</text>
      <text x="${BAR_TRACK_WIDTH}" y="10.5" text-anchor="end" class="font-mono ${rank === 1 ? 'text-accent' : 'text-secondary'}" font-size="11" font-weight="600">${pct.toFixed(1)}%</text>
      <rect x="0" y="15" width="${BAR_TRACK_WIDTH}" height="6" rx="3" class="bg-canvas stroke-subtle" stroke-width="0.8" />
      <g transform="translate(0, 15)">
        <rect class="bar-fill bar-${idx + 1} lang-rank-${rank}" x="0" y="0" width="${fillWidth}" height="6" rx="3" />
      </g>
    </g>`;
          })
          .join('\n')
      : `    <text x="192" y="120" text-anchor="middle" class="font-sans text-muted" font-size="12">Sin datos de lenguajes públicos</text>`;

  const css = renderTokenCss(`
    @keyframes cubeRest {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2.5px); }
    }
    @keyframes barGrow {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }
    @keyframes statusBreath {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.45; }
    }

    .lang-rank-1 { fill: var(--accent-primary); }
    .lang-rank-2 { fill: var(--text-secondary); }
    .lang-rank-3 { fill: var(--text-muted); }
    .lang-rank-4 { fill: var(--border-strong); }
    .lang-rank-5 { fill: var(--bg-hover); stroke: var(--border-strong); stroke-width: 0.8; }

    .mini-cube-1 { animation: cubeRest 5.4s ease-in-out infinite; }
    .mini-cube-2 { animation: cubeRest 5.4s ease-in-out infinite 1.3s; }
    .mini-cube-3 { animation: cubeRest 5.4s ease-in-out infinite 2.6s; }
    .mini-cube-4 { animation: cubeRest 5.4s ease-in-out infinite 3.9s; }
    .status-dot { animation: statusBreath 3.2s ease-in-out infinite; }

    .bar-fill { transform: scaleX(1); }
    .bar-1 { animation: barGrow 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .bar-2 { animation: barGrow 1.0s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both; }
    .bar-3 { animation: barGrow 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.16s both; }
    .bar-4 { animation: barGrow 1.2s cubic-bezier(0.22, 1, 0.36, 1) 0.24s both; }
    .bar-5 { animation: barGrow 1.3s cubic-bezier(0.22, 1, 0.36, 1) 0.32s both; }

    @media (prefers-reduced-motion: reduce) {
      .mini-cube-1, .mini-cube-2, .mini-cube-3, .mini-cube-4, .status-dot,
      .bar-1, .bar-2, .bar-3, .bar-4, .bar-5 {
        animation: none !important;
      }
      .bar-fill { transform: scaleX(1) !important; }
    }
  `);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 315" width="100%" role="img" aria-labelledby="stats-title stats-desc">
  <title id="stats-title">Actividad en GitHub de @${safeUser}</title>
  <desc id="stats-desc">Métricas editoriales con repositorios públicos, estrellas, actividad, seguidores y distribución de lenguajes.</desc>

  ${css}

  <!-- Base Canvas -->
  <rect x="1" y="1" width="838" height="313" rx="10" class="bg-canvas stroke-subtle" stroke-width="1" />

  <!-- Editorial Header -->
  <text x="26" y="33" class="font-mono text-accent" font-size="12" font-weight="700">04</text>
  <text x="50" y="33" class="font-sans heading-tight text-primary" font-size="16" font-weight="700">Actividad en GitHub</text>
  <rect x="658" y="17" width="158" height="22" rx="4" class="bg-surface stroke-subtle" stroke-width="1" />
  <circle class="status-dot fill-success" cx="672" cy="28" r="3" />
  <text x="683" y="31.5" class="font-sans text-secondary" font-size="11" font-weight="500">Auto-sync · Node.js</text>
  <line x1="24" y1="46" x2="816" y2="46" class="stroke-subtle" stroke-width="1" />

  <!-- Left 2x2 KPI Tiles -->
${kpiCards}

  <!-- Right Top Languages Card -->
  <g transform="translate(432, 60)">
    <rect width="384" height="194" rx="8" class="bg-surface stroke-subtle" stroke-width="1" />
    <text x="20" y="25" class="font-sans heading-tight text-primary" font-size="13.5" font-weight="700">Top lenguajes</text>
    <text x="364" y="25" text-anchor="end" class="font-sans text-muted" font-size="11.5">Distribución</text>
    <line x1="20" y1="35" x2="364" y2="35" class="stroke-subtle" stroke-width="1" />
${langRows}
  </g>

  <!-- Bottom Metadata Strip -->
  <line x1="24" y1="270" x2="816" y2="270" class="stroke-subtle" stroke-width="1" />
  <text x="24" y="293" class="font-mono text-muted" font-size="11">Fuente: ${safeSource} · @${safeUser}</text>
  <text x="816" y="293" text-anchor="end" class="font-mono text-secondary" font-size="11">Actualizado: ${safeDate}</text>
</svg>
`;
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const username = validateUsername(process.env.GITHUB_USERNAME || 'ZLUCK4270');
  const token = process.env.GITHUB_TOKEN || '';

  const stats = await fetchGitHubStats(username, token);
  stats.updatedAt = new Date().toISOString().slice(0, 10);

  const svg = renderStatsSvg(stats);

  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          username: stats.username,
          source: stats.source,
          publicRepos: stats.publicRepos,
          totalStars: stats.totalStars,
          thirdMetricLabel: stats.thirdMetricLabel,
          thirdMetricValue: stats.thirdMetricValue,
          followers: stats.followers,
          languages: stats.languages.map((l) => `${l.name}:${l.percent}%`),
          updatedAt: stats.updatedAt,
        },
        null,
        2,
      ),
    );
    return;
  }

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, svg, 'utf8');
  console.log(`Generated ${OUTPUT_PATH} (${stats.source}, ${stats.publicRepos} repos, ${stats.languages.length} languages).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`Failed to generate GitHub stats SVG: ${error.message}`);
    process.exitCode = 1;
  });
}
