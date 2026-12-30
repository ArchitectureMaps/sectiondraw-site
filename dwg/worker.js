// DWG reader of SectionDraw: a separate program, apart from the app, that turns a DWG file into an SVG drawing.
// It uses LibreDWG through @mlightcad/libredwg-web. Free software under the GNU General Public License version 3:
// see LICENSE and README.md in this folder. The app only sends it a file and gets an SVG back, as a message.
import { Dwg_File_Type, LibreDwg } from './dist/libredwg-web.js'
import { prepare } from './prepare.js'

let reader

self.onmessage = async (event) => {
  try {
    reader ??= await LibreDwg.create(new URL('./wasm', import.meta.url).href)
    const data = reader.dwg_read_data(event.data, Dwg_File_Type.DWG)
    if (data === undefined) throw new Error('read')
    const db = prepare(reader.convert(data))
    reader.dwg_free(data)
    self.postMessage({ svg: reader.dwg_to_svg(db), unit: db.header?.INSUNITS ?? null })
  } catch (error) {
    self.postMessage({ error: String(error?.message ?? error) })
  }
}
