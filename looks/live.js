{
const $ = (id) => document.getElementById(id), live = $('live')
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x) }
const mix = (a, b, k) => a + (b - a) * k
const TAU = Math.PI * 2

/* ---------- the looks: colours, paint, lamps. The shapes are in live.css. ---------- */
const LOOKS = {
  regatta: { name: 'Regatta', maker: 'Origin', tone: 'light', ship: ['400i', '400i', [56, 32]], hello: 'Your suite is as you left it.', shield: 1,
    dark: { bg: '#08131d', panel: '#0f1f2d', ink: '#f2f5f7', dim: '#a3b3c0', line: '#304656', a: '#dcbc7f', b: '#8fc1da', warn: '#ffcf5c', bad: '#ff7d72', on: '#08131d', paint: '#dfe3ea', trim: '#b99a5e', cool: '#8fb4d8', warm: '#c99a5a', plume: '#a9d8ff', day: 0.12, streak: ['#dcbc7f', '#f2f5f7', '#8fc1da'] },
    light: { bg: '#f1f4f6', panel: '#ffffff', ink: '#0e2233', dim: '#4f606d', line: '#b7c1ca', a: '#87631d', b: '#1f6488', warn: '#8a5a00', bad: '#b3202c', on: '#ffffff', paint: '#f1f3f6', trim: '#1c3f5c', cool: '#9ab6cf', warm: '#caa56a', plume: '#3f9bd6', day: 0.85, streak: ['#a88338', '#6f8da3', '#1f6488'] } },
  roughneck: { name: 'Roughneck', maker: 'Drake', tone: 'dark', ship: ['Cutlass Black', 'cutlass', [37.5, 26.5]], hello: 'She holds together. Mostly.', shield: 2,
    dark: { bg: '#191a12', panel: '#2b2c20', ink: '#f2ecd8', dim: '#c0ba9f', line: '#55553f', a: '#f5a800', b: '#e2dcc0', b2: '#e2dcc0', warn: '#f5a800', bad: '#ff7a5a', on: '#191a12', black: '#0e0f09', sand: '#f2ecd8', sand2: '#b9b397', amber: '#f5a800', paint: '#77756a', trim: '#e09a12', cool: '#c8c39a', warm: '#ff7a2a', plume: '#ffb04a', day: 0.06, streak: ['#f5a800', '#e2dcc0', '#8a8564'] },
    light: { bg: '#c3b893', panel: '#d3caa9', ink: '#1a1a0f', dim: '#46422d', line: '#8b8260', a: '#1a1a0f', b: '#2e3f24', b2: '#dcd3b2', warn: '#6b4300', bad: '#86150a', on: '#f2ecd8', black: '#23241a', sand: '#efe7cb', sand2: '#bdb596', amber: '#f0a30a', paint: '#8d8564', trim: '#3a3f28', cool: '#e8dfb8', warm: '#d98a3a', plume: '#d2560f', day: 0.55, streak: ['#5a5233', '#2e3f24', '#8f2d0a'] } },
  confluence: { name: 'Confluence', maker: 'MISC', tone: 'dark', ship: ['Starlancer MAX', 'starlancer', [90, 60]], hello: 'Both halves of me are pleased.', shield: 3,
    dark: { bg: '#061a1c', panel: '#0b2a2d', ink: '#e4f7f1', dim: '#a3c8c1', line: '#24565a', a: '#ff9d78', b: '#4fd9bd', warn: '#ffd05c', bad: '#ff7480', on: '#04201f', glow: '#0e3f42', paint: '#b9b8ae', trim: '#2f9a8c', cool: '#4fe0d0', warm: '#ff8f6b', plume: '#7ff5e0', day: 0.08, streak: ['#4fd9bd', '#ff9d78', '#c9fff2'] },
    light: { bg: '#dcece6', panel: '#f3faf6', ink: '#0a2c2c', dim: '#3a5b57', line: '#9fc6bb', a: '#b03c1c', b: '#167a6c', warn: '#7d5200', bad: '#b01e35', on: '#ffffff', glow: '#ffffff', paint: '#e6e6de', trim: '#1f8f7f', cool: '#8fe0d2', warm: '#ff9d78', plume: '#0fa38f', day: 0.7, streak: ['#1f8f7f', '#d0643f', '#5d9f94'] } },
  tuesday: { name: 'Tuesday', maker: 'Our own', tone: 'dark', ship: ['Zeus Mk II', 'zeus', [46, 35]], hello: 'Eight lanterns lit. All’s well.', shield: 0,
    dark: { bg: '#0e0c24', panel: '#1a1740', ink: '#f1eefc', dim: '#b8b3da', line: '#3d3778', a: '#ff9147', b: '#86b8ff', warn: '#ffc92e', bad: '#ff7076', on: '#1a0d04', paint: '#a9b0c0', trim: '#5b52c4', cool: '#7a93ff', warm: '#ff8a3c', plume: '#ff9a4d', day: 0, streak: ['#ff9147', '#86b8ff', '#b9a8ff'] },
    light: { bg: '#e6e3f4', panel: '#f8f7fe', ink: '#191540', dim: '#4f4a7c', line: '#b9b3dc', a: '#b8480c', b: '#2f5dbd', warn: '#855700', bad: '#b3202c', on: '#ffffff', paint: '#e4e4f0', trim: '#5b52c4', cool: '#a9b4ff', warm: '#ffae7a', plume: '#e0611a', day: 0.7, streak: ['#c05a1e', '#4a63c9', '#8f86d6'] } },
}
for (const [k, m] of Object.entries(MORE)) LOOKS[k] = m.look
const PERSON = { paint: '#ffffff' }

