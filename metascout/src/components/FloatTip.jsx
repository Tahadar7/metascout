import { createPortal } from 'react-dom'
import { useFloating, offset, flip, shift, autoUpdate } from '@floating-ui/react-dom'

// Tooltip that never gets cut off: it is drawn in a layer above the page, flips to the other side when
// there is no room, and slides along the edge to stay on screen. The sticky header (top) and the phone
// tab bar (bottom) count as "no room" areas, so a tip can never hide behind them.
export const SAFE = { top: 118, bottom: 72, left: 8, right: 8 }

export function useFloatTip(placement = 'top') {
  return useFloating({
    placement, strategy: 'fixed', whileElementsMounted: autoUpdate,
    middleware: [offset(10), flip({ padding: SAFE, fallbackPlacements: ['bottom', 'top', 'right', 'left'] }), shift({ padding: SAFE })],
  })
}

export default function FloatTip({ floating, children, ...rest }) {
  return createPortal(
    <div ref={floating.refs.setFloating} style={{ ...floating.floatingStyles, zIndex: 80, pointerEvents: 'none' }} {...rest}>{children}</div>,
    document.body,
  )
}
