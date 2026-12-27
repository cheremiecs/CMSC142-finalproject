// The finder page: reads the controls, runs the algorithms, draws the answer.
// The graph itself is in graph.js, and Dijkstra and BFS are in algorithms.js.

const $ = (id) => document.getElementById(id);
const graph = Graph.from(CAMPUS);
const nodeOf = (id) => graph.nodes.get(id);
// Restroom r11 belongs to the place labelled 11
const placeOfRestroom = (id) => MAP.places.find((place) => 'r' + place.id === id);
const restrooms = CAMPUS.nodes.filter((node) => node.type === 'restroom');

// Where the user can start: the places marked on the map that are connected to the graph.
// Walkway junctions are vertices too, but nobody says "I'm at a junction", so they are left out.
const startPlaces = MAP.places.filter((place) => place.node).map((place) => {
  const { id, type, label, x, y } = nodeOf(place.node);
  // x, y: the entrance, where the route begins. labelX, labelY: the number on the map.
  return { id, type, x, y, labelX: place.x, labelY: place.y, name: type === 'gate' ? label : place.fullName };
});

const WALK_SPEED = 78; // meters per minute
const DEMO_CLOSED = CAMPUS.edges.find((edge) => edge.a === 'm7' && edge.b === 'm8');

// What the user picked, and the answer for it
const state = { start: 'G1', stepFree: false, resident: false, closed: false, view: 'map' };
let results = [];

/* ---------- 1. Finding the restroom ---------- */

// Which restrooms count as an answer
function isTarget(node) {
  if (node.type !== 'restroom') return false;
  if (node.residentsOnly && !state.resident) return false;
  if (state.stepFree && !node.ground && !node.elevator) return false;
  return true;
}

// Which walkways Dijkstra may use
function canUse(edge) {
  if (state.closed && edge === DEMO_CLOSED) return false;
  if (state.stepFree && edge.accessible === false) return false; // stairs
  return true;
}

function update() {
  results = findNearest(graph, state.start, isTarget, canUse, 2);
  drawOverlay();
  showResults();
  if (!drag) movePerson(nodeOf(state.start));
}

/* ---------- 2. The left side ---------- */

function row(tag, name, value) {
  return `<${tag} class="row"><span>${name}</span><span>${value}</span></${tag}>`;
}

function showResults() {
  const [best, ...others] = results;
  showAnswerBar(best);
  if (!best) {
    $('result').innerHTML = '<div class="card"><h2>No restroom found</h2><p>Nothing can be reached with these settings. Try turning one off.</p></div>';
    return;
  }
  const node = nodeOf(best.id);
  const minutes = Math.max(1, Math.round(best.dist / WALK_SPEED));
  const checked = node.status.startsWith('Checked');

  // One line per walkway on the route, with its meters
  const steps = best.path.slice(1).map((id, i) => {
    const { edge } = graph.neighbors(best.path[i]).find((next) => next.to === id);
    return row('li', nodeOf(id).label, edge.meters + ' m');
  });

  $('result').innerHTML = `
    <div class="card">
      <h2>${node.label}</h2>
      <p class="distance"><b>${best.dist} m</b> about ${minutes} min walk</p>
      <p>Has restrooms.${node.residentsOnly ? ' Residents only.' : ''}</p>
      <p class="${checked ? '' : 'unchecked'}">${node.status}</p>
      <ol class="steps">${steps.join('')}</ol>
    </div>
    ${others.length ? '<h3>Next closest</h3>' : ''}
    <ul class="others">${others.map((r) => row('li', nodeOf(r.id).label, r.dist + ' m')).join('')}</ul>`;
}

// The short answer on top of the map (phones only)
function showAnswerBar(best) {
  const text = best ? placeOfRestroom(best.id).name + ' restroom' : 'No restroom found';
  $('answer').innerHTML = `<span>${text}</span><b>${best ? best.dist + ' m ↓' : ''}</b>`;
}

