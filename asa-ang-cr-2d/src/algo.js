// Graph with an adjacency list, plus the algorithms the app needs.
// Written by us (no graph library). Undirected, weighted edges with attributes.

export class Graph {
  constructor() {
    this.nodes = new Map(); // id -> node data
    this.adj = new Map();   // id -> [{ to, edge }]
  }
  addNode(node) {
    this.nodes.set(node.id, node);
    if (!this.adj.has(node.id)) this.adj.set(node.id, []);
  }
  addEdge(a, b, weight, attrs = {}) {
    const edge = { id: attrs.id || `${a}-${b}`, a, b, w: weight, ...attrs };
    this.adj.get(a).push({ to: b, edge });
    this.adj.get(b).push({ to: a, edge });
    return edge;
  }
  // `usable` is an optional filter on edges (accessible mode, closed walkways).
  neighbors(id, usable) {
    const list = this.adj.get(id) || [];
    return usable ? list.filter((n) => usable(n.edge)) : list;
  }
}

// Small binary min-heap keyed by distance.
class MinHeap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(item) {
    const a = this.a; a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]]; i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last; let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]]; i = m;
      }
    }
    return top;
  }
}

// Dijkstra from `start`. Stops once `k` nodes that satisfy isTarget have been
// settled, so the first one found is the nearest. Returns them nearest first.
export function nearestTargets(graph, start, isTarget, usable, k = 1) {
  const dist = new Map([[start, 0]]);
  const prev = new Map();
  const done = new Set();
  const heap = new MinHeap();
  heap.push([0, start]);
  const found = [];
  while (heap.size) {
    const [d, u] = heap.pop();
    if (done.has(u)) continue;
    done.add(u);
    if (u !== start && isTarget(graph.nodes.get(u))) {
      found.push({ id: u, dist: d, path: buildPath(prev, start, u) });
      if (found.length >= k) break;
    }
    for (const { to, edge } of graph.neighbors(u, usable)) {
      const nd = d + edge.w;
      if (nd < (dist.has(to) ? dist.get(to) : Infinity)) {
        dist.set(to, nd); prev.set(to, u); heap.push([nd, to]);
      }
    }
  }
  return found;
}

function buildPath(prev, start, end) {
  const path = [end];
  while (path[path.length - 1] !== start) path.push(prev.get(path[path.length - 1]));
  return path.reverse();
}

// Breadth-first search: which nodes can be reached at all. Used to check that
// every restroom is connected to the walkway network.
export function reachable(graph, start, usable) {
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const u = queue.shift();
    for (const { to } of graph.neighbors(u, usable)) {
      if (!seen.has(to)) { seen.add(to); queue.push(to); }
    }
  }
  return seen;
}
