# DWG reader of SectionDraw

This folder is a separate program. It reads a DWG file and returns an SVG drawing. SectionDraw starts it only when you choose a DWG as underlay, and talks to it only by sending a file and receiving the SVG as a message.

It is free software under the GNU General Public License version 3 (see LICENSE). You may use, study, change and share it under that licence.

Contents and sources:
- `worker.js` and `prepare.js`: written for SectionDraw, GPL-3.0. Their full source is the files themselves. `prepare.js` sets base points of blocks, mirrored parts, rows of blocks and hidden layers right.
- `dist/libredwg-web.js` and `wasm/`: @mlightcad/libredwg-web 0.9.17, GPL-3.0, a WebAssembly build of GNU LibreDWG.
  Source: https://github.com/mlightcad/libredwg-web (and https://www.gnu.org/software/libredwg/).

The rest of SectionDraw is not part of this program and is not covered by this licence.