/* ---------- the sample flight ---------- */
const MOMENTS = [['standby', 'Standby', 11], ['board', 'Welcome aboard', 10], ['takeoff', 'Take-off', 12], ['flight', 'Flying', 9], ['align', 'Lining up', 7], ['travel', 'Quantum', 16], ['arrive', 'Arrival', 9], ['fight', 'Under fire', 15], ['land', 'Landing', 13], ['foot', 'On foot', 9]]
const HOME = 'ArcCorp', TOWN = 'Area18', AWAY = 'Crusader', PORT = 'Orison', WHOLE = 22.4
const pct = (l, x, h) => ({ l, v: Math.round(x * 100), u: '%', f: x, t: x < 0.25 ? 'bad' : x < 0.5 ? 'warn' : '' })
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function at(m, q, look) {
  const s = { m, reveal: 1, gear: 0, height: 9, pad: 0, thrust: 0.3, roll: 0, pitch: 0, yaw: 0, shield: 0, levels: [1, 1, 1, 1], hits: [9, 9, 9, 9], az: 2.45, el: 0.24, far: 10.2, hurt: 0, shake: 0, person: false, speed: 0, warp: 0, rise: 0, from: 0, to: 0, line: null, main: [], state: [], say: '', sub: '', where: '', door: 0 }
  const fuel = (h, qf, hull = 1, sh = 1) => [pct('Hull', hull), pct('Shields', sh), pct('Hydrogen', h), pct('Quantum fuel', qf)]
  const idle = Math.sin(q * 0.7)
  s.state = fuel(0.97, 1)
  if (m === 'standby') Object.assign(s, { reveal: 0, thrust: 0, say: 'Standing by', sub: 'I’ll wake when you climb aboard.', where: 'Waiting for the game', state: [] })
  if (m === 'board') {
    const on = (k) => ease((q - 3.4 - k * 0.45) / 1.1)
    Object.assign(s, { door: clamp(q / 2.6), reveal: clamp((q - 1.7) / 2.4) * 1.12, gear: 1, height: 0, pad: 1, thrust: 0, az: mix(2.0, 2.55, ease(q / 9)), el: 0.2, far: 9.6, say: 'Welcome aboard', sub: look.hello, where: `${TOWN}, ${HOME}` })
    s.state = [pct('Hull', on(0)), pct('Shields', on(1)), pct('Hydrogen', on(2) * 0.97), pct('Quantum fuel', on(3))].map((g) => ({ ...g, t: '' }))
    s.main = [{ l: 'Doors', v: q < 5 ? 'Open' : 'Shut', u: '', f: q < 5 ? 1 : 0 }, { l: 'Landing gear', v: 'Down', u: '', f: 1 }, look.hold ?? { l: 'Cargo', v: '32', u: 'SCU', f: 0.4 }, { l: 'Engines', v: q < 7 ? 'Off' : 'Ready', u: '', f: ease((q - 6) / 1.5) }]
  }
  if (m === 'takeoff') {
    const up = ease((q - 1.6) / 9) ** 1.5, gear = 1 - ease((q - 4.4) / 3.2), metres = up * 940
    Object.assign(s, { gear, height: Math.min(4, up * 9), pad: clamp(1.3 - up * 3), thrust: q < 1.6 ? q / 2.6 : 0.62 + up * 0.35, pitch: 0.16 * ease((q - 3) / 5), az: mix(1.95, 1.45, ease(q / 12)), el: 0.05, far: 9.4, rise: up * 1.1, from: 1, where: `Leaving ${TOWN}`, say: q < 1.6 ? 'Engines up' : gear > 0.98 ? 'Lifting off' : gear > 0.02 ? 'Gear coming up' : 'Gear up', sub: gear > 0.02 ? `${TOWN} traffic control has cleared you.` : 'Clean and climbing.' })
    s.main = [{ l: 'Height', v: Math.round(metres), u: 'm', f: metres / 1000 }, { l: 'Climb', v: Math.round(up * 96 + (q > 1.6 ? 4 : 0)), u: 'm/s', f: up * 0.8 }, { l: 'Landing gear', v: gear > 0.98 ? 'Down' : gear > 0.02 ? 'Moving' : 'Up', u: '', f: gear }, { l: 'Thrust', v: Math.round(s.thrust * 100), u: '%', f: s.thrust }]
  }
  if (m === 'flight') {
    const v = mix(180, 612, ease(q / 7))
    Object.assign(s, { thrust: 0.55 + 0.4 * ease(q / 5), roll: 0.34 * Math.sin(q * 0.8), pitch: 0.06 * idle, yaw: -0.12 * Math.sin(q * 0.8), az: 2.2 + 0.1 * idle, el: 0.3, far: 9.4, speed: 0.12 + 0.1 * ease(q / 6), from: 1 - 0.4 * ease(q / 9), where: `Above ${HOME}`, say: `Clear of ${TOWN}`, sub: `Course is set for ${PORT}.` })
    s.main = [{ l: 'Speed', v: Math.round(v), u: 'm/s', f: v / 1115 }, { l: 'Throttle', v: Math.round(s.thrust * 100), u: '%', f: s.thrust }, { l: 'G-force', v: (1 + 2.1 * Math.abs(Math.sin(q * 0.8))).toFixed(1), u: 'g', f: 0.15 + 0.4 * Math.abs(Math.sin(q * 0.8)) }, { l: 'Boost', v: 86, u: '%', f: 0.86 }]
    s.state = fuel(0.93 - q * 0.002, 1)
  }
  if (m === 'align') {
    const k = ease(q / 6), sp = ease((q - 1) / 5.4)
    Object.assign(s, { thrust: 0.35 + sp * 0.4, az: mix(2.2, 0.62, ease(q / 5.5)), el: 0.2, far: 9.2, speed: 0.08, from: 0.55 * (1 - k), to: 0.02, line: { p: 0, l: HOME, r: AWAY, c: `${WHOLE} million km` }, where: `${HOME} orbit`, say: k < 0.97 ? `Lining up on ${AWAY}` : 'Ready to jump', sub: k < 0.97 ? 'Hold her steady.' : 'On your word.' })
    s.main = [{ l: 'Lined up', v: Math.round(k * 100), u: '%', f: k }, { l: 'Drive charge', v: Math.round(sp * 100), u: '%', f: sp }, { l: 'Trip', v: '2:04', u: 'min', f: 1 }, { l: 'Needs', v: 18, u: '% fuel', f: 0.18 }]
    s.shake = sp * 0.25
  }
  if (m === 'travel') {
    const p = ease(q / 16) * 0.82 + (q / 16) * 0.18, kick = Math.exp(-q * 1.6)
    Object.assign(s, { thrust: 1, az: 0.3 + 0.07 * Math.sin(q * 0.35), el: 0.17, far: 8.6 + kick * 2.4, warp: clamp(q / 0.7) * clamp((16 - q) / 0.9), line: { p, l: HOME, r: AWAY, c: `${(WHOLE * (1 - p)).toFixed(1)} million km to go` }, where: 'Between worlds', say: `${AWAY} in ${clock(124 * (1 - p))}`, sub: q < 5 ? `${HOME} is behind us.` : q < 11 ? 'Nothing to do but enjoy the view.' : 'Coming up on the far side.', shake: 0.25 + kick })
    s.main = [{ l: 'To go', v: (WHOLE * (1 - p)).toFixed(1), u: 'M km', f: 1 - p }, { l: 'Arrive in', v: clock(124 * (1 - p)), u: 'min', f: 1 - p }, { l: 'Travelled', v: Math.round(p * 100), u: '%', f: p }, { l: 'Quantum fuel', v: Math.round(100 - 18 * p), u: '%', f: 1 - 0.18 * p }]
    s.state = fuel(0.91, 1 - 0.18 * p)
  }
  if (m === 'arrive') {
    const k = 1 - Math.pow(1 - clamp(q / 4.5), 3)
    Object.assign(s, { thrust: 0.3, az: mix(0.55, 1.9, ease(q / 7)), el: 0.22, far: mix(8.6, 10, k), speed: 0.3 * (1 - k) + 0.03, to: 0.04 + 0.96 * k, line: { p: 1, l: HOME, r: AWAY, c: `${WHOLE} million km in 2:04` }, where: `${AWAY} orbit`, say: `Welcome to ${AWAY}`, sub: `${PORT} is below, in the clouds.` })
    s.main = [{ l: 'Trip took', v: '2:04', u: 'min', f: 1 }, { l: 'Speed', v: Math.round(mix(980, 210, k)), u: 'm/s', f: mix(0.9, 0.2, k) }, { l: `${PORT}`, v: Math.round(mix(1420, 1180, k)), u: 'km', f: 0.8 }, { l: 'Quantum fuel', v: 82, u: '%', f: 0.82 }]
    s.state = fuel(0.91, 0.82)
  }
  if (m === 'fight') {
    const hit = [[2.2, 1, 0.3], [4.1, 1, 0.26], [5.6, 3, 0.35], [7.2, 1, 0.24], [12.2, 1, 0.2]], lv = [1, 1, 0.94, 1], ages = [9, 9, 9, 9]
    let shake = 0
    for (const [when, face, cost] of hit) if (q > when) { lv[face] = Math.max(0, lv[face] - cost * ease((q - when) * 3)); ages[face] = q - when; shake = Math.max(shake, Math.exp(-(q - when) * 4)) }
    const missile = q > 8.2 && q < 12.1
    Object.assign(s, { levels: lv, hits: ages, shake: shake * 1.5, shield: 0.55 + 0.45 * Math.max(shake, 0), thrust: 0.9, roll: 0.5 * Math.sin(q * 0.9), yaw: 0.3 * Math.sin(q * 0.55), pitch: 0.12 * Math.sin(q * 1.1), az: 2.35, el: 0.42, far: 11.2, speed: 0.2, to: 0.8, alarm: missile, where: `${AWAY} orbit`, say: missile ? 'Missile incoming' : q < 2.2 ? 'Hostile close by' : lv[1] < 0.3 ? 'Turn your back away' : 'Taking hits astern', sub: missile ? 'Decoys now, then break hard.' : q < 2.2 ? 'Shields are up on all four sides.' : `Rear shield is down to ${Math.round(lv[1] * 100)} percent.` })
    s.main = [pct('Front shield', lv[0]), pct('Rear shield', lv[1]), pct('Left shield', lv[2]), pct('Right shield', lv[3])]
    s.state = [pct('Hull', q > 12.2 ? 0.94 : 1), { l: 'Decoys', v: missile && q > 9.6 ? 16 : 20, u: 'left', f: missile && q > 9.6 ? 0.67 : 0.83 }, { l: 'Ammo', v: Math.round(840 - q * 22), u: 'rounds', f: (840 - q * 22) / 1000 }, pct('Hydrogen', 0.88)]
  }
  if (m === 'land') {
    const d = 1 - ease(q / 10.4), gear = ease((q - 1.8) / 3.2), h = d * d
    const down = q > 10.4, squat = down ? Math.exp(-(q - 10.4) * 3) * Math.cos((q - 10.4) * 9) * 0.03 : 0
    Object.assign(s, { gear, height: h * 2.6 - Math.max(0, squat), pad: clamp(1.25 - h * 1.6), thrust: down ? 0.5 * Math.exp(-(q - 10.4) * 2) : 0.5, pitch: 0.07 * d, az: mix(1.15, 1.9, ease(q / 12)), el: mix(0.04, 0.14, ease(q / 12)), far: 9.4, rise: -d * (1 - d) * 1.6, to: 0.9 * clamp(d * 2), where: `${PORT}, ${AWAY}`, say: down ? 'Touchdown' : gear < 0.02 ? `Landing at ${PORT}` : gear < 0.98 ? 'Gear coming down' : 'Gear down', sub: down ? 'Neatly done. Doors when you’re ready.' : h < 0.12 ? 'Easy now. Nearly there.' : 'Hangar 7 is yours.' })
    s.main = [{ l: 'Height', v: Math.round(h * 180), u: 'm', f: h }, { l: 'Descent', v: down ? 0 : Math.max(1, Math.round(d * (1 - d) * 46)), u: 'm/s', f: d * (1 - d) * 2.4 }, { l: 'Landing gear', v: gear > 0.98 ? 'Down' : gear > 0.02 ? 'Moving' : 'Up', u: '', f: gear }, { l: 'Speed', v: down ? 0 : Math.round(d * 60), u: 'm/s', f: d * 0.5 }]
    s.state = fuel(0.85, 0.82, 0.94, 0.9)
  }
  if (m === 'foot') {
    Object.assign(s, { person: true, height: 0, pad: 1, reveal: clamp(q / 1.8) * 1.12, thrust: 0, az: 0.55 * Math.sin(q * 0.35), el: 0.04, far: 9.6, where: `${PORT}, ${AWAY}`, say: `Mind the edge`, sub: 'The air’s good here. Helmet can come off.' })
    s.main = [{ l: 'Heart rate', v: Math.round(74 + 4 * Math.sin(q)), u: 'bpm', f: 0.42 }, pct('Oxygen', 1), pct('Food', 0.72), pct('Water', 0.44)]
    s.state = [pct('Health', 1), { l: 'Outside', v: 18, u: '°C', f: 0.55 }, { l: 'Suit', v: 'Sealed', u: '', f: 1 }, { l: 'Pistol', v: 24, u: 'rounds', f: 0.8 }]
  }
  return s
}

