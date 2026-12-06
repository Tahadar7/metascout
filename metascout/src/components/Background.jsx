// Perspective grid, film grain and a slow scan sweep (all CSS). Each fixed layer sits inside a
// viewport-sized clipping box, so none of them can ever make the page wider than the window.
export default function Background() {
  return (
    <>
      <div className="fx-clip no-print" style={{ zIndex: 0 }} aria-hidden="true">
        <div className="bg-grid" />
        <div className="sweep" />
      </div>
      <div className="fx-clip no-print" style={{ zIndex: 90 }} aria-hidden="true">
        <div className="grain" />
      </div>
    </>
  )
}
