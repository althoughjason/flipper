// ─────────────────────────────────────────────────────────────
// FLIPPER DESIGN TOKENS
// 4px grid — all spacing is a multiple of 4
// Edit this file to restyle the entire component globally.
// ─────────────────────────────────────────────────────────────

export const tokens = {

  color: {
    neonDeep:       '#E05A00',
    neonLight:      '#F07800',
    cosmicNoir:     '#0A0A0A',
    ice:            '#F4F4F2',
    charcoal:       '#2D2D2D',
    metallicSilver: '#8C8C8C',
    moonDust:       '#F0EFE9',
    canvas:         '#E7E6E1',
    graphite:       '#5A5A5A',
    white:          '#FFFFFF',
    numOrange:      '#E05A00',
    numGreenLight:  '#2A7A4B',
    numGreenDark:   '#3DAA68',
  },

  font: {
    serif: "'Playfair Display', Georgia, serif",
    sans:  "'DM Sans', 'Helvetica Neue', sans-serif",
  },

  fontWeight: {
    light:   300,
    regular: 400,
    medium:  500,
    semibold: 600,
  },

};

// ─────────────────────────────────────────────────────────────
// THEMES — light and dark surface tokens
// ─────────────────────────────────────────────────────────────
export const themes = {
  light: {
    cardBg:          '#FFFFFF',
    cardBackBg:      '#F0EFE9',
    cardBorder:      'rgba(0,0,0,0.10)',
    textPrimary:     '#0A0A0A',
    textSecondary:   '#5A5A5A',
    textMuted:       '#8C8C8C',
    chipBg:          'rgba(224,90,0,0.10)',
    chipBorder:      'rgba(224,90,0,0.13)',
    chipText:        '#E05A00',
    divider:         'rgba(0,0,0,0.07)',
    arrowUp:         '#E05A00',
    arrowDown:       '#8C8C8C',
    numGreen:        '#2A7A4B',
    lineViews:       '#E05A00',
    lineQuestions:   '#F07800',
    lineLogins:      '#8C8C8C',
    chartGrid:       'rgba(0,0,0,0.05)',
    btnBorder:       'rgba(0,0,0,0.15)',
    btnText:         '#8C8C8C',
    btnHoverBg:      'rgba(0,0,0,0.04)',
    btnHoverText:    '#5A5A5A',
  },
  dark: {
    cardBg:          '#2D2D2D',
    cardBackBg:      '#222222',
    cardBorder:      'rgba(255,255,255,0.10)',
    textPrimary:     '#F4F4F2',
    textSecondary:   '#8C8C8C',
    textMuted:       '#666666',
    chipBg:          'rgba(224,90,0,0.18)',
    chipBorder:      'rgba(224,90,0,0.20)',
    chipText:        '#F07800',
    divider:         'rgba(255,255,255,0.07)',
    arrowUp:         '#F07800',
    arrowDown:       '#8C8C8C',
    numGreen:        '#3DAA68',
    lineViews:       '#F07800',
    lineQuestions:   '#E05A00',
    lineLogins:      '#555555',
    chartGrid:       'rgba(255,255,255,0.05)',
    btnBorder:       'rgba(255,255,255,0.12)',
    btnText:         '#555555',
    btnHoverBg:      'rgba(255,255,255,0.05)',
    btnHoverText:    '#8C8C8C',
  },
};