/* ---------- parts that each look draws its own way ---------- */
let look = 'regatta', tone = 'light', C = {}, uid = 0
const seed = (n, r, a, turn) => { let d = ''; for (let i = 0; i <= 72; i++) { const t = i / 72 * TAU, k = r * (1 + a * Math.sin(n * t + turn)); d += `${i ? 'L' : 'M'}${(50 + k * Math.cos(t)).toFixed(1)} ${(50 + k * Math.sin(t)).toFixed(1)}` } return d + 'Z' }
const WAVE = (() => { let d = 'M-100 0'; for (let x = -100; x <= 200; x += 5) d += `L${x} ${(4 * Math.sin(x / 50 * TAU)).toFixed(1)}`; return d + 'V130H-100Z' })()

function gauge(i) {
  const el = document.createElement('div'); el.className = 'g'
  if (MORE[look]) el.innerHTML = MORE[look].gauge(i)
  if (look === 'tuesday') el.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><path class="tr" d="M24.6 95.4A50 50 0 1 1 95.4 95.4"/><path class="fi" pathLength="100" d="M24.6 95.4A50 50 0 1 1 95.4 95.4"/><circle r="7"/></svg><div class="tx"><b></b><i></i></div><span></span>'
  if (look === 'regatta') el.innerHTML = '<span></span><b><em></em><i></i></b><div class="rule"><s></s></div>'
  if (look === 'roughneck') el.innerHTML = '<span></span><b><em></em><i></i></b><div class="cells"><s></s></div>'
  if (look === 'confluence') { const id = `c${uid++}`; el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><clipPath id="${id}"><path d="${seed(3, 42, 0.07, i * 1.7)}"/></clipPath><path class="in" d="${seed(3, 42, 0.07, i * 1.7)}"/><g clip-path="url(#${id})"><path class="sea" d="${WAVE}"/></g><path class="r1" d="${seed(3, 42, 0.07, i * 1.7)}"/><path class="r2" d="${seed(2, 47, 0.06, i * 2.3 + 1)}"/></svg><div class="tx"><b><em></em><i></i></b><span></span></div>` }
  el.querySelectorAll('em').forEach((e) => { e.style.fontStyle = 'normal' })
  const b = el.querySelector('em') || el.querySelector('b'), u = el.querySelector('i'), l = el.querySelector('span'), fi = el.querySelector('.fi'), tip = el.querySelector('circle'), sea = el.querySelector('.sea')
  let f = null
  return { el, set(g, t, dt) {
    if (b.textContent !== String(g.v)) b.textContent = g.v; if (u.textContent !== g.u) u.textContent = g.u; if (l.textContent !== g.l) { l.textContent = g.l }
    el.dataset.t = g.t || ''; f = f == null ? g.f : mix(f, g.f, 1 - Math.exp(-dt * 7)); const k = clamp(f)
    el.style.setProperty('--f', (k * 100).toFixed(2) + '%')
    el.style.setProperty('--n', k.toFixed(4)); MORE[look]?.set?.(el, k)
    if (fi) { fi.style.strokeDasharray = `${k * 100} 200`; fi.style.opacity = k < 0.004 ? 0 : 1; const a = (135 + 270 * k) * Math.PI / 180; tip.setAttribute('cx', 60 + 50 * Math.cos(a)); tip.setAttribute('cy', 60 + 50 * Math.sin(a)) }
    if (sea) sea.setAttribute('transform', `translate(${calm ? 0 : (t * 14 + i * 17) % 50 - 25} ${mix(94, 6, k)})`)
  } }
}

function route() {
  const el = $('line'), N = 33, extra = MORE[look]?.route(el)
  if (look === 'tuesday') el.innerHTML = `<div class="lamps">${'<s></s>'.repeat(N)}</div><p><span></span><b></b><span></span></p>`
  if (look === 'roughneck') el.innerHTML = '<p><span></span><b></b><span></span></p><div class="chev"><s></s></div>'
  if (look === 'regatta') el.innerHTML = '<svg viewBox="0 0 1000 40" preserveAspectRatio="none"><path class="all" d="M0 34Q500 -22 1000 34" fill="none" stroke="var(--line)" vector-effect="non-scaling-stroke"/><clipPath id="gone1"><rect y="-10" height="60"/></clipPath><path clip-path="url(#gone1)" d="M0 34Q500 -22 1000 34" fill="none" stroke="var(--a)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><i class="boat"></i><p><span></span><b></b><span></span></p>'
  if (look === 'confluence') { const s = (o) => { let d = ''; for (let x = 0; x <= 1000; x += 8) d += `${x ? 'L' : 'M'}${x} ${(20 + 14 * Math.sin(x / 1000 * TAU * 5 + o)).toFixed(1)}`; return d }, id = `r${uid++}`
    el.innerHTML = `<svg viewBox="0 0 1000 40" preserveAspectRatio="none"><clipPath id="${id}"><rect y="-10" height="60"/></clipPath><g fill="none" stroke="var(--line)" stroke-width="1.5"><path vector-effect="non-scaling-stroke" d="${s(0)}"/><path vector-effect="non-scaling-stroke" d="${s(Math.PI)}"/></g><g fill="none" stroke-width="3.5" clip-path="url(#${id})"><path vector-effect="non-scaling-stroke" stroke="var(--b)" d="${s(0)}"/><path vector-effect="non-scaling-stroke" stroke="var(--a)" d="${s(Math.PI)}"/></g></svg><p><span></span><b></b><span></span></p>` }
  const [l, c, r] = el.querySelector('p').children, lamps = [...el.querySelectorAll('.lamps s')], boat = el.querySelector('.boat'), rect = el.querySelector('rect')
  if (boat) boat.style.cssText = 'position:absolute;width:.8em;height:.8em;margin:-.4em;border-radius:50%;background:var(--a);box-shadow:0 0 0 .3em var(--bg),0 0 0 calc(.3em + 1px) var(--a)'
  return (d) => {
    el.classList.toggle('gone', !d); if (!d) return
    l.textContent = d.l; c.textContent = d.c; r.textContent = d.r; el.style.setProperty('--f', d.p * 100 + '%')
    extra?.(d); lamps.forEach((s, i) => { const k = i / (N - 1); s.classList.toggle('on', k <= d.p); s.classList.toggle('now', Math.abs(k - d.p) < 0.5 / (N - 1)) })
    if (boat) { const y = (1 - d.p) ** 2 * 34 + 2 * (1 - d.p) * d.p * -22 + d.p ** 2 * 34; boat.style.left = d.p * 100 + '%'; boat.style.top = (y / 40) * 2.2 + 'em' }
    if (rect) rect.setAttribute('width', d.p * 1000)
  }
}

/* Each look keeps time in its own way. */
function face() {
  const el = $('clock'), dots = (n, r, f) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU - Math.PI / 2; return f(i, r * Math.cos(a), r * Math.sin(a), a) }).join('')
  if (look === 'tuesday') el.innerHTML = `<svg viewBox="-120 -120 240 240" class="dial"><circle r="104" fill="none" stroke="var(--line)" stroke-width=".7"/><circle class="halo" r="86" fill="none" stroke="var(--line)" stroke-width=".7" stroke-dasharray="1 5"/>${dots(60, 104, (i, x, y) => `<circle class="d" cx="${x}" cy="${y}" r="1.9" fill="var(--a)"/>`)}${dots(8, 86, (i, x, y) => `<g class="lan" transform="translate(${x} ${y})"><circle r="4.4" fill="var(--panel)" stroke="var(--a)" stroke-width="1.1"/><circle class="lit" r="2.6" fill="var(--a)"/></g>`)}<text class="t" y="12" text-anchor="middle" font-size="46" font-weight="560" fill="var(--ink)" style="font-stretch:112%;font-variant-numeric:tabular-nums"></text><text class="d1" y="34" text-anchor="middle" font-size="10" fill="var(--dim)"></text><text class="d2" y="-34" text-anchor="middle" font-size="10" fill="var(--dim)"></text></svg>`
  if (look === 'regatta') el.innerHTML = `<svg viewBox="-120 -120 240 240" class="dial"><circle r="110" fill="var(--panel)" stroke="var(--line)" stroke-width=".6"/><circle r="104" fill="none" stroke="var(--a)" stroke-width=".7"/>${dots(240, 98, (i, x, y) => i % 20 ? `<line x1="${x}" y1="${y}" x2="${x * (i % 4 ? .985 : .96)}" y2="${y * (i % 4 ? .985 : .96)}" stroke="var(--dim)" stroke-width="${i % 4 ? .3 : .6}"/>` : `<line x1="${x}" y1="${y}" x2="${x * .86}" y2="${y * .86}" stroke="var(--a)" stroke-width="2"/>`)}<g transform="translate(0 46)"><circle r="21" fill="none" stroke="var(--line)" stroke-width=".7"/>${dots(12, 18.5, (i, x, y) => `<line x1="${x}" y1="${y}" x2="${x * .86}" y2="${y * .86}" stroke="var(--dim)" stroke-width=".7"/>`)}<line class="vh" y1="1" y2="-10" stroke="var(--b)" stroke-width="1.6" stroke-linecap="round"/><line class="vm" y1="1" y2="-16" stroke="var(--b)" stroke-width=".9" stroke-linecap="round"/></g><text y="80" text-anchor="middle" font-size="7" fill="var(--dim)">Verse</text><path class="hh" d="M-2.6 12L-1.4 -58L0 -62L1.4 -58L2.6 12Z" fill="var(--ink)"/><path class="mm" d="M-2 14L-1 -88L0 -92L1 -88L2 14Z" fill="var(--ink)"/><g class="ss"><line y1="24" y2="-97" stroke="var(--a)" stroke-width=".9"/><circle r="3.2" fill="var(--a)"/><circle cy="-76" r="3" fill="none" stroke="var(--a)" stroke-width=".9"/></g></svg><div class="digits"><b class="t"></b><span class="d1"></span><span class="d2"></span></div>`
  if (look === 'roughneck') { const n = 60, w = 330, h = 150, per = 2 * (w + h), spot = (i) => { let d = (i + 0.5) / n * per - 0; d = (d + w / 2) % per; return d < w ? [d - w / 2, -h / 2, 0] : d < w + h ? [w / 2, d - w - h / 2, 90] : d < 2 * w + h ? [w / 2 - (d - w - h), h / 2, 0] : [-w / 2, h / 2 - (d - 2 * w - h), 90] }
    el.innerHTML = `<svg viewBox="-190 -105 380 210" class="dial"><rect x="-178" y="-88" width="356" height="176" fill="var(--black)"/>${Array.from({ length: n }, (_, i) => { const [x, y, a] = spot(i); return `<rect class="d" x="-6.4" y="-5" width="12.8" height="10" transform="translate(${x} ${y}) rotate(${a})" fill="var(--amber)"/>` }).join('')}<text class="t" y="30" text-anchor="middle" font-size="98" font-family="Saira Stencil One" fill="var(--sand)"></text><text class="d1" y="55" text-anchor="middle" font-size="15" font-weight="600" fill="var(--sand2)"></text><text class="d2" y="-50" text-anchor="middle" font-size="15" font-weight="600" fill="var(--amber)"></text></svg>` }
  if (look === 'confluence') el.innerHTML = '<svg viewBox="-120 -120 240 240" class="dial"><path class="p0" fill="var(--panel)" /><path class="p1" fill="none" stroke="var(--b)" stroke-width="2.4"/><path class="p2" fill="none" stroke="var(--a)" stroke-width="2.4"/><circle class="bead" r="6" fill="var(--ink)"/><text class="t" y="12" text-anchor="middle" font-size="44" font-weight="500" fill="var(--ink)"></text><text class="d1" y="34" text-anchor="middle" font-size="10" fill="var(--dim)"></text><text class="d2" y="-32" text-anchor="middle" font-size="10" fill="var(--dim)"></text></svg>'
  const extra = MORE[look]?.clock(el), q = (s) => el.querySelector(s), all = [...el.querySelectorAll('.d')], lan = [...el.querySelectorAll('.lit')]
  return (show) => {
    el.classList.toggle('gone', !show); if (!show) return
    const n = new Date(), s = n.getSeconds() + (calm ? 0 : n.getMilliseconds() / 1000), hm = `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`
    if (q('.t')) { q('.t').textContent = hm; q('.d1').textContent = n.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }); q('.d2').textContent = `In the verse ${verse()}` }
    extra?.(n, s); if (look === 'tuesday') { all.forEach((d, i) => { const back = (s - i + 60) % 60; d.setAttribute('opacity', back < 12 ? 1 - back / 14 : 0.16); d.setAttribute('r', back < 1 ? 3.6 - back * 1.4 : 1.9) }); lan.forEach((l, i) => l.setAttribute('opacity', s / 7.5 >= i ? 1 : 0)); if (!calm) q('.halo').setAttribute('transform', `rotate(${(s * 6).toFixed(1)})`) }
    if (look === 'roughneck') all.forEach((d, i) => { const on = i <= s, new_ = clamp(s - i); d.setAttribute('opacity', on ? 1 : 0.16); d.setAttribute('height', on && new_ < 0.3 ? 10 + 16 * (1 - new_ / 0.3) : 10) })
    if (look === 'regatta') { const turn = (c, a) => q(c).setAttribute('transform', `rotate(${a})`); turn('.ss', s * 6); turn('.mm', n.getMinutes() * 6 + s / 10); turn('.hh', n.getHours() % 12 * 30 + n.getMinutes() / 2); const [vh, vm] = verse().split(':').map(Number); turn('.vh', vh % 12 * 30 + vm / 2); turn('.vm', vm * 6) }
    if (look === 'confluence') { const a = s / 60 * TAU - Math.PI / 2, ring = (sign, bump) => { let d = '', x = 0; for (let i = 0; i <= 180; i++) { const t = i / 180 * TAU - Math.PI / 2, away = Math.abs(Math.atan2(Math.sin(t - a), Math.cos(t - a))), r = 94 + sign * (5 + 11 * Math.exp(-away * away * 5)) * Math.sin(t * 12 - s * (calm ? 0 : 1.05)); d += `${i ? 'L' : 'M'}${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}` } return d + 'Z' }
      q('.p1').setAttribute('d', ring(1)); q('.p2').setAttribute('d', ring(-1)); q('.p0').setAttribute('d', ring(0)); q('.bead').setAttribute('cx', 94 * Math.cos(a)); q('.bead').setAttribute('cy', 94 * Math.sin(a)) }
  }
}
const verse = () => { const n = new Date(Date.now() + 5.6e6); return `${String(n.getUTCHours()).padStart(2, '0')}:${String(n.getUTCMinutes()).padStart(2, '0')}` }

/* What covers the screen when you climb aboard, and how it opens. p goes from 0 to 1. */
function door() {
  const el = $('door'); let make = MORE[look]?.door
  if (look === 'regatta') make = (p, w, h) => { const l = ease(p / 0.42), o = ease((p - 0.45) / 0.55), y = h * 0.57; return `<rect width="${w}" height="${y * (1 - o)}" fill="var(--panel)"/><rect y="${mix(y, h, o)}" width="${w}" height="${h}" fill="var(--panel)"/><path d="M${w / 2 - w / 2 * l} ${y * (1 - o)}H${w / 2 + w / 2 * l}M${w / 2 - w / 2 * l} ${mix(y, h, o)}H${w / 2 + w / 2 * l}" stroke="var(--a)" stroke-width="2" opacity="${1 - o * o}"/>` }
  if (look === 'roughneck') make = (p, w, h) => { const o = p < 0.3 ? 0 : p < 0.42 ? 0.03 : 0.03 + 0.97 * ease((p - 0.42) / 0.5), j = p > 0.3 && p < 0.42 ? Math.sin(p * 400) * 4 : 0, half = w / 2, s = Math.min(h, w) * 0.09, side = (x, f) => `<g transform="translate(${x + j} 0)"><rect width="${half}" height="${h}" fill="var(--panel)"/><path d="M0 ${h * .2}H${half}M0 ${h * .8}H${half}M${half * .5} ${h * .2}V${h * .8}" stroke="var(--black)" stroke-width="3"/><rect x="${f ? 0 : half - s}" width="${s}" height="${h}" fill="url(#hz)"/>${[.1, .5, .9].map((v) => [.08, .46, .92].map((u) => `<circle cx="${half * u}" cy="${h * v}" r="${s * .09}" fill="var(--black)"/>`).join('')).join('')}</g>`
      return `<defs><pattern id="hz" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${s}" height="${s}" fill="var(--black)"/><rect width="${s / 2}" height="${s}" fill="var(--amber)"/></pattern></defs>${side(-half * o, 0)}${side(half + half * o, 1)}` }
  if (look === 'confluence') make = (p, w, h) => { const o = ease((p - 0.12) / 0.88), R = Math.hypot(w, h) * 0.75 * o * o + Math.min(w, h) * 0.05 * ease(p * 6), hole = (n, r, turn, amp) => { let d = ''; for (let i = 0; i <= 120; i++) { const t = i / 120 * TAU, k = r * (1 + amp * Math.sin(n * t + turn)); d += `${i ? 'L' : 'M'}${(w / 2 + k * Math.cos(t)).toFixed(0)} ${(h * .46 + k * Math.sin(t)).toFixed(0)}` } return d + 'Z' }
      return `<path fill-rule="evenodd" fill="var(--panel)" d="M0 0H${w}V${h}H0Z${hole(5, R, p * 5, .16)}"/><path d="${hole(5, R * 1.02, p * 5, .16)}" fill="none" stroke="var(--b)" stroke-width="5"/><path d="${hole(5, R * 1.1, -p * 4, .13)}" fill="none" stroke="var(--a)" stroke-width="3"/>` }
  if (look === 'tuesday') make = (p, w, h) => { const o = ease((p - 0.55) / 0.45), r = Math.min(w, h) * (0.24 + o * 1.3), out = 1 - o; return `<rect width="${w}" height="${h}" fill="var(--bg)" opacity="${out}"/>${Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU - Math.PI / 2, on = ease(p * 16 - i), x = w / 2 + r * Math.cos(a), y = h * .47 + r * Math.sin(a), k = Math.min(w, h) * .02; return `<g opacity="${out}"><circle cx="${x}" cy="${y}" r="${k * 2.4}" fill="var(--a)" opacity="${on * .22}"/><circle cx="${x}" cy="${y}" r="${k}" fill="var(--panel)" stroke="var(--a)" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${k * .6}" fill="var(--a)" opacity="${on}"/></g>` }).join('')}` }
  return (p) => { if (p <= 0 || p >= 1) { if (el.firstChild) el.textContent = ''; return } const w = el.clientWidth, h = el.clientHeight; el.innerHTML = `<svg viewBox="0 0 ${w} ${h}">${make(calm ? 1 - (1 - p) * 0.4 : p, w, h)}</svg>`; if (calm) el.firstChild.style.opacity = 1 - p }
}

/* Landing pads, painted once for each look. */
function pad() {
  const c = document.createElement('canvas'), n = 1024; c.width = c.height = n; const x = c.getContext('2d'); x.translate(n / 2, n / 2); x.lineCap = 'round'
  const ring = (r, w, s, dash = []) => { x.setLineDash(dash); x.lineWidth = w; x.strokeStyle = s; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); x.setLineDash([]) }
  MORE[look]?.pad(x, C, tone === 'light')
  if (look === 'tuesday') { ring(330, 3, C.b); ring(300, 14, C.line, [2, 24]); ring(440, 2, C.line); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16, X = 385 * Math.cos(a), Y = 385 * Math.sin(a), g = x.createRadialGradient(X, Y, 2, X, Y, 60); g.addColorStop(0, C.a); g.addColorStop(0.2, C.a + '88'); g.addColorStop(1, C.a + '00'); x.fillStyle = g; x.fillRect(X - 60, Y - 60, 120, 120) } }
  if (look === 'regatta') { const g = x.createRadialGradient(0, 0, 60, 0, 0, 480); g.addColorStop(0, tone === 'light' ? '#ffffff' : '#20364a'); g.addColorStop(0.75, tone === 'light' ? '#f6f8faee' : '#12222f'); g.addColorStop(1, tone === 'light' ? '#ffffff00' : '#12222f00'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 480, 0, TAU); x.fill(); ring(400, 3, C.a); ring(384, 1.5, C.a); for (let i = 0; i < 72; i++) { x.rotate(TAU / 72); x.fillStyle = C.dim; x.fillRect(i % 6 === 5 ? 340 : 360, -1, i % 6 === 5 ? 36 : 16, 2) } }
  if (look === 'roughneck') { x.fillStyle = tone === 'light' ? '#a99d74' : '#23241a'; x.fillRect(-400, -400, 800, 800); x.strokeStyle = C.black; x.lineWidth = 5; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(i * 160, -400); x.lineTo(i * 160, 400); x.moveTo(-400, i * 160); x.lineTo(400, i * 160); x.stroke() } x.save(); x.beginPath(); x.rect(-400, -400, 800, 800); x.rect(-350, -350, 700, 700); x.clip('evenodd'); x.fillStyle = C.black; x.fillRect(-400, -400, 800, 800); x.fillStyle = C.amber; x.rotate(Math.PI / 4); for (let i = -12; i < 12; i++) x.fillRect(i * 80, -700, 40, 1400); x.restore(); x.fillStyle = C.amber; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.arc(a * 300, b * 300, 14, 0, TAU); x.fill() } }
  if (look === 'confluence') for (const [k, s, amp, w] of [[430, C.b, 0.05, 5], [400, C.a, -0.05, 4]]) { x.strokeStyle = s; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 240; i++) { const t = i / 240 * TAU, r = k * (1 + amp * Math.sin(6 * t)); x.lineTo(r * Math.cos(t), r * Math.sin(t)) } x.stroke() }
  return c
}

