import { Toaster as Sonner, toast } from 'sonner'

// Toasts use the `sonner` library (stacking, swipe to dismiss, pause on hover, screen-reader announcements).
// It is unstyled here: the Draft Room look lives in styles/index.css under ".ms-toast".
const TONE = { ok: 'ms-ok', warn: 'ms-warn', bad: 'ms-bad', info: 'ms-info' }

// notify(text, tone, action): same call the screens always used. action = { label, onClick } (for Undo and links).
export const notify = (text, tone = 'ok', action = null) =>
  toast(text, {
    duration: action ? 6000 : 2200,
    className: TONE[tone] || TONE.ok,
    ...(action ? { action: { label: action.label, onClick: action.onClick } } : {}),
  })

export default function Toaster() {
  return (
    <Sonner position="bottom-right" theme="dark" visibleToasts={3} gap={8} offset={20} mobileOffset={8} className="no-print"
      toastOptions={{ unstyled: true, classNames: { toast: 'ms-toast', title: 'ms-toast-title', actionButton: 'ms-toast-action' } }} />
  )
}