function fillStartList() {
  const groups = { gate: 'Gates', building: 'Buildings', place: 'Places' };
  for (const [type, title] of Object.entries(groups)) {
    const group = document.createElement('optgroup');
    group.label = title;
    startPlaces.filter((place) => place.type === type)
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach((place) => group.append(new Option(place.name, place.id)));
    $('start').append(group);
  }
  $('start').value = state.start;
}

function setStart(id) {
  state.start = id;
  $('start').value = id;
  update();
}

// BFS check: can every restroom be reached?
function showGraphCheck() {
  const reached = bfs(graph, 'G1');
  const count = restrooms.filter((node) => reached.has(node.id)).length;
  $('graph-check').textContent =
    `Graph: ${CAMPUS.nodes.length} vertices, ${CAMPUS.edges.length} edges. BFS check: ${count} of ${restrooms.length} restrooms can be reached.`;
}

/* ---------- 3. Drawing ---------- */

const svg = $('map');

// Make an SVG element. `text` is optional.
function draw(parent, tag, attributes, text) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const name in attributes) element.setAttribute(name, attributes[name]);
  if (text !== undefined) element.textContent = text;
  parent.append(element);
  return element;
}

// A rounded label centered on (x, y), or `lift` above it
function drawPill(parent, x, y, text, attributes, lift = 0) {
  const width = 14 + text.length * 7.4;
  const spot = draw(parent, 'g', { ...attributes, transform: `translate(${x} ${y})` });
  const pill = draw(spot, 'g', { class: 'grow' });
  draw(pill, 'rect', { x: -width / 2, y: -10 - lift, width, height: 20, rx: 10 });
  draw(pill, 'text', { y: -lift }, text);
  return pill;
}

const world = draw(svg, 'g', {}); // everything on the map; turning it turns the map
const shapesLayer = draw(world, 'g', { class: 'shapes' });
const placesLayer = draw(world, 'g', {});
const overlay = draw(world, 'g', { class: 'overlay' }); // redrawn on every update
const spotsLayer = draw(world, 'g', { class: 'spots' }); // only visible while dragging the person
const person = draw(world, 'g', { class: 'person', 'data-tip': 'Drag me' });

// The parts of the map that never change
function drawBaseMap() {
  for (const { d, fill, stroke = 'none' } of MAP.shapes) {
    draw(shapesLayer, 'path', { d, fill, stroke, 'fill-rule': 'evenodd', 'stroke-linejoin': 'round' });
  }
  draw(shapesLayer, 'text', { class: 'road-name', x: 760, y: 448 }, 'GORORDO AVE');

  for (const place of MAP.places) {
    if (place.hidden) continue; // can be stood on, but has no label
    const pill = drawPill(placesLayer, place.x, place.y, place.id, {
      class: place.node ? 'place can-start' : 'place',
      'data-node': place.node || '',
      'data-place': place.id,
      'data-tip': place.fullName
    });
    draw(pill, 'text', { class: 'name', y: 17 }, place.name);
  }
}

function drawLine(edge, className) {
  const a = nodeOf(edge.a), b = nodeOf(edge.b);
  draw(overlay, 'line', { class: className, x1: a.x, y1: a.y, x2: b.x, y2: b.y });
}

function drawOverlay() {
  overlay.replaceChildren();
  const best = results[0];
  const isGraph = state.view === 'graph';

  if (isGraph) CAMPUS.edges.forEach((edge) => drawLine(edge, 'edge'));
  if (state.closed) drawLine(DEMO_CLOSED, 'closed-edge');

  if (best) {
    const points = best.path.map((id) => `${nodeOf(id).x},${nodeOf(id).y}`).join(' ');
    draw(overlay, 'polyline', { class: 'route-edge', points });
    draw(overlay, 'polyline', { class: 'route', points });
  }

  if (isGraph) drawGraph(); else drawPins(best);

  if (best) drawPill(overlay, nodeOf(best.id).x, nodeOf(best.id).y, 'CR', { class: 'tag', 'data-tip': nodeOf(best.id).label }, 26);
}

