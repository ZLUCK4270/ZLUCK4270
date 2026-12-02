/**
 * Single source of truth for the "Obsidiana Cálida & Terracota Editorial" palette.
 * All SVG generators and templates consume CSS custom properties from this module.
 */
export const TOKENS = Object.freeze({
  bgCanvas: '#141311',
  bgSurface: '#1C1A17',
  bgElevated: '#24211D',
  bgHover: '#2C2823',
  borderSubtle: '#2E2A25',
  borderStrong: '#423C35',
  textPrimary: '#ECE8E1',
  textSecondary: '#ABA49A',
  textMuted: '#8B847B',
  accentPrimary: '#D4724E',
  accentHover: '#E08664',
  accentForeground: '#141311',
  statusSuccess: '#6F9E7B',
  statusWarning: '#C99B52',
  statusError: '#C4635E',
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