const MARKS = {
  regatta: '<path d="M4 30Q20 24 36 30M8 26Q19 4 27 3Q24 15 27 25"/>', roughneck: '<path d="M4 8H36L30 32H10ZM12 14L20 21L28 14M14 21L20 26L26 21"/>',
  confluence: '<path d="M8 6C8 20 32 20 32 34"/><path d="M32 6C32 20 8 20 8 34" style="stroke:var(--b)"/>', tuesday: Array.from({ length: 8 }, (_, i) => `<circle cx="${20 + 14 * Math.sin(i / 8 * TAU)}" cy="${20 - 14 * Math.cos(i / 8 * TAU)}" r="2.6" fill="var(--a)" stroke="none"/>`).join('') + '<circle cx="20" cy="20" r="6"/>',
}
const ICON = { Engines: 'M4 8h9l7 4-7 4H4zM4 12H1M8 8V5h4v3', Gear: 'M12 3v9M7 12h10M9 12v3M15 12v3M7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0', Lights: 'M9 6a6 6 0 0 0 0 12zM13 8l7-2M13 12h8M13 16l7 2', Shields: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', Doors: 'M6 21V4l9-1v18M15 5h3v16M3 21h18M12 12v1', Wheel: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 3v6M12 15v6M3 12h6M15 12h6', Flashlight: 'M4 9h10l4-3v12l-4-3H4zM8 12h2', Helmet: 'M5 19v-7a7 7 0 0 1 14 0v7h-5v-4H5M19 12h-8v3', Wave: 'M7 12V7a1.5 1.5 0 0 1 3 0v4-6a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v7a6 6 0 0 1-11 3l-2-4', Salute: 'M4 9l16-4M9 8v5a4 4 0 0 0 8 0V6M8 21c0-4 10-4 10 0', Point: 'M3 12h13M12 7l5 5-5 5M20 6v12' }
let on = {}
function keys(person) {
  const names = person ? ['Flashlight', 'Helmet', 'Wave', 'Salute', 'Point', 'Wheel'] : ['Engines', 'Gear', 'Lights', 'Shields', 'Doors', 'Wheel']
  $('keys').innerHTML = names.map((n) => `<button data-k="${n}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>${n}</button>`).join('')
}
$('keys').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; on[k] = !(b.getAttribute('aria-pressed') === 'true') })

