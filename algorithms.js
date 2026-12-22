// The algorithms that run on the graph: Dijkstra (with a min-heap) and BFS.

// Min-heap: always gives back the item with the smallest distance, in O(log n).
class MinHeap {
  constructor() { this.items = []; }
  get size() { return this.items.length; }

  push(item) {
    const items = this.items;
    items.push(item);
    let i = items.length - 1;
    while (i > 0) { // move it up while it is smaller than its parent
      const parent = Math.floor((i - 1) / 2);
      if (items[parent].dist <= items[i].dist) break;
      [items[parent], items[i]] = [items[i], items[parent]];
      i = parent;
    }
  }

  pop() {
    const items = this.items;
    const top = items[0];
    const last = items.pop();
    if (items.length > 0) {
      items[0] = last;
      let i = 0;
      while (true) { // move it down while a child is smaller
        const left = 2 * i + 1, right = left + 1;
        let smallest = i;
        if (left < items.length && items[left].dist < items[smallest].dist) smallest = left;
        if (right < items.length && items[right].dist < items[smallest].dist) smallest = right;
        if (smallest === i) break;
        [items[smallest], items[i]] = [items[i], items[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}

// Dijkstra from `start`. It visits nodes from nearest to farthest, so the first
// target it reaches is the nearest one. It stops after finding `count` targets.
// Returns [{ id, dist, path }], nearest first.
function findNearest(graph, start, isTarget, canUse, count = 1) {
  const dist = new Map([[start, 0]]); // best distance known so far
  const previous = new Map();         // the node we came from, to rebuild the path
  const visited = new Set();
  const found = [];
  const heap = new MinHeap();
  heap.push({ id: start, dist: 0 });

  while (heap.size > 0 && found.length < count) {
    const { id } = heap.pop();
    if (visited.has(id)) continue; // an old, longer entry
    visited.add(id);

    if (isTarget(graph.nodes.get(id))) {
      found.push({ id, dist: dist.get(id), path: buildPath(previous, id) });
    }

    for (const { to, edge } of graph.neighbors(id, canUse)) {
      const newDist = dist.get(id) + edge.meters;
      if (!dist.has(to) || newDist < dist.get(to)) {
        dist.set(to, newDist);
        previous.set(to, id);
        heap.push({ id: to, dist: newDist });
      }
    }
  }
  return found;
}

// Walk backwards from the end to the start, then flip it.
function buildPath(previous, end) {
  const path = [end];
  while (previous.has(path[path.length - 1])) path.push(previous.get(path[path.length - 1]));
  return path.reverse();
}

// BFS from `start`. Returns every node we can reach and how many edges (hops) away it is.
function bfs(graph, start, canUse) {
  const hops = new Map([[start, 0]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    for (const { to } of graph.neighbors(queue[i], canUse)) {
      if (!hops.has(to)) {
        hops.set(to, hops.get(queue[i]) + 1);
        queue.push(to);
      }
    }
  }
  return hops;
}

if (typeof module !== 'undefined') module.exports = { MinHeap, findNearest, bfs }; // lets the tests load this file
