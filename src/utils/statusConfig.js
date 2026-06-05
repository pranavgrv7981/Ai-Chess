/**
 * statusConfig.js
 *
 * Maps the raw status key returned by useChess → { label, detail, variant }
 * so components stay free of display logic.
 *
 * variant: 'neutral' | 'active' | 'danger' | 'end'
 */
export const STATUS_CONFIG = {
  white: {
    label: 'White to move',
    detail: null,
    variant: 'active',
    icon: '♔',
  },
  black: {
    label: 'Black to move',
    detail: null,
    variant: 'active',
    icon: '♚',
  },
  check: {
    label: 'Check!',
    detail: 'The king is under attack.',
    variant: 'danger',
    icon: '⚠',
  },
  checkmate: {
    label: 'Checkmate',
    detail: 'Game over.',
    variant: 'end',
    icon: '♛',
  },
  draw: {
    label: 'Draw',
    detail: '½ – ½',
    variant: 'end',
    icon: '⚖',
  },
  stalemate: {
    label: 'Stalemate',
    detail: 'No legal moves remaining.',
    variant: 'end',
    icon: '⚖',
  },
  repetition: {
    label: 'Draw',
    detail: 'Threefold repetition.',
    variant: 'end',
    icon: '⚖',
  },
  insufficient: {
    label: 'Draw',
    detail: 'Insufficient material.',
    variant: 'end',
    icon: '⚖',
  },
}

export function getStatusConfig(status) {
  return STATUS_CONFIG[status] ?? STATUS_CONFIG.white
}