// Map view: a small pin on each restroom
function drawPins(best) {
  for (const node of restrooms) {
    if (best && node.id === best.id) continue; // it gets the big "CR" tag instead
    if (hiddenPlaces.has(placeOfRestroom(node.id).id)) continue;
    const spot = draw(overlay, 'g', {
      class: isTarget(node) ? 'pin' : 'pin skipped',
      transform: `translate(${node.x} ${node.y})`,
      'data-tip': node.label
    });
    const pin = draw(spot, 'g', { class: 'grow' });
    draw(pin, 'circle', { cy: -18, r: 8 });
    draw(pin, 'text', { y: -18 }, 'CR');
  }
}

// Graph view: every vertex as a dot and every edge with its meters
function drawGraph() {
  for (const { a, b, meters } of CAMPUS.edges) {
    const from = nodeOf(a), to = nodeOf(b);
    // Short edges have no room for a number until you zoom in
    const isShort = Math.hypot(from.x - to.x, from.y - to.y) < 60;
    draw(overlay, 'text', {
      class: isShort ? 'meters short' : 'meters',
      x: (from.x + to.x) / 2,
      y: (from.y + to.y) / 2
    }, meters);
  }
  const radius = { restroom: 6, gate: 5, building: 4, place: 4, junction: 3 };
  for (const { id, type, label, x, y } of CAMPUS.nodes) {
    draw(overlay, 'circle', {
      class: `node ${type === 'place' ? 'place-node' : type}`,
      cx: x, cy: y, r: radius[type],
      'data-id': id,
      'data-tip': label
    });
  }
}

// Fingers cannot hover, so a tap in Graph view shows the name of the closest dot
function showDotName({ clientX, clientY }) {
  const box = svg.getBoundingClientRect();
  const { x, y } = screenToMap(clientX, clientY);
  const distance = (node) => Math.hypot(node.x - x, node.y - y);
  const closest = CAMPUS.nodes.reduce((a, b) => (distance(b) < distance(a) ? b : a));
  if (distance(closest) > 24 * scale) return hideTip();
  showTip(overlay.querySelector(`[data-id="${closest.id}"]`));
}

function setView(view) {
  state.view = view;
  $('stage').classList.toggle('graph', view === 'graph');
  $('view-map').setAttribute('aria-pressed', view === 'map');
  $('view-graph').setAttribute('aria-pressed', view === 'graph');
  drawOverlay();
}

/* ---------- 4. Moving around the map ---------- */

// The camera: the map point in the middle of the screen, and the zoom (1 = whole campus)
const HOME = { x: MAP.bounds.x + MAP.bounds.w / 2, y: MAP.bounds.y + MAP.bounds.h / 2 - 35, zoom: 1, rot: 0 }; // a bit low, so the buttons do not cover it
let camera = { ...HOME };
let scale = 1; // map units per screen pixel
const SMALL_SCREEN = matchMedia('(max-width: 820px), (max-height: 500px)'); // same rule as finder.css

function applyCamera() {
  hideTip(); // the label under it is about to move
  const { width, height } = svg.getBoundingClientRect();
  if (!width || !height) return;
  // On phones, leave room for the buttons above the map and the answer bar below it
  const fitHeight = SMALL_SCREEN.matches ? MAP.bounds.h / (height - 110) : (MAP.bounds.h + 150) / height;
  scale = Math.max((MAP.bounds.w + 40) / width, fitHeight) / camera.zoom;
  const w = width * scale, h = height * scale;
  svg.setAttribute('viewBox', `${camera.x - w / 2} ${camera.y - h / 2} ${w} ${h}`);
  world.setAttribute('transform', `rotate(${camera.rot} ${camera.x} ${camera.y})`);
  svg.style.setProperty('--rot', camera.rot); // labels turn back, so the text stays upright
  svg.classList.toggle('zoomed', scale < 1);
  sizeLabels();
  movePerson(personAt); // keeps the person the same size on screen
}

// On a phone the whole campus is tiny, so labels are drawn bigger. Bigger labels
// would cover each other, so the less important ones wait until you zoom in.
const LABEL_HEIGHT = 17; // screen pixels
const hiddenPlaces = new Set();
let grow = 1;