/* ---------- the sky ---------- */
const sky = $('sky'), sx = sky.getContext('2d'), rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v) }
const DUST = Array.from({ length: 190 }, (_, i) => ({ a: rnd(i, 1) * TAU, r: rnd(i, 2), s: rnd(i, 3), x: rnd(i, 4), y: rnd(i, 5) }))
function drawSky(s, dt, vp) {
  const w = sky.clientWidth, h = sky.clientHeight, k = Math.min(1.5, devicePixelRatio || 1); if (sky.width !== Math.round(w * k) || sky.height !== Math.round(h * k)) { sky.width = w * k; sky.height = h * k }
  sx.setTransform(k, 0, 0, k, 0, 0); sx.clearRect(0, 0, w, h); const big = Math.hypot(w, h) * 0.62, px = vp.x * w, py = vp.y * h, light = tone === 'light'
  if (look === 'confluence') { sx.lineWidth = 1.2; for (let j = 0; j < 12; j++) { sx.strokeStyle = j % 2 ? C.a : C.b; sx.globalAlpha = light ? 0.22 : 0.16; sx.beginPath(); for (let x = -20; x <= w + 20; x += 24) sx.lineTo(x, h * (0.5 + 0.42 * Math.sin(x / w * 5.2 + j * 0.24 + (j % 2 ? Math.PI : 0) + (calm ? 0 : T * 0.05)) * (0.4 + j / 14))); sx.stroke() } sx.globalAlpha = 1 }
  MORE[look]?.sky(sx, w, h, C, s, T, calm)
  const K = MORE[look]?.clear, clear = K && ((x, y) => { const c = w / h > 1.2 ? K : [-1, 0, 1, 2], fade = (v, a, b) => clamp((v - a) / (b - a), 0.1, 1); return y < 0 || y > 1 ? 1 : Math.min(fade(x, c[0], c[1]), fade(x, c[3], c[2]), fade(y, 0.09, 0.2), w / h > 1.2 ? K[4] ? fade(y, K[4] + 0.09, K[4]) : 1 : fade(y, 0.62, 0.5)) }) // streaks thin out where there are words
  const flow = calm ? s.warp * 0.12 : s.warp * 1.5 + s.speed * 0.5, many = look === 'regatta' ? 90 : look === 'roughneck' ? 110 : MORE[look]?.streaks ?? 190
  if (s.m !== 'standby' && s.m !== 'foot' && s.m !== 'board' && !s.rise) for (let i = 0; i < many; i++) {
    const d = DUST[i]; d.r += dt * flow * (0.25 + d.r) * (0.5 + d.s); if (d.r > 1) { d.r = 0.03 + 0.1 * rnd(i, T); d.a = rnd(i, T + 3) * TAU }
    const long = 1 + s.warp * (look === 'regatta' ? 0.9 : 0.55) + s.speed * 0.05, r0 = d.r * d.r * big + 14, r1 = r0 * long + 1; sx.globalAlpha = clamp(d.r * 2.4) * (light ? 0.35 + s.warp * 0.4 : 0.4 + s.warp * 0.5); sx.strokeStyle = sx.fillStyle = C.streak[i % 3]; sx.lineWidth = (look === 'regatta' ? 0.7 : look === 'roughneck' ? 2.6 : MORE[look]?.width ?? 1.4) * (0.5 + d.r * 1.7) ; sx.lineCap = look === 'roughneck' ? 'butt' : 'round'
    if (s.warp < 0.05) { if (light && look === 'regatta') continue; sx.beginPath(); sx.arc(px + Math.cos(d.a) * r0, py + Math.sin(d.a) * r0, 0.7 + d.s * 1.1, 0, TAU); sx.fill(); continue }
    sx.beginPath(); const curl = look === 'confluence' ? 0.55 * (i % 2 ? 1 : -1) : 0
    if (clear) sx.globalAlpha *= Math.min(...(K[4] ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.5, 1]).map((k) => r0 + (r1 - r0) * k).map((r) => clear((px + Math.cos(d.a) * r) / w, (py + Math.sin(d.a) * r) / h)))
    for (let j = 0; j <= (curl ? 8 : 1); j++) { const r = mix(r0, r1, j / (curl ? 8 : 1)), a = d.a + curl * Math.log(r / 60 + 1); sx.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r) } sx.stroke()
  }
  if (s.rise) for (let i = 0; i < 70; i++) { const d = DUST[i]; if (!calm) d.y = (d.y + dt * s.rise * (0.4 + d.s) + 1) % 1; sx.globalAlpha = clamp(Math.abs(s.rise)) * 0.55; sx.strokeStyle = C.streak[i % 3]; sx.lineWidth = look === 'roughneck' ? 3 : 1.2; sx.beginPath(); sx.moveTo(d.x * w, d.y * h); sx.lineTo(d.x * w, d.y * h - s.rise * (12 + d.s * 46)); sx.stroke() }
  if (s.alarm) { const beat = calm ? 0.6 : 0.5 + 0.5 * Math.sin(T * 7); sx.globalAlpha = 0.35 + 0.65 * beat; sx.strokeStyle = C.bad; const b = look === 'roughneck' ? 22 : 8; sx.lineWidth = b; if (look === 'roughneck') sx.setLineDash([40, 40]); sx.strokeRect(b / 2, b / 2, w - b, h - b); sx.setLineDash([]) }
  sx.globalAlpha = 1
}

