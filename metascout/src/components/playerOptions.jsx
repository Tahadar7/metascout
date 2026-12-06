import { ROLE_INFO } from '../logic/config.js'
import { RoleIcon } from './icons.jsx'

// Dropdown options for a list of players: name, role + rating, role colour and icon.
export const playerOptions = (players, disabledId = null) => players.map((p) => ({
  value: p.id, label: p.name, sub: `${p.role} · rating ${p.rating} · ${p.tier.name}`,
  color: ROLE_INFO[p.role].color, icon: <RoleIcon role={p.role} size={18} />, disabled: p.id === disabledId,
}))
