/**
 * boardThemes.js
 *
 * Color themes for the chessboard.
 * Each theme has: id, label, light, dark, highlight, dot
 */

export const BOARD_THEMES = [
  {
    id: 'classic',
    label: 'Classic',
    light: '#f0d9b5',
    dark:  '#b58863',
    highlight: 'rgba(255, 214, 10, 0.38)',
    dot: 'rgba(0,0,0,0.25)',
  },
  {
    id: 'walnut',
    label: 'Walnut',
    light: '#e8c99a',
    dark:  '#7a4a2a',
    highlight: 'rgba(255, 190, 30, 0.38)',
    dot: 'rgba(0,0,0,0.28)',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    light: '#d4e8f0',
    dark:  '#2e6e8e',
    highlight: 'rgba(80, 220, 255, 0.35)',
    dot: 'rgba(0,0,0,0.22)',
  },
  {
    id: 'midnight',
    label: 'Midnight',
    light: '#c8c8d8',
    dark:  '#3a3a5c',
    highlight: 'rgba(160, 130, 255, 0.38)',
    dot: 'rgba(255,255,255,0.25)',
  },
  {
    id: 'forest',
    label: 'Forest',
    light: '#d4e8c8',
    dark:  '#3a6640',
    highlight: 'rgba(100, 230, 100, 0.35)',
    dot: 'rgba(0,0,0,0.22)',
  },
]

export const DEFAULT_THEME_ID = 'classic'

export function getTheme(id) {
  return BOARD_THEMES.find(t => t.id === id) ?? BOARD_THEMES[0]
}
