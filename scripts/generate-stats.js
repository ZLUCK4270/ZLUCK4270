import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const OUTPUT_PATH = resolve(__dirname, '..', 'assets', 'stats.svg');

const USERNAME_RE = /^[a-zA-Z0-9-]{1,39}$/;
const REQUEST_TIMEOUT_MS = 15_000;
const BAR_TRACK_WIDTH = 344;

const LANGUAGE_COLORS = {
  TypeScript: '#3178C6',
  JavaScript: '#F7DF1E',
  Python: '#3776AB',
  HTML: '#E34F26',
  CSS: '#1572B6',
  SQL: '#00D4FF',
  PLpgSQL: '#4169E1',
  Shell: '#89E051',
  Dockerfile: '#2496ED',
  Astro: '#FF5D01',
  Jupyter: '#DA5B0B',
  'Jupyter Notebook': '#DA5B0B',
  Go: '#00ADD8',
  Rust: '#DEA584',
  Java: '#B07219',
  'C#': '#178600',
  'C++': '#F34B7D',
  C: '#555555',
  PHP: '#4F5D95',
};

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
 * Aggregates language byte counts into a sorted Top-N list with normalized percentages.
 * @param {Record<string, number>} languageTotals
 * @param {number} [limit=5]
 * @returns {Array<{ name: string, bytes: number, percent: number, color: string }>}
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

  return entries.slice(0, limit).map(([name, bytes]) => {
    const rawPercent = (bytes / totalBytes) * 100;
    const percent = Math.max(0.1, Math.min(100, Math.round(rawPercent * 10) / 10));
    return {
      name,
      bytes,
      percent,
      color: LANGUAGE_COLORS[name] ?? '#00D4FF',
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
                  color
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
      if (edge.node?.color && !LANGUAGE_COLORS[langName]) {
        LANGUAGE_COLORS[langName] = edge.node.color;
      }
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
    const sampleRepos = ownRepos.slice(0, Math.min(20, Math.max(1, remaining - 10)));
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
 * Renders the Cyber-Tech GitHub telemetry SVG dashboard.
 * @param {object} stats
 * @returns {string}
 */
export function renderStatsSvg(stats) {
  const safeUser = escapeXml(stats.username);
  const safeDate = escapeXml(stats.updatedAt ?? new Date().toISOString().slice(0, 10));
  const safeSource = escapeXml(stats.source ?? 'GitHub API');

  const kpis = [
    { label: 'Repos Públicos', value: formatMetric(stats.publicRepos), x: 24, y: 60 },
    { label: 'Estrellas', value: formatMetric(stats.totalStars), x: 222, y: 60 },
    { label: escapeXml(stats.thirdMetricLabel ?? 'Total Forks'), value: formatMetric(stats.thirdMetricValue), x: 24, y: 162 },
    { label: 'Seguidores', value: formatMetric(stats.followers), x: 222, y: 162 },
  ];

  const kpiCards = kpis
    .map(
      (kpi, idx) => `  <g transform="translate(${kpi.x}, ${kpi.y})">
    <rect width="186" height="90" rx="12" fill="url(#tileGrad)" />
    <rect class="kpi-edge-${idx + 1}" width="186" height="90" rx="12" fill="none" stroke="#00D4FF" stroke-width="1.2" />
    <text x="16" y="30" class="font-mono" font-size="11" font-weight="600" fill="#8B949E">${kpi.label}</text>
    <text x="16" y="68" class="font-ui" font-size="30" font-weight="800" fill="#FFFFFF">${escapeXml(kpi.value)}</text>
    <circle class="led" cx="164" cy="24" r="3" fill="#00D4FF" />
  </g>`,
    )
    .join('\n');

  const languages = Array.isArray(stats.languages) ? stats.languages.slice(0, 5) : [];
  const langRows =
    languages.length > 0
      ? languages
          .map((lang, idx) => {
            const y = 44 + idx * 29;
            const pct = Number.isFinite(lang.percent) ? Math.max(0, Math.min(100, lang.percent)) : 0;
            const fillWidth = Math.max(6, Math.round((pct / 100) * BAR_TRACK_WIDTH));
            const safeColor = /^#[0-9A-Fa-f]{6}$/.test(lang.color) ? lang.color : '#00D4FF';
            return `    <g transform="translate(20, ${y})">
      <circle cx="6" cy="7" r="3.8" fill="${safeColor}" />
      <text x="17" y="10.5" class="font-ui" font-size="12" font-weight="600" fill="#FFFFFF">${escapeXml(lang.name)}</text>
      <text x="${BAR_TRACK_WIDTH}" y="10.5" text-anchor="end" class="font-mono" font-size="11" font-weight="700" fill="#00D4FF">${pct.toFixed(1)}%</text>
      <rect x="0" y="15" width="${BAR_TRACK_WIDTH}" height="6" rx="3" fill="#0D1117" stroke="#0F2942" stroke-width="0.8" />
      <g transform="translate(0, 15)">
        <rect class="bar-fill bar-${idx + 1}" x="0" y="0" width="${fillWidth}" height="6" rx="3" fill="${safeColor}" />
      </g>
    </g>`;
          })
          .join('\n')
      : `    <text x="192" y="120" text-anchor="middle" class="font-mono" font-size="12" fill="#8B949E">Sin datos de lenguajes públicos</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 315" width="100%" role="img" aria-labelledby="stats-title stats-desc">
  <title id="stats-title">Estadísticas de GitHub de @${safeUser}</title>
  <desc id="stats-desc">Panel de telemetría en vivo con repositorios, estrellas, actividad, seguidores y top 5 de lenguajes más usados.</desc>

  <defs>
    <linearGradient id="statsBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0D1117" />
      <stop offset="100%" stop-color="#0B1929" />
    </linearGradient>

    <linearGradient id="tileGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F2942" stop-opacity="0.48" />
      <stop offset="100%" stop-color="#0D1117" stop-opacity="0.94" />
    </linearGradient>
  </defs>

  <style>
    .font-ui {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
    }
    .font-mono {
      font-family: 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }

    @keyframes kpiGlow {
      0%, 100% { stroke-opacity: 0.34; }
      50% { stroke-opacity: 0.82; }
    }

    @keyframes barGrow {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }

    @keyframes pulseLed {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }

    .kpi-edge-1 { animation: kpiGlow 4s ease-in-out infinite; }
    .kpi-edge-2 { animation: kpiGlow 4s ease-in-out infinite 1s; }
    .kpi-edge-3 { animation: kpiGlow 4s ease-in-out infinite 2s; }
    .kpi-edge-4 { animation: kpiGlow 4s ease-in-out infinite 3s; }
    .led { animation: pulseLed 2s ease-in-out infinite; }

    .bar-fill { transform: scaleX(1); }
    .bar-1 { animation: barGrow 1.1s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .bar-2 { animation: barGrow 1.2s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both; }
    .bar-3 { animation: barGrow 1.3s cubic-bezier(0.22, 1, 0.36, 1) 0.2s both; }
    .bar-4 { animation: barGrow 1.4s cubic-bezier(0.22, 1, 0.36, 1) 0.3s both; }
    .bar-5 { animation: barGrow 1.5s cubic-bezier(0.22, 1, 0.36, 1) 0.4s both; }

    @media (prefers-reduced-motion: reduce) {
      .kpi-edge-1, .kpi-edge-2, .kpi-edge-3, .kpi-edge-4, .led,
      .bar-1, .bar-2, .bar-3, .bar-4, .bar-5 {
        animation: none !important;
      }
      .bar-fill { transform: scaleX(1) !important; }
    }
  </style>

  <!-- Main Container -->
  <rect x="2" y="2" width="836" height="311" rx="16" fill="url(#statsBg)" stroke="#0F2942" stroke-width="1.5" />

  <!-- Top Telemetry Header -->
  <circle class="led" cx="30" cy="28" r="4" fill="#00D4FF" />
  <text x="44" y="32" class="font-mono" font-size="12" font-weight="700" fill="#00D4FF" letter-spacing="1.2">// 04 · TELEMETRÍA GITHUB</text>
  <rect x="652" y="16" width="164" height="22" rx="11" fill="#0D1117" stroke="#00D4FF" stroke-opacity="0.45" stroke-width="1" />
  <circle class="led" cx="667" cy="27" r="3" fill="#3FB950" />
  <text x="678" y="31" class="font-mono" font-size="10" font-weight="700" fill="#8B949E">AUTO-SYNC · NODE.JS</text>
  <line x1="24" y1="45" x2="816" y2="45" stroke="#0F2942" stroke-width="1" />

  <!-- Left 2x2 KPI Tiles -->
${kpiCards}

  <!-- Right Top Languages Panel -->
  <g transform="translate(432, 60)">
    <rect width="384" height="192" rx="12" fill="url(#tileGrad)" stroke="#00D4FF" stroke-opacity="0.36" stroke-width="1.2" />
    <text x="20" y="24" class="font-mono" font-size="11.5" font-weight="700" fill="#FFFFFF" letter-spacing="0.8">TOP LENGUAJES</text>
    <text x="364" y="24" text-anchor="end" class="font-mono" font-size="10.5" fill="#8B949E">DISTRIBUCIÓN</text>
    <line x1="20" y1="34" x2="364" y2="34" stroke="#0F2942" stroke-width="1" />
${langRows}
  </g>

  <!-- Bottom Telemetry Strip -->
  <line x1="24" y1="270" x2="816" y2="270" stroke="#0F2942" stroke-width="1" />
  <text x="24" y="292" class="font-mono" font-size="11" fill="#8B949E">Fuente: ${safeSource} · @${safeUser}</text>
  <text x="816" y="292" text-anchor="end" class="font-mono" font-size="11" fill="#00D4FF">Actualizado: ${safeDate}</text>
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