function sizeLabels() {
  const newGrow = SMALL_SCREEN.matches ? Math.max(1, LABEL_HEIGHT * scale / 20) : 1;
  if (newGrow === grow) return; // nothing to do while only moving around
  grow = newGrow;
  svg.style.setProperty('--grow', grow);

  hiddenPlaces.clear();
  if (grow > 1) {
    // Main buildings first (1, 2, 3), then their parts (3a, 3b), gates, and the rest
    const rank = ({ id }) => [/^\d+$/, /^\d/, /^G/, /./].findIndex((pattern) => pattern.test(id));
    const shown = [];
    for (const place of [...MAP.places].sort((a, b) => rank(a) - rank(b))) {
      const overlaps = shown.some((other) =>
        Math.abs(place.x - other.x) < 30 * grow && Math.abs(place.y - other.y) < 30 * grow);
      if (overlaps) hiddenPlaces.add(place.id); else shown.push(place);
    }
  }
  placesLayer.querySelectorAll('.place').forEach((label) => {
    label.style.display = hiddenPlaces.has(label.dataset.place) ? 'none' : '';
  });
  drawOverlay(); // the restroom pins hide with their labels
}

// A move on the screen (dx, dy pixels), as a move on the map before scaling: the map may be turned
function turned(dx, dy) {
  const a = -camera.rot * Math.PI / 180;
  return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
}

// The map point under a screen position
function screenToMap(clientX, clientY) {
  const box = svg.getBoundingClientRect();
  const v = turned((clientX - box.left - box.width / 2) * scale, (clientY - box.top - box.height / 2) * scale);
  return { x: camera.x + v.x, y: camera.y + v.y };
}

function rotateBy(degrees) {
  camera.rot += degrees;
  applyCamera();
}

// Zoom while keeping the map point under (clientX, clientY) in place
function zoomAt(factor, clientX, clientY) {
  const box = svg.getBoundingClientRect();
  const dx = clientX - (box.left + box.width / 2), dy = clientY - (box.top + box.height / 2);
  const zoom = Math.min(8, Math.max(1, camera.zoom * factor));
  const newScale = scale * camera.zoom / zoom;
  const v = turned(dx, dy);
  camera = { ...camera, x: camera.x + v.x * (scale - newScale), y: camera.y + v.y * (scale - newScale), zoom };
  applyCamera();
}

function zoomMiddle(factor) {
  const box = svg.getBoundingClientRect();
  zoomAt(factor, box.left + box.width / 2, box.top + box.height / 2);
}

// Drag with one finger or the mouse, pinch with two fingers
const pointers = new Map();
let moved = 0;       // how far this drag went, so a drag is not mistaken for a tap
let tapped = null;   // the place under the pointer when it went down
let usedTwo = false;
let turning = null;   // while turning the map with the mouse: { id, last angle }

svg.addEventListener('pointerdown', (event) => {
  if (drag) return; // ignore a second finger while dragging the person
  if (pointers.size === 0 && (event.button === 2 || event.shiftKey)) { // right button or Shift: turn the map
    const box = svg.getBoundingClientRect();
    turning = { id: event.pointerId, last: Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) };
    svg.setPointerCapture(event.pointerId);
    return;
  }
  if (pointers.size === 0 && event.target.closest('.person')) return startDrag(event);
  if (pointers.size === 0) {
    moved = 0;
    usedTwo = false;
    tapped = event.target.closest('.can-start');
  } else {
    usedTwo = true;
  }
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  svg.setPointerCapture(event.pointerId);
});

