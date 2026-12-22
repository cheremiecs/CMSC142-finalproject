import { NODES, EDGES, PLACES, byId, buildGraph, CLOSED_EDGE, WALK_SPEED } from '../src/data.js';
import { CAMPUS } from '../src/campus.js';
import { nearestTargets, reachable } from '../src/algo.js';

const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const A = -3.0243655, B = 0.0057889, TX = 430.18654, TY = 371.37126;      // metres -> UPsee image pixels (map turned 180 degrees from our 3D frame)
const px = (x, z) => [A * x - B * z + TX, B * x + A * z + TY];
const graph = buildGraph();
const state = { start: 'G1', accessible: false, closed: false, view: 'map' };
const isTarget = (n) => n.type === 'restroom' && (!state.accessible || n.ground || n.elevator);
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

// ---------- static map ----------
const svg = $('map');
const COLORS = { ground: '#E0D8CE', lawn: '#D3DAB0', field: '#EDCDB0', plaza: '#F2EEE6', road: '#B0B0B0' };
const ROOF = { orange: ['#E67E56', '#D96A3F'], red: ['#E06868', '#C85555'], teal: ['#6BB39C', '#55967F'], hall: ['#DEDEDE', '#C4C4C4'], white: ['#F7F3E6', '#D8D2BE'] };
const path = (p) => [p.o, ...(p.h || [])].map((r) => 'M' + r.map(([x, z]) => px(x, z).map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z').join('');
const world = el('g', {}, svg);
const base = el('g', {}, world), dyn = el('g', {}, world), pills = el('g', {}, world);
const gnd = CAMPUS.layers.ground.polys;
let bb = [1e9, 1e9, -1e9, -1e9];
gnd.forEach((p) => p.o.forEach(([x, z]) => { const [u, v] = px(x, z); bb = [Math.min(bb[0], u), Math.min(bb[1], v), Math.max(bb[2], u), Math.max(bb[3], v)]; }));
for (const name of ['ground', 'lawn', 'field', 'plaza', 'road']) {
  const g = el('g', { fill: COLORS[name], 'fill-rule': 'evenodd' }, base);
  CAMPUS.layers[name].polys.forEach((p) => el('path', { d: path(p) }, g));
}
el('polygon', { points: '42,441 980,431 980,460 45,473', fill: '#B0B0B0' }, base);   // Gorordo Ave, drawn as one band so the crossings do not cut it
const isFlat = (b) => b.cls === 'pad' || !/(^|,)(\d+[a-z]?|G\d|A12)(,|$)/.test(b.ids || '');
const bldgG = el('g', {}, base);
for (const b of CAMPUS.buildings) {
  if (b.ids === 'A1') { oblation(b); continue; }
  if (isFlat(b)) { el('path', { d: path(b.p), fill: b.cls === 'pad' ? b.color : (ROOF[b.cls] || ROOF.hall)[0], 'fill-rule': 'evenodd', opacity: 0.9 }, bldgG); continue; }
  const [f, s] = ROOF[b.cls] || ROOF.hall;
  el('path', { d: path(b.p), fill: f, stroke: s, 'stroke-width': 1.2, 'stroke-linejoin': 'round', 'fill-rule': 'evenodd' }, bldgG);
}
function oblation(b) {   // flat copy of UPsee's Oblation Square drawing, fitted to the traced footprint
  const q = b.p.o.map(([x, z]) => px(x, z)), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
  const X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
  const T = ([u, v]) => [X0 + (u - 70) / 568 * (X1 - X0), Y0 + (v - 65) / 262 * (Y1 - Y0)].map((n) => n.toFixed(1)).join(',');
  const g = el('g', {}, bldgG), poly = (pts, fill, stroke) => el('polygon', { points: pts.map(T).join(' '), fill, stroke: stroke || 'none', 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, g);
  poly([[70, 70], [638, 62], [548, 318], [185, 328]], '#F9A98B'); poly([[230, 98], [488, 92], [440, 222], [280, 225]], '#FDA89E');
  const Po = [[142, 138], [212, 308], [508, 303], [571, 132]], Pi = [[208, 138], [256, 252], [466, 248], [520, 132]];
  const mix = (t) => Po.map((p, i) => [p[0] + (Pi[i][0] - p[0]) * t, p[1] + (Pi[i][1] - p[1]) * t]);
  for (let k = 0; k < 3; k++) poly([...mix(k / 3 + 0.015), ...mix((k + 1) / 3 - 0.015).reverse()], '#EAEAEA', '#8E8E8E');
  poly([[252, 70], [331, 72], [331, 96], [252, 98]], '#fff', '#777'); poly([[386, 68], [460, 66], [460, 92], [386, 94]], '#fff', '#777');
  [[[203, 52], [252, 52], [252, 98], [203, 98]], [[460, 48], [510, 48], [510, 92], [460, 92]], [[331, 66], [386, 66], [386, 117], [331, 117]]].forEach((s) => poly(s, '#E6E6E6', '#BDBDBD'));
}
// marker pills like UPsee's (number only; the name shows when you zoom in)
const shortName = (s) => s.replace(' Building', '').replace(' Bldg.', '').replace('Technology Innovation Center', 'TIC').replace('Arts and Science Extension (ASX)', 'ASX');
const nodeOfPlace = (id) => (byId[id] ? id : byId['b' + id] ? 'b' + id : null);
for (const pl of PLACES) {
  const [u, v] = px(pl.p[0], pl.p[1]), w = 14 + pl.id.length * 7.2;
  const g = el('g', { class: 'pillg', transform: `translate(${u.toFixed(1)} ${v.toFixed(1)})`, 'data-id': pl.id }, pills);
  el('rect', { x: -w / 2, y: -10, width: w, height: 20, rx: 10, fill: '#fff', stroke: '#7F1532', 'stroke-width': 1.8 }, g);
  const t = el('text', { 'text-anchor': 'middle', y: 4, 'font-size': 11, 'font-weight': 700, fill: '#7F1532' }, g); t.textContent = pl.id;
  const n = el('text', { class: 'nm', 'text-anchor': 'middle', y: 24, 'font-size': 9, 'font-weight': 600, fill: '#3B3426', stroke: '#fff', 'stroke-width': 2.5, 'paint-order': 'stroke' }, g); n.textContent = shortName(pl.n);
  const nid = nodeOfPlace(pl.id);
  g.addEventListener('click', () => { if (nid && !dragged) { state.start = nid; $('start').value = nid; compute(); } });
  if (!nid) g.style.cursor = 'default';
}
const roadLbl = el('text', { x: 520, y: 456, 'font-size': 11, 'letter-spacing': 6, fill: '#fff', 'text-anchor': 'middle', 'font-weight': 600 }, base); roadLbl.textContent = 'GORORDO AVE';

// ---------- pan + zoom ----------
let vb = { x: bb[0] - 30, y: bb[1] - 80, w: bb[2] - bb[0] + 60, h: bb[3] - bb[1] + 110 }, HOME;
let dragged = false;
function fit() {
  const r = svg.getBoundingClientRect(), k = Math.max(vb.w / r.width, vb.h / r.height);
  const w = r.width * k, h = r.height * k; vb = { x: vb.x + vb.w / 2 - w / 2, y: vb.y + vb.h / 2 - h / 2, w, h };
}
function apply() { svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); svg.classList.toggle('z', HOME && vb.w < HOME.w / 1.7); }
function zoomAt(f, cx, cy) { const r = svg.getBoundingClientRect(), ux = vb.x + (cx - r.left) / r.width * vb.w, uy = vb.y + (cy - r.top) / r.height * vb.h; const nw = Math.min(HOME.w * 1.2, Math.max(HOME.w / 8, vb.w * f)), k = nw / vb.w; vb = { x: ux - (ux - vb.x) * k, y: uy - (uy - vb.y) * k, w: nw, h: vb.h * k }; apply(); }
const ptrs = new Map(); let last = null;
svg.addEventListener('pointerdown', (e) => { svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); dragged = false; last = null; });
svg.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId)) return;
  const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  const r = svg.getBoundingClientRect();
  if (ptrs.size === 1) { const dx = e.clientX - prev[0], dy = e.clientY - prev[1]; if (Math.abs(dx) + Math.abs(dy) > 1) dragged = true; vb.x -= dx / r.width * vb.w; vb.y -= dy / r.height * vb.h; apply(); }
  else if (ptrs.size === 2) { const [p, q] = [...ptrs.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (last) zoomAt(last / d, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); last = d; dragged = true; }
});
const up = (e) => { ptrs.delete(e.pointerId); last = null; setTimeout(() => (dragged = false), 0); };
svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
svg.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
$('btn-zin').onclick = () => { const r = svg.getBoundingClientRect(); zoomAt(1 / 1.4, r.left + r.width / 2, r.top + r.height / 2); };
$('btn-zout').onclick = () => { const r = svg.getBoundingClientRect(); zoomAt(1.4, r.left + r.width / 2, r.top + r.height / 2); };
$('btn-reset').onclick = () => { vb = { ...HOME }; apply(); };
new ResizeObserver(() => { if (!HOME) { fit(); HOME = { ...vb }; } else { const c = { x: vb.x + vb.w / 2, y: vb.y + vb.h / 2 }; fit(); vb.x = c.x - vb.w / 2; vb.y = c.y - vb.h / 2; } apply(); }).observe(svg);

