// Part of the DWG reader of SectionDraw (GNU General Public License version 3, see LICENSE and README.md).
// Sets right, before the drawing becomes an SVG, what the converter does not look at:
// the base point of a block, layers that are off or frozen, mirrored parts and rows of blocks.

const mirrored = (e) => (e.extrusionDirection?.z ?? 1) < 0

/** What is drawn on the back of the plane has its x the other way around. */
function unmirror(e) {
  if (!mirrored(e)) return e
  const flip = (p) => p && { ...p, x: -p.x }
  switch (e.type) {
    case 'INSERT': return { ...e, insertionPoint: flip(e.insertionPoint), xScale: -e.xScale, rotation: -e.rotation, columnSpacing: -(e.columnSpacing ?? 0) }
    case 'ARC': return { ...e, center: flip(e.center), startAngle: Math.PI - e.endAngle, endAngle: Math.PI - e.startAngle }
    case 'CIRCLE': return { ...e, center: flip(e.center) }
    // An ellipse has its true centre and axis; only the way around is the other one.
    case 'ELLIPSE': return { ...e, startAngle: -e.endAngle, endAngle: -e.startAngle }
    case 'LWPOLYLINE': case 'POLYLINE2D': return { ...e, vertices: e.vertices?.map((v) => ({ ...v, x: -v.x, bulge: -(v.bulge ?? 0) })) }
    default: return e
  }
}

/** One INSERT for every row and column, each moved by the base point of its block. */
function place(e, bases) {
  const base = bases.get(e.name)
  const [cos, sin] = [Math.cos(e.rotation), Math.sin(e.rotation)]
  const out = []
  const [columns, rows] = [Math.min(200, Math.max(1, e.columnCount || 1)), Math.min(200, Math.max(1, e.rowCount || 1))]
  for (let c = 0; c < columns; c++) for (let r = 0; r < rows; r++) {
    const x = c * (e.columnSpacing || 0) - (base?.x ?? 0) * e.xScale
    const y = r * (e.rowSpacing || 0) - (base?.y ?? 0) * e.yScale
    out.push({ ...e, insertionPoint: { ...e.insertionPoint, x: e.insertionPoint.x + x * cos - y * sin, y: e.insertionPoint.y + x * sin + y * cos } })
  }
  return out
}

/** A table is drawn as the block that belongs to it: the converter stops at a table without cells. */
function tables(blocks) {
  const byHandle = new Map(blocks.map((b) => [b.handle, b]))
  return (e) => {
    if (e.type !== 'ACAD_TABLE') return [e]
    const b = byHandle.get(e.blockRecordHandle)
    if (!b?.entities?.length || !e.startPoint) return []
    const d = e.directionVector
    return [{ type: 'INSERT', handle: e.handle, layer: e.layer, isVisible: e.isVisible, name: b.name, insertionPoint: e.startPoint, xScale: 1, yScale: 1, zScale: 1, rotation: d && (d.x || d.y) ? Math.atan2(d.y, d.x) : 0, columnCount: 1, rowCount: 1, extrusionDirection: { x: 0, y: 0, z: 1 } }]
  }
}

/** Changes the read drawing itself. */
export function prepare(db) {
  const blocks = db.tables.BLOCK_RECORD.entries
  const hidden = new Set(db.tables.LAYER.entries.filter((l) => l.off || l.frozen).map((l) => l.name))
  const bases = new Map(blocks.filter((b) => b.basePoint && (b.basePoint.x || b.basePoint.y)).map((b) => [b.name, b.basePoint]))
  const table = tables(blocks)
  const set = (entities) => entities.flatMap(table).filter((e) => e.isVisible !== false && !hidden.has(e.layer)).map(unmirror).flatMap((e) => (e.type === 'INSERT' ? place(e, bases) : [e]))
  for (const b of blocks) if (b.entities) b.entities = set(b.entities)
  if (db.entities) db.entities = set(db.entities)
  return db
}