svg.addEventListener('pointermove', (event) => {
  if (drag) return moveDrag(event);
  if (turning && event.pointerId === turning.id) {
    const box = svg.getBoundingClientRect();
    const angle = Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2);
    let change = (angle - turning.last) * 180 / Math.PI;
    if (change > 180) change -= 360; else if (change < -180) change += 360;
    turning.last = angle;
    return rotateBy(change);
  }
  const old = pointers.get(event.pointerId);
  if (!old) return;
  const now = { x: event.clientX, y: event.clientY };
  if (pointers.size === 1) {
    moved += Math.hypot(now.x - old.x, now.y - old.y);
    const v = turned(now.x - old.x, now.y - old.y);
    camera.x -= v.x * scale;
    camera.y -= v.y * scale;
    applyCamera();
  } else if (pointers.size === 2) {
    const other = [...pointers].find(([id]) => id !== event.pointerId)[1];
    const before = Math.hypot(old.x - other.x, old.y - other.y);
    const after = Math.hypot(now.x - other.x, now.y - other.y);
    const twist = Math.atan2(now.y - other.y, now.x - other.x) - Math.atan2(old.y - other.y, old.x - other.x);
    let degrees = twist * 180 / Math.PI;
    if (degrees > 180) degrees -= 360; else if (degrees < -180) degrees += 360;
    if (before > 0) zoomAt(after / before, (now.x + other.x) / 2, (now.y + other.y) / 2);
    if (degrees) rotateBy(degrees);
  }
  pointers.set(event.pointerId, now);
});

svg.addEventListener('pointerup', (event) => {
  if (turning && event.pointerId === turning.id) { turning = null; return; }
  if (drag) return endDrag(event);
  pointers.delete(event.pointerId);
  if (!usedTwo && moved < 6) {
    if (tapped) setStart(tapped.dataset.node);
    else if (state.view === 'graph') showDotName(event);
  }
  tapped = null;
});
svg.addEventListener('pointercancel', (event) => {
  if (turning && event.pointerId === turning.id) { turning = null; return; }
  if (drag) return endDrag(event, true);
  pointers.delete(event.pointerId); tapped = null;
});
svg.addEventListener('contextmenu', (event) => event.preventDefault());
svg.addEventListener('wheel', (event) => {
  event.preventDefault();
  if (drag) return;
  zoomAt(event.deltaY > 0 ? 1 / 1.15 : 1.15, event.clientX, event.clientY);
}, { passive: false });
new ResizeObserver(applyCamera).observe(svg);

/* ---------- 5. Dragging the person ---------- */

// The person can only stand at a marked place (startPlaces), at its entrance.
// Each one is a vertex of the graph, because Dijkstra has to start from a vertex.
const SNAP_DISTANCE = 70; // screen pixels
const personAt = { x: 0, y: 0 }; // where the feet are, on the map
let drag = null; // while dragging: { pointerId, from, dx, dy }

function drawPerson() {
  draw(person, 'rect', { class: 'grab-area', x: -24, y: -48, width: 48, height: 54 });
  draw(person, 'path', { class: 'body', d: 'M-9 -14V-20Q-9 -26 0 -26Q9 -26 9 -20V-14H5V0H-5V-14Z' });
  draw(person, 'circle', { class: 'body', cy: -33, r: 7 });
  startPlaces.forEach(({ x, y }) => draw(spotsLayer, 'circle', { cx: x, cy: y, r: 5 }));
}

function movePerson({ x, y }) {
  personAt.x = x;
  personAt.y = y;
  person.setAttribute('transform', `translate(${x} ${y}) rotate(${-camera.rot}) scale(${scale})`);
}

function startDrag(event) {
  // Remember where on the person we grabbed, so they do not jump to the pointer
  const grabbed = screenToMap(event.clientX, event.clientY);
  drag = {
    pointerId: event.pointerId,
    from: state.start,
    dx: personAt.x - grabbed.x,
    dy: personAt.y - grabbed.y
  };
  svg.setPointerCapture(event.pointerId);
  svg.classList.add('placing');
  hideTip();
}

function moveDrag(event) {
  if (event.pointerId !== drag.pointerId) return;
  const at = screenToMap(event.clientX, event.clientY);
  movePerson({ x: at.x + drag.dx, y: at.y + drag.dy });

  // Find the closest place, by its entrance or its number on the map.
  // If none is near, fall back to where the drag began.
  const distance = (place) => Math.min(
    Math.hypot(place.x - personAt.x, place.y - personAt.y),
    Math.hypot(place.labelX - personAt.x, place.labelY - personAt.y)
  );
  const closest = startPlaces.reduce((a, b) => (distance(b) < distance(a) ? b : a));
  const isValid = distance(closest) <= SNAP_DISTANCE * scale;
  const spot = isValid ? closest.id : drag.from;
  if (spot !== state.start) setStart(spot); // the route updates while dragging

  person.classList.toggle('lost', !isValid);
  showTip(person, isValid ? closest.name : "Can't stand here");
}