// ---------- route, graph, panel ----------
let result = [];
const usable = () => (e) => !(state.closed && e.id === CLOSED_EDGE);
const P = (id) => px(byId[id].x, byId[id].z);
const pt = (id) => P(id).map((v) => v.toFixed(1)).join(',');
function compute() { result = nearestTargets(graph, state.start, isTarget, usable(), 3); render(); }
function tag(g, id, text, bg, dy) { const [u, v] = P(id), w = 12 + text.length * 6.6; const t = el('g', { transform: `translate(${u} ${v + dy})` }, g); el('rect', { x: -w / 2, y: -10, width: w, height: 20, rx: 10, fill: bg }, t); const x = el('text', { 'text-anchor': 'middle', y: 4, 'font-size': 11, 'font-weight': 700, fill: '#fff' }, t); x.textContent = text; }
function render() {
  const g = state.view === 'graph', best = result[0];
  dyn.replaceChildren(); bldgG.setAttribute('opacity', g ? 0.3 : 1); pills.setAttribute('opacity', g ? 0.35 : 1);
  if (g) {
    EDGES.forEach((e) => { const closed = state.closed && e.id === CLOSED_EDGE; el('polyline', { points: pt(e.a) + ' ' + pt(e.b), stroke: closed ? '#C62828' : '#5B6B7A', 'stroke-width': closed ? 3 : 1.6, 'stroke-dasharray': closed ? '5 4' : '', fill: 'none' }, dyn); });
    EDGES.filter((e) => e.w >= 25 && !e.inside).forEach((e) => { const [a, b] = [P(e.a), P(e.b)], t = el('text', { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - 2, 'text-anchor': 'middle', 'font-size': 8, fill: '#444', stroke: '#fff', 'stroke-width': 2.5, 'paint-order': 'stroke' }, dyn); t.textContent = Math.round(e.w); });
    NODES.forEach((n) => { const [u, v] = P(n.id); el('circle', { cx: u, cy: v, r: n.type === 'restroom' ? 5 : n.type === 'junction' ? 2.5 : 3.5, fill: n.type === 'restroom' ? '#0F766E' : n.type === 'gate' ? '#5B2C7A' : n.type === 'building' ? '#7F1532' : '#7A8696' }, dyn); });
  } else if (state.closed) {
    const e = EDGES.find((x) => x.id === CLOSED_EDGE); el('polyline', { points: pt(e.a) + ' ' + pt(e.b), stroke: '#C62828', 'stroke-width': 5, 'stroke-dasharray': '6 5', fill: 'none', 'stroke-linecap': 'round' }, dyn);
    tag(dyn, e.a, 'Closed', '#C62828', -14);
  }
  if (best) {
    const pts = best.path.map(pt).join(' ');
    el('polyline', { points: pts, stroke: '#fff', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, dyn);
    el('polyline', { points: pts, stroke: '#C2410C', 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, dyn);
  }
  for (const n of NODES.filter((x) => x.type === 'restroom')) {
    const [u, v] = P(n.id), isBest = best && best.id === n.id, off = !isTarget(n), c = el('g', { transform: `translate(${u} ${v - 14})`, opacity: off ? 0.55 : 1 }, dyn);
    el('circle', { r: isBest ? 11 : 8, fill: isBest ? '#C2410C' : off ? '#9A9484' : '#0F766E', stroke: '#fff', 'stroke-width': 2 }, c);
    const t = el('text', { 'text-anchor': 'middle', y: isBest ? 4 : 3, 'font-size': isBest ? 12 : 9, 'font-weight': 700, fill: '#fff' }, c); t.textContent = 'R';
    el('title', {}, c).textContent = n.label;
  }
  if (best) { tag(dyn, state.start, 'You', '#1B1B1B', -16); tag(dyn, best.id, 'Nearest', '#C2410C', -36); }
  $('btn-map').classList.toggle('on', !g); $('btn-graph').classList.toggle('on', g);
  $('stage').classList.toggle('graph', g);
  renderPanel();
}
function floorsText(f) { return f.length === 1 ? f[0] + ' floor' : f.length <= 2 ? f.join(' and ') + ' floors' : f[0] + ' to ' + f[f.length - 1] + ' floors (' + f.length + ' with restrooms)'; }
function renderPanel() {
  const best = result[0];
  if (!best) { $('result').innerHTML = '<div class="none">No restroom can be reached with these settings.</div>'; $('top3').innerHTML = ''; return; }
  const n = byId[best.id], mins = Math.max(1, Math.round(best.dist / WALK_SPEED));
  $('result').innerHTML = `<div class="kicker">Nearest restroom</div><div class="big">${esc(n.label)}</div><div class="meters"><b>${best.dist} m</b> <span>about ${mins} min walk</span></div>
    <div class="info">${esc(floorsText(n.floors))}. ${esc(n.gender)}.<br><span class="${n.status.startsWith('Checked') ? 'ok' : 'warn'}">${esc(n.status)}</span>${n.elevator ? ' · elevator' : ''}</div>
    <ol class="steps">${best.path.map((id) => `<li>${esc(byId[id].label)}</li>`).join('')}</ol>`;
  $('top3').innerHTML = result.map((r, i) => `<li class="${i === 0 ? 'first' : ''}"><span>${esc(byId[r.id].label)}</span><b>${r.dist} m</b></li>`).join('');
}
const opt = (n) => `<option value="${n.id}">${esc(n.label)}</option>`, byLabel = (a, b) => a.label.localeCompare(b.label);
$('start').innerHTML = ['gate:Gates', 'building:Buildings', 'place:Places'].map((s) => { const [t, l] = s.split(':'); return `<optgroup label="${l}">${NODES.filter((n) => n.type === t).sort(byLabel).map(opt).join('')}</optgroup>`; }).join('');
$('start').value = state.start;
$('start').onchange = (e) => { state.start = e.target.value; compute(); };
$('acc').onchange = (e) => { state.accessible = e.target.checked; compute(); };
$('closed').onchange = (e) => { state.closed = e.target.checked; compute(); };
$('btn-map').onclick = () => { state.view = 'map'; render(); };
$('btn-graph').onclick = () => { state.view = 'graph'; render(); };
const rr = NODES.filter((n) => n.type === 'restroom'), seen = reachable(graph, 'G1');
$('check').textContent = rr.every((n) => seen.has(n.id)) ? `Graph check (BFS): all ${rr.length} restroom buildings are connected to the walkways.` : 'Graph check (BFS): some restrooms are not connected!';
$('counts').textContent = `${NODES.length} vertices, ${EDGES.length} edges`;
window.__cr = { state, get result() { return result; } };
compute();
