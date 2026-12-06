// Styled on/off switch (replaces the plain checkbox).
export default function Switch({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      style={{ all: 'unset', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 10, minHeight: 42 }}>
      <span style={{ position: 'relative', width: 40, height: 20, background: checked ? '#C6FF3D' : '#262A36', clipPath: 'polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))', transition: 'background .15s' }}>
        <span style={{ position: 'absolute', top: 3, left: checked ? 23 : 3, width: 14, height: 14, background: checked ? '#0A0B0E' : '#8A8F9E', transition: 'left .15s' }} />
      </span>
      <span className="label" style={{ color: checked ? '#ECE8DF' : '#8A8F9E' }}>{label}</span>
    </button>
  )
}
