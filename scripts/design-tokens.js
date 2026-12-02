/**
 * Single source of truth for the GitHub-native transparent editorial palette.
 * Designed to blend seamlessly over GitHub Dark Dimmed (#22272E) and Dark Default (#0D1117).
 */
export const TOKENS = Object.freeze({
  bgCanvas: 'transparent',
  bgSurface: 'rgba(255, 255, 255, 0.035)',
  bgElevated: 'rgba(255, 255, 255, 0.065)',
  bgHover: 'rgba(255, 255, 255, 0.095)',
  bgRecessed: 'rgba(0, 0, 0, 0.18)',
  borderSubtle: 'rgba(205, 217, 229, 0.14)',
  borderStrong: 'rgba(205, 217, 229, 0.24)',
  textPrimary: '#E6EDF3',
  textSecondary: '#9EAAB7',
  textMuted: '#8B95A1',
  accentPrimary: '#E27D5F',
  accentHover: '#EB9378',
  accentForeground: '#14171A',
  statusSuccess: '#57AB5A',
  statusWarning: '#C69026',
  statusError: '#D46A6A',
});

/**
 * Generates the embedded CSS :root variables and shared typography/surface classes
 * for standalone GitHub-compatible SVGs.
 * @param {string} [extraCss='']
 * @returns {string}
 */
export function renderTokenCss(extraCss = '') {
  return `<style>
    :root {
      --bg-canvas: ${TOKENS.bgCanvas};
      --bg-surface: ${TOKENS.bgSurface};
      --bg-elevated: ${TOKENS.bgElevated};
      --bg-hover: ${TOKENS.bgHover};
      --bg-recessed: ${TOKENS.bgRecessed};
      --border-subtle: ${TOKENS.borderSubtle};
      --border-strong: ${TOKENS.borderStrong};
      --text-primary: ${TOKENS.textPrimary};
      --text-secondary: ${TOKENS.textSecondary};
      --text-muted: ${TOKENS.textMuted};
      --accent-primary: ${TOKENS.accentPrimary};
      --accent-hover: ${TOKENS.accentHover};
      --accent-foreground: ${TOKENS.accentForeground};
      --status-success: ${TOKENS.statusSuccess};
      --status-warning: ${TOKENS.statusWarning};
      --status-error: ${TOKENS.statusError};
    }

    .font-sans {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
    }
    .font-mono {
      font-family: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace;
    }
    .heading-tight {
      letter-spacing: -0.02em;
    }

    .bg-canvas { fill: var(--bg-canvas); }
    .bg-surface { fill: var(--bg-surface); }
    .bg-elevated { fill: var(--bg-elevated); }
    .bg-hover { fill: var(--bg-hover); }
    .bg-recessed { fill: var(--bg-recessed); }
    .fill-accent { fill: var(--accent-primary); }
    .fill-success { fill: var(--status-success); }
    .fill-muted { fill: var(--text-muted); }

    .stroke-subtle { stroke: var(--border-subtle); }
    .stroke-strong { stroke: var(--border-strong); }
    .stroke-accent { stroke: var(--accent-primary); }

    .text-primary { fill: var(--text-primary); }
    .text-secondary { fill: var(--text-secondary); }
    .text-muted { fill: var(--text-muted); }
    .text-accent { fill: var(--accent-primary); }
    .text-on-accent { fill: var(--accent-foreground); }${extraCss ? `\n\n    ${extraCss.trim()}` : ''}
  </style>`;
}