// Let go: the person snaps to the chosen spot
function endDrag(event, cancelled = false) {
  if (event.pointerId !== drag.pointerId) return;
  const { from } = drag;
  drag = null;
  svg.classList.remove('placing');
  person.classList.remove('lost');
  hideTip();
  setStart(cancelled ? from : state.start);
}

/* ---------- 6. Names on hover ---------- */

function hideTip() { $('tip').hidden = true; }

// Show the name just above the label, but keep it inside the map
function showTip(label, text = label.dataset.tip) {
  const tip = $('tip');
  tip.textContent = text;
  tip.hidden = false;
  const box = (label.querySelector('rect, circle') || label).getBoundingClientRect();
  const stage = svg.getBoundingClientRect();
  const left = box.left + box.width / 2 - stage.left - tip.offsetWidth / 2;
  const above = box.top - stage.top - tip.offsetHeight - 6;
  const below = box.bottom - stage.top + 6;
  tip.style.left = Math.max(6, Math.min(left, stage.width - tip.offsetWidth - 6)) + 'px';
  tip.style.top = (above > 6 ? above : below) + 'px';
}

svg.addEventListener('pointerover', (event) => {
  if (drag) return; // dragging shows its own text
  const label = event.target.closest('[data-tip]');
  if (label && event.pointerType === 'mouse') showTip(label); else hideTip();
});
svg.addEventListener('pointerleave', (event) => { if (!drag && event.pointerType === 'mouse') hideTip(); });

/* ---------- 7. Start ---------- */

$('start').onchange = (event) => setStart(event.target.value);
$('resident').onchange = (event) => { state.resident = event.target.checked; update(); };
$('view-map').onclick = () => setView('map');
$('view-graph').onclick = () => setView('graph');
$('zoom-in').onclick = () => zoomMiddle(1.4);
$('zoom-out').onclick = () => zoomMiddle(1 / 1.4);
$('rot-left').onclick = () => rotateBy(-15);
$('rot-right').onclick = () => rotateBy(15);
$('reset').onclick = () => { camera = { ...HOME }; applyCamera(); };

fillStartList();
drawBaseMap();
drawPerson();
showGraphCheck();
applyCamera();
// The browser may remember the checkboxes after a reload, so read them once
state.resident = $('resident').checked;
update();

// Drag the edge between the left side and the map to resize it (desktop layout only)
(function () {
  const handle = document.createElement('div');
  handle.className = 'side-resizer';
  handle.title = 'Drag to resize';
  document.body.appendChild(handle);
  const MIN = 260, KEY = 'upc-croute-side-width';
  const clamp = (w) => Math.max(MIN, Math.min(w, window.innerWidth - 300));
  const setWidth = (w) => document.body.style.setProperty('--side-w', clamp(w) + 'px');
  try { const saved = parseInt(localStorage.getItem(KEY), 10); if (saved) setWidth(saved); } catch (e) {}
  handle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    document.body.classList.add('resizing');
  });
  handle.addEventListener('pointermove', (e) => {
    if (document.body.classList.contains('resizing')) setWidth(e.clientX);
  });
  const stop = () => {
    if (!document.body.classList.contains('resizing')) return;
    document.body.classList.remove('resizing');
    try { localStorage.setItem(KEY, parseInt(getComputedStyle(document.body).getPropertyValue('--side-w'), 10)); } catch (e) {}
  };
  handle.addEventListener('pointerup', stop);
  handle.addEventListener('pointercancel', stop);
  handle.addEventListener('dblclick', () => { document.body.style.removeProperty('--side-w'); try { localStorage.removeItem(KEY); } catch (e) {} });
})();
