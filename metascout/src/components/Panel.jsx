// Hairline-bordered panel with a 45-degree clipped corner pair.
export default function Panel({ children, className = '', inner = '', glass = false, cut = '', border, fill, reg = false, ...rest }) {
  const style = {}
  if (border) style['--panel-border'] = border
  if (fill) style['--panel-fill'] = fill
  return (
    <div className={`panel cut ${cut} ${glass ? 'glass' : ''} ${className}`} style={{ ...style, ...rest.style }} {...{ ...rest, style: undefined }}>
      <div className={`in ${reg ? 'reg' : ''} ${inner}`}>{children}</div>
    </div>
  )
}