/* Planets: the one we leave sinks away, the one we reach swells into view. */
function planets(s) {
  const w = live.clientWidth, h = live.clientHeight, ratio = w / h, wide = ratio > 1.2, sea = look === 'regatta' && wide
  const put = (el, k, x, y, size) => { el.style.opacity = clamp(k * 5); el.style.transform = `translate(${x * w - size * h / 2}px,${(y - size / 2) * h}px) scale(${size})`; el.style.clipPath = sea ? `inset(0 0 ${clamp((y + size / 2 - 0.57) / size) * 100}% 0)` : '' }
  const W = MORE[look]?.world
  if (W && wide) {
    const f = ['takeoff', 'flight', 'align'].includes(s.m) ? s.from : 0, up = s.m === 'takeoff', [y, size] = s.m === 'land' ? W.land : W.to
    if (W.above) put($('from'), f, W.x, mix(W.above + 0.25, W.above, f) - s.rise * 0.04, 0.62); else put($('from'), f, W.x, up ? 1.74 - s.rise * 0.12 : mix(1.25, 1.62, f), up ? 1.9 : mix(0.4, 1.7, f))
    put($('to'), s.to > 0.01 ? s.to : 0, mix(0.5, W.x, s.to), mix(0.42, y, s.to), Math.max(0.02, size * s.to)); return
  }
  // Where each look has room for a world: behind the horizon, below the title, or above it.
  const X = sea ? (ratio > 2.6 ? 0.58 : 0.63) : 0.5, room = sea ? [0.55, 0.8] : look === 'confluence' ? [0.36, 0.7] : look === 'tuesday' ? [0.76, 1.02] : [0.62, 0.96], low = s.m === 'land' ? 1 : 0
  if (!wide) { // small windows: one world, between the title and the readings
    const [y, size] = w <= 560 ? [0.37, 0.34] : [0.44, 0.48], f = ['takeoff', 'flight', 'align'].includes(s.m) ? s.from : 0
    put($('from'), f, 0.5, y, size * mix(0.3, 1, f)); put($('to'), s.to > 0.01 ? s.to : 0, 0.5, y, Math.max(0.02, size * s.to)); return
  }
  if (['takeoff', 'flight', 'align'].includes(s.m)) { const k = s.from, up = s.m === 'takeoff'; if (sea) put($('from'), k, X, mix(0.95, 0.72, k) + (up ? 0.14 : 0.1) - s.rise * 0.06, 0.86); else put($('from'), k, X, up ? 1.74 - s.rise * 0.12 : mix(1.25, 1.62, k), up ? 1.9 : mix(0.4, 1.7, k)) } else $('from').style.opacity = 0
  if (s.to > 0.01) { const k = s.to; put($('to'), k, X, mix(0.45, mix(room[0], sea ? 0.66 : look === 'confluence' ? 0.4 : 0.98, low), k), mix(0.02, mix(room[1], sea ? 0.95 : look === 'confluence' ? 0.8 : 1.25, low), k)) } else $('to').style.opacity = 0
}

