// The list of features. Every feature has a small piece to try. The drawings come from the app itself, see maak-tekeningen.mjs.
const FEATURES = [
  { group: ['Start faster', 'Sneller beginnen'], items: [
    { id: 'trace', name: ['Trace a DWG, PDF or picture', 'Teken over een DWG of PDF'], what: ['Your old drawing lies in grey underneath. You draw over it. DXF works too.', 'Je oude tekening ligt er grijs onder. Jij tekent eroverheen. Ook met DXF of een foto.'] },
    { id: 'library', name: ['Choose windows, floors and roof parts', 'Kies ramen, vloeren en dakdelen'], what: ['The parts are ready in a library. Pick one, then pick a size.', 'De onderdelen staan klaar in een bibliotheek. Kies er een, en dan een maat.'] }] },
  { group: ['Get the sizes right', 'De maten goed krijgen'], items: [
    { id: 'type', name: ['Type a distance', 'Typ een afstand'], what: ['Type how wide the cavity must be. The part moves to exactly that place.', 'Typ hoe breed de spouw is. Het onderdeel schuift precies naar die plek.'] },
    { id: 'brick', name: ['Choose the brick and the joint', 'Kies de steen en de voeg'], what: ['The brickwork is drawn again with the size and joint you choose.', 'Het metselwerk wordt opnieuw getekend met de maat en voeg die je kiest.'] }] },
  { group: ['Make it clear', 'Het duidelijk maken'], items: [
    { id: 'name', name: ['Use labels or numbers', 'Gebruik labels of nummers'], what: ['Put the name beside each line, or use numbers with a list.', 'Zet de naam naast elke lijn, of gebruik nummers met een lijst.'] },
    { id: 'check', name: ['Check small text and overlap', 'Controleer kleine tekst en overlap'], what: ['Make a mistake on this sheet and see what the check says.', 'Maak een fout op dit blad en kijk wat de controle zegt.'] }] },
  { group: ['Hand it over', 'Het doorgeven'], items: [
    { id: 'print', name: ['Print to scale or save as a PDF', 'Print op schaal of bewaar als PDF'], what: ['Choose a scale. The drawing gets the right size on the paper.', 'Kies een schaal. De tekening krijgt de juiste grootte op het papier.'] },
    { id: 'block', name: ['Add your title block and logo', 'Voeg je titelblok en logo toe'], what: ['Fill in your names. They appear at the bottom of the sheet.', 'Vul je namen in. Ze komen onderaan het blad te staan.'] }] },
]
const DEMOS = (() => {
  const say = (en, nl) => (lang === 'nl' ? nl : en)
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e }
  const svg = (view, body, label) => { const [x, y, w, h] = view.split(' '); return `<svg viewBox="${view}" role="img" aria-label="${label}"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${view}">${body}</svg></svg>` }
  let count = 0
  /** A row of choices. */
  const choose = (title, options, now, pick) => {
    const name = `choice${count++}`
    return el('fieldset', {}, el('legend', { textContent: title }), ...options.map((text, i) => {
      const input = el('input', { type: 'radio', name, checked: i === now }); input.onchange = () => pick(i)
      return el('label', {}, input, el('span', { textContent: text }))
    }))
  }
  const parts = () => { const tools = el('div', { className: 'tools' }), picture = el('div', { className: 'picture' }), result = el('p', { className: 'result' }); result.setAttribute('aria-live', 'polite'); return { tools, picture, result, all: [tools, picture, result] } }
  const wide = () => (lang === 'nl' ? 460 : 410)

  return {
    trace() {
      const { tools, picture, result, all } = parts()
      const steps = [[['steen'], say('brickwork', 'baksteen')], [['wol', 'isol-kop'], say('insulation', 'isolatie')], [['kalk', 'stuc'], say('inner leaf', 'binnenblad')], [['latei', 'binnenlatei'], say('lintels', 'lateien')], [['raam', 'steen-z', 'dagkant-z', 'tocht', 'dagkant', 'band', 'stijl-buiten', 'stijl-binnen'], say('window frame', 'kozijn')], [['slab'], say('cavity tray', 'waterkering')]]
      const range = el('input', { type: 'range', min: 0, max: steps.length, value: 2, id: 'traceStep' })
      const label = el('label', { htmlFor: 'traceStep', textContent: say('Slide to draw', 'Schuif om te tekenen') })
      tools.append(label, range)
      const show = () => {
        const n = +range.value, on = new Set(steps.slice(0, n).flatMap(([ids]) => ids))
        picture.innerHTML = svg('-40 -1800 540 720', `<g fill="none" stroke="#a5adb5" stroke-width="2.2">${DRAWN.lines}</g>${DRAWN.trace.filter((t) => on.has(t.id)).map((t) => t.svg).join('')}`, say('A window head, drawn over a grey line drawing', 'Bovenkant van een kozijn, getekend over een grijze lijntekening'))
        const text = n === 0 ? say('Only the old drawing.', 'Alleen de oude tekening.') : `${say(`${n} of ${steps.length} steps drawn. Last:`, `${n} van ${steps.length} stappen getekend. Als laatste:`)} ${steps[n - 1][1]}.`
        result.textContent = text; range.setAttribute('aria-valuetext', text)
      }
      range.oninput = show; show()
      return all
    },
    library() {
      const { tools, picture, result, all } = parts(), list = DRAWN[lang].library
      let part = 0, size = 0
      const second = el('div')
      const show = () => {
        const v = list[part].variants[size], m = Math.max(v.w, v.h * 1.5) * .06
        picture.innerHTML = svg(`${-m} ${-m} ${v.w + 2 * m} ${v.h + 2 * m}`, v.svg, `${list[part].name}, ${v.name}`)
        result.textContent = `${list[part].name}: ${v.name}.`
      }
      const sizes = () => second.replaceChildren(choose(say('Size or type', 'Maat of soort'), list[part].variants.map((v) => v.name), size, (i) => { size = i; show() }))
      tools.append(choose(say('Part', 'Onderdeel'), lang === 'nl' ? ['Kozijn', 'Vloer', 'Dakrand', 'Latei'] : ['Window', 'Floor', 'Gutter', 'Steel beam'], 0, (i) => { part = i; size = 0; sizes(); show() }), second)
      sizes(); show()
      return all
    },
    type() {
      const { tools, picture, result, all } = parts(), d = DRAWN[lang].type
      const input = el('input', { type: 'number', id: 'gap', min: 20, max: 200, step: 5, value: 40, inputMode: 'numeric' })
      tools.append(el('label', { htmlFor: 'gap', textContent: say('Cavity in mm', 'Spouw in mm') }), input)
      const total = d.width + 100
      picture.innerHTML = svg('-20 -80 690 520', `${d.brick}<g class="moves">${d.rest}</g><g class="sizes" stroke="#111" stroke-width="1.3" font-size="19" text-anchor="middle" fill="#111"></g>`, say('Cavity wall with dimensions', 'Spouwmuur met maten'))
      const show = () => {
        const gap = +input.value
        const good = input.value !== '' && gap >= 20 && gap <= 200
        input.setAttribute('aria-invalid', String(!good))
        if (!good) { result.textContent = say('Type a number from 20 to 200.', 'Typ een getal van 20 tot en met 200.'); return }
        picture.querySelector('.moves').style.transform = `translateX(${100 + gap}px)`
        const thick = d.width - 170, points = [0, 100, 100 + gap, 260 + gap, 260 + gap + thick, total + gap], tick = (x, y) => `M${x - 6} ${y + 6}l12 -12`
        const line = (list, y) => `<path d="M${list[0] - 6} ${y}H${list.at(-1) + 6}${list.map((x) => tick(x, y)).join('')}"/>${list.slice(1).map((x, i) => `<text x="${(x + list[i]) / 2}" y="${y - 7}" stroke="#fff" stroke-width="4" paint-order="stroke">${x - list[i]}</text>`).join('')}`
        picture.querySelector('.sizes').innerHTML = line(points, -18) + line([0, total + gap], -52)
        result.textContent = say(`Cavity ${gap} mm. The whole wall is now ${total + gap} mm.`, `Spouw ${gap} mm. De hele muur is nu ${total + gap} mm.`)
      }
      input.oninput = show; show()
      return all
    },
    brick() {
      const { tools, picture, result, all } = parts(), list = DRAWN[lang].bricks, joints = lang === 'nl' ? ['Verdiept', 'Vlak', 'Hol', 'Schuin'] : ['Recessed', 'Flush', 'Bucket handle', 'Weather struck']
      let size = 0, joint = 0
      const show = () => {
        const b = list[size]
        picture.innerHTML = svg('-150 12 420 236', b.joints[joint], `${b.name}, ${joints[joint]}`)
        result.textContent = `${b.name}, ${b.size} mm. ${say('Joint', 'Voeg')}: ${joints[joint].toLowerCase()}.`
      }
      tools.append(choose(say('Brick', 'Steen'), list.map((b) => b.name), 0, (i) => { size = i; show() }), choose(say('Joint', 'Voeg'), joints, 0, (i) => { joint = i; show() }))
      show()
      return all
    },
    name() {
      const { tools, picture, result, all } = parts(), n = DRAWN[lang].names
      const show = (i) => {
        picture.innerHTML = svg('84 89 116 81', i ? n.numbers : n.lines, i ? say('Wall with numbers and a list', 'Muur met nummers en een lijst') : say('Wall with a label beside each line', 'Muur met een label naast elke lijn'))
        result.textContent = i ? say('Numbers keep a busy drawing calm.', 'Nummers houden een volle tekening rustig.') : say('With lines, you see at once which name goes with which part.', 'Met lijnen zie je meteen welke naam bij welk onderdeel hoort.')
      }
      tools.append(choose(say('Show names as', 'Toon namen als'), [say('Labels with lines', 'Labels met lijnen'), say('Numbers with a list', 'Nummers met een lijst')], 0, show))
      show(0)
      return all
    },
    check() {
      const { tools, picture, all } = parts(), list = DRAWN[lang].check
      const result = el('div', { className: 'result findings' }); result.setAttribute('aria-live', 'polite'); all[2] = result
      const flip = (text) => { const input = el('input', { type: 'checkbox' }); input.onchange = show; tools.append(el('label', { className: 'tick' }, input, text)); return input }
      const long = flip(say('Make the drawing number too long', 'Maak het tekeningnummer te lang')), over = flip(say('Slide two labels over each other', 'Schuif twee labels over elkaar'))
      function show() {
        const c = list[(long.checked ? 1 : 0) + (over.checked ? 2 : 0)]
        picture.innerHTML = svg('84 89 116 71', c.svg, say('Wall with labels', 'Muur met labels')) + svg('150 261 50 24', c.svg, say('Title and number of the sheet', 'Titel en nummer van het blad'))
        result.replaceChildren(el('b', { textContent: c.found.length ? say(`${c.found.length} to look at`, `${c.found.length} om na te kijken`) : say('Nothing found.', 'Niets gevonden.') }), ...c.found.map((t) => el('p', { textContent: t })))
      }
      show()
      return all
    },
    print() {
      const { tools, picture, result, all } = parts(), list = DRAWN[lang].print
      const show = (i) => {
        const { scale, svg: body } = list[i], size = String(wide() / scale).replace('.', lang === 'nl' ? ',' : '.')
        picture.innerHTML = svg('-1 -1 212 299', `<rect width="210" height="297" fill="#fff" stroke="#7f8994" stroke-width=".5"/>${body}`, say(`Sheet at scale 1:${scale}`, `Blad op schaal 1:${scale}`))
        result.textContent = say(`The wall is ${wide()} mm thick. At 1:${scale} that is ${size} mm on paper.`, `De muur is ${wide()} mm dik. Op 1:${scale} is dat ${size} mm op papier.`)
      }
      tools.append(choose(say('Scale', 'Schaal'), list.map((p) => `1:${p.scale}`), 1, show))
      show(1)
      return all
    },
    block() {
      const { tools, picture, result, all } = parts()
      const field = (id, text, value) => { const input = el('input', { id, value, maxLength: 16, autocomplete: 'off' }); input.oninput = show; tools.append(el('span', { className: 'field' }, el('label', { htmlFor: id, textContent: text }), input)); return input }
      const office = field('office', say('Practice', 'Bureau'), say('Your practice', 'Jouw bureau')), project = field('project', say('Project', 'Project'), say('House', 'Woonhuis'))
      let logo = 0
      tools.append(choose('Logo', [say('Arches', 'Bogen'), say('Lines', 'Lijnen'), say('Circle', 'Cirkel'), say('None', 'Geen')], 0, (i) => { logo = i; show() }))
      function show() {
        picture.innerHTML = svg('-6 247 117 56', `<path d="M0 100H210V297H0Z" fill="#fff" stroke="#7f8994" stroke-width=".3"/>${DRAWN[lang].block[logo]}`, say('Title block of the sheet', 'Titelblok van het blad')).replace('<svg ', '<svg preserveAspectRatio="xMaxYMax" ')
        for (const t of picture.querySelectorAll('text')) { if (t.textContent === 'KANTOORNAAM') t.textContent = office.value; else if (t.textContent === 'PROJECTNAAM') t.textContent = project.value }
      }
      result.textContent = say('You fill this in once. It comes on every sheet of the drawing. These logos are examples.', 'Je vult dit één keer in. Het komt op elk blad van de tekening. Deze logo’s zijn voorbeelden.')
      show()
      return all
    },
  }
})()
