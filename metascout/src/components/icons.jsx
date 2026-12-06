import { ROLE_INFO } from '../logic/config.js'

// Custom role glyphs (so roles never rely on colour alone).
export function RoleIcon({ role, size = 18, color }) {
  const c = color || ROLE_INFO[role]?.color || '#ECE8DF'
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: c, strokeWidth: 2.2, strokeLinecap: 'square', strokeLinejoin: 'miter', 'aria-hidden': true }
  switch (role) {
    case 'Carry': // crossed blades
      return <svg {...common}><path d="M4 4l16 16M20 4L4 20" /><path d="M4 4h5M4 4v5M20 4h-5M20 4v5" /></svg>
    case 'Support': // shield + cross
      return <svg {...common}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M12 8v8M8 12h8" /></svg>
    case 'Initiator': // forward chevrons
      return <svg {...common}><path d="M5 5l7 7-7 7M13 5l7 7-7 7" /></svg>
    default: // Flex: hex
      return <svg {...common}><path d="M12 2l8.5 5v10L12 22l-8.5-5V7z" /><path d="M8 12h8" /></svg>
  }
}

export function RoleBadge({ role, size = 'md' }) {
  const color = ROLE_INFO[role].color
  const sm = size === 'sm'
  return (
    <span className="inline-flex items-center gap-1.5 f-display" style={{ color, fontSize: sm ? 13 : 15, letterSpacing: '0.08em', fontWeight: 800 }}>
      <RoleIcon role={role} size={sm ? 14 : 17} />
      {role}
    </span>
  )
}

export const Chevron = ({ dir = 'down', size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" style={{ transform: dir === 'up' ? 'rotate(180deg)' : 'none' }}>
    <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" />
  </svg>
)