/* ---------- running it ---------- */
let stage, T = 0, q = 0, now = 1, whole = true, playing = true, last = 0, cam = null, bits = null, wasPerson = null
const still = matchMedia('(prefers-reduced-motion: reduce)'); let calm = still.matches; still.addEventListener('change', () => { calm = still.matches; if (calm) { playing = false; label() } })
if (calm) playing = false

function dress(person) {
  const L = LOOKS[look], c = L[tone], ship = person ? ['person', undefined] : [L.ship[1], L.ship[2]]
  try { stage?.dress({ shape: ship[0], size: ship[1], paint: person ? PERSON.paint : c.paint, trim: c.trim, day: person ? c.day * 0.5 : c.day, cool: c.cool, warm: c.warm, glass: c.a, good: c.b, worn: c.warn, bad: c.bad, plume: c.plume, kind: L.shield, pad: pad(), padSize: { tuesday: 0.8, regatta: 0.56, roughneck: 0.8, confluence: 0.64 }[look] ?? MORE[look].look.padSize }) } catch (e) { console.error(e) }
}
function wear() {
  const L = LOOKS[look]; C = L[tone]
  live.dataset.look = look; live.dataset.tone = tone
  for (const [k, v] of Object.entries(C)) if (typeof v === 'string') document.body.style.setProperty('--' + k, v)
  document.body.style.setProperty('--text', getComputedStyle(live).getPropertyValue('--text'))
  document.body.style.setProperty('--arrow', `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 20" preserveAspectRatio="none"><path d="M0 0H12L21 10L12 20H0L9 10Z"/></svg>')}")`)
  document.documentElement.style.colorScheme = tone
  for (const [id, n] of [['from', 'ArcCorp'], ['to', 'Crusader']]) { const f = `${n}${tone === 'light' ? '-day' : ''}.webp`; if ($(id).getAttribute('src') !== f) $(id).src = f }
  $('mark').innerHTML = MARKS[look] ?? MORE[look].mark; $('main').innerHTML = $('state').innerHTML = ''
  bits = { main: [0, 1, 2, 3].map(gauge), state: [4, 5, 6, 7].map(gauge), line: route(), clock: face(), door: door() }
  bits.main.forEach((g) => $('main').append(g.el)); bits.state.forEach((g) => $('state').append(g.el))
  wasPerson = null; label()
}
function label() {
  $('looks').innerHTML = Object.entries(LOOKS).map(([k, l]) => `<button data-look="${k}" aria-pressed="${k === look}">${l.name}<small>${l.maker}</small></button>`).join('')
  $('moments').innerHTML = `<button data-m="-1" aria-pressed="${whole}">Whole trip</button>` + MOMENTS.map(([, n], i) => `<button data-m="${i}" aria-pressed="${!whole && i === now}"${whole && i === now ? ' style="border-color:var(--a);border-width:2px"' : ''}>${n}</button>`).join('')
  $('tone').textContent = tone === 'light' ? 'Switch to dark' : 'Switch to light'; $('play').textContent = playing ? 'Pause' : 'Play'; $('shape').setAttribute('aria-pressed', live.classList.contains('strip'))
}
function frame(dt) {
  const s = at(MOMENTS[now][0], q, LOOKS[look]), standby = s.m === 'standby'; live.dataset.m = s.m
  if (s.person !== wasPerson) { wasPerson = s.person; on = {}; keys(s.person); dress(s.person); cam = null }
  if (on.Gear != null && !s.person) { s.gear = gearNow = mix(gearNow ?? s.gear, on.Gear ? 1 : 0, 1 - Math.exp(-dt * 2.2)) } else gearNow = null
  if (on.Shields) s.shield = Math.max(s.shield, 0.8)
  if (on.Engines === false) s.thrust = 0
  const X = look === 'regatta' && live.clientWidth / live.clientHeight > 1.2 ? (live.clientWidth / live.clientHeight > 2.6 ? 0.08 : 0.1) : 0, want = { az: s.az, el: s.el, far: s.far * (s.person && (look === 'tuesday' || look === 'confluence') ? 1.32 : look === 'regatta' ? (s.person ? 1.12 : s.m === 'fight' ? 1.15 : 1.12) : 1), x: X, y: s.person ? { tuesday: 0.09, confluence: -0.09, regatta: -0.05 }[look] ?? 0.02 : look === 'tuesday' ? 0.05 : look === 'confluence' ? -0.08 : look === 'roughneck' ? 0.0 : s.pad ? -0.13 : -0.07 }
  const E = MORE[look]?.eye && { ...MORE[look].eye, ...(live.clientWidth / live.clientHeight > 2.6 ? MORE[look].strip : null) }; if (E) { want.x = E.x ?? 0; const R = live.clientWidth / live.clientHeight; want.far = s.far * (s.person ? E.footFar : E.far * (R > 1.2 && look !== 'pathfinder' ? Math.max(1, 2.12 / R) : 1)); want.y = s.person ? E.foot : s.pad ? E.pad : E.y }
  if (live.clientWidth / live.clientHeight <= 1.2) want.x = 0
  if (live.clientWidth / live.clientHeight <= 1.2) want.y = live.clientWidth <= 560 ? -0.13 : -0.06
  if (!cam) cam = want; else for (const k in want) cam[k] = mix(cam[k], want[k], 1 - Math.exp(-dt * 3.2))
  if (calm) { s.shake = 0; s.roll *= 0.3; s.yaw *= 0.3 }
  let vp = { x: 0.5, y: 0.45 }; const skyDt = Math.min(dt, 0.1)
  if (stage) vp = stage.draw({ ...s, ...cam, t: T })
  if (!isFinite(vp.x) || Math.abs(vp.x) > 3) vp = { x: 0.5, y: 0.45 }
  drawSky(s, skyDt, vp); planets(s); bits.door(s.door)
  const put = (id, v) => { if ($(id).textContent !== v) $(id).textContent = v }
  put('say', s.say); put('sub', s.sub); put('who', standby ? 'SC Companion' : s.person ? 'On foot' : LOOKS[look].ship[0]); put('where', s.where); put('verse', verse())
  const hush = s.m === 'board' && q < 1.9
  $('say').style.color = s.alarm ? 'var(--bad)' : ''; document.querySelector('.say').classList.toggle('gone', hush || standby && !['regatta', 'pathfinder'].includes(look))
  $('main').classList.toggle('gone', standby || hush); $('state').classList.toggle('gone', standby || hush); $('keys').classList.toggle('gone', standby)
  live.classList.toggle('going', !!s.line); live.classList.toggle('alarm', !!s.alarm); s.main.forEach((g, i) => bits.main[i].set(g, T, dt)); s.state.forEach((g, i) => bits.state[i].set(g, T, dt)); bits.line(s.line); bits.clock(standby)
  const is = { Engines: on.Engines ?? s.thrust > 0.05, Gear: on.Gear ?? s.gear > 0.5, Lights: on.Lights ?? true, Shields: on.Shields ?? s.m !== 'board', Doors: on.Doors ?? (s.m === 'board' && q < 5) }
  for (const b of $('keys').children) { const v = String(!!(is[b.dataset.k] ?? on[b.dataset.k])); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v) }
}
let gearNow = null, held = false
function tick(ms) {
  requestAnimationFrame(tick); if (held || document.hidden || ms - last < 1000 / 31) return
  const dt = Math.min(0.1, (ms - last) / 1000); last = ms; if (!playing) { if (MOMENTS[now][0] === 'standby') frame(0.001); return }
  T += dt; q += dt; if (q >= MOMENTS[now][2]) { q = 0; if (whole) { now = (now + 1) % MOMENTS.length; on = {}; label() } }
  frame(dt)
}
document.querySelector('.desk').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return
  if (b.dataset.look) { if (look !== b.dataset.look) { look = b.dataset.look; tone = LOOKS[look].tone } wear() }
  else if (b.dataset.m) { const i = +b.dataset.m; whole = i < 0; now = whole ? 0 : i; q = calm ? MOMENTS[now][2] * 0.6 : 0; on = {}; playing = !calm; label() }
  else if (b.id === 'tone') { tone = tone === 'light' ? 'dark' : 'light'; wear() }
  else if (b.id === 'play') { playing = !playing; label() }
  else if (b.id === 'shape') { live.classList.toggle('strip'); label() }
  else if (b.id === 'full') live.requestFullscreen?.().catch(() => {})
  frame(0.001)
})
addEventListener('resize', () => frame(0.001))
wear()
try { stage = new Stage($('ship')) } catch (e) { $('sub').textContent = 'This browser can’t draw the 3D ship.' }
if (calm) { q = 6 }
frame(0.001); requestAnimationFrame(tick)
window.design = { hold(l, t, m, at_, strip) { held = true; look = l; tone = t; now = MOMENTS.findIndex((x) => x[0] === m); whole = false; live.classList.toggle('strip', !!strip); T = 20; on = {}; wear(); cam = null; for (let k = Math.max(0, at_ - 0.6); k < at_; k += 0.1) { q = k; T += 0.1; frame(0.1) } q = at_; for (let i = 0; i < 25; i++) frame(0.1); frame(3) }, looks: LOOKS }
}
