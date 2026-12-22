// Run with: node tests/algorithms.test.js
const assert = require('assert');
const { Graph } = require('../graph.js');
const { MinHeap, findNearest, bfs } = require('../algorithms.js');
const { CAMPUS } = require('../data/campus.js');

function test(name, run) { run(); console.log('ok  ' + name); }
const isRestroom = (node) => node.type === 'restroom';

// Small invented graph from the planning stage, worked out by hand.
// Each row: a, b, meters, accessible
const rows = [
  ['g1','j1',40,1],['j1','j3',75,1],['j3','j4',35,1],['j4','j6',125,1],['j3','b1',20,1],
  ['b1','r1',15,1],['b1','b2',40,1],['b2','r2',15,1],['j6','b7',30,1],['b7','r7',15,1],
  ['b7','b10',65,1],['b10','r10',15,1],['j4','jc',45,1],['jc','jn',60,1],['jn','b11',60,1],
  ['b11','r11',15,1],['jn','b13',50,1],['b13','r13',15,1],['j1','j7',45,1],['j7','b3',35,0],
  ['b3','r3',15,1],['j7','b4',55,1],['b4','r4',15,1]
];
const sample = Graph.from({
  nodes: [...new Set(rows.flatMap(([a, b]) => [a, b]))].map((id) => ({ id, type: id[0] === 'r' ? 'restroom' : 'other' })),
  edges: rows.map(([a, b, meters, ok]) => ({ a, b, meters, accessible: !!ok }))
});

test('min-heap gives items back in sorted order', () => {
  const numbers = [5, 3, 9, 1, 7, 3, 0, 8];
  const heap = new MinHeap();
  numbers.forEach((dist) => heap.push({ dist }));
  assert.deepStrictEqual(numbers.map(() => heap.pop().dist), [0, 1, 3, 3, 5, 7, 8, 9]);
});

test('sample graph: nearest is r3 at 135 m, with the right path and top 3', () => {
  const found = findNearest(sample, 'g1', isRestroom, undefined, 3);
  assert.deepStrictEqual(found.map((r) => [r.id, r.dist]), [['r3', 135], ['r1', 150], ['r4', 155]]);
  assert.deepStrictEqual(found[0].path, ['g1', 'j1', 'j7', 'b3', 'r3']);
});

test('sample graph: no stairs gives r1 at 150 m', () => {
  const [best] = findNearest(sample, 'g1', isRestroom, (e) => e.accessible);
  assert.deepStrictEqual([best.id, best.dist], ['r1', 150]);
});

test('sample graph: no stairs and j3-b1 closed gives r4 at 155 m', () => {
  const [best] = findNearest(sample, 'g1', isRestroom, (e) => e.accessible && !(e.a === 'j3' && e.b === 'b1'));
  assert.deepStrictEqual([best.id, best.dist], ['r4', 155]);
});

test('no usable edges means nothing is found', () => {
  assert.deepStrictEqual(findNearest(sample, 'g1', isRestroom, () => false), []);
});

test('BFS counts hops', () => {
  const hops = bfs(sample, 'g1');
  assert.strictEqual(hops.get('j1'), 1);
  assert.strictEqual(hops.get('r3'), 4);
});

const campus = Graph.from(CAMPUS);

test('campus: BFS reaches every node', () => {
  assert.strictEqual(bfs(campus, 'G1').size, CAMPUS.nodes.length);
});

// Bellman-Ford is slower but works a different way, so agreeing with it is real evidence.
function bellmanFord(start) {
  const dist = Object.fromEntries(CAMPUS.nodes.map((n) => [n.id, Infinity]));
  dist[start] = 0;
  for (let i = 0; i < CAMPUS.nodes.length; i++) {
    for (const { a, b, meters } of CAMPUS.edges) {
      dist[b] = Math.min(dist[b], dist[a] + meters);
      dist[a] = Math.min(dist[a], dist[b] + meters);
    }
  }
  return dist;
}

test('campus: Dijkstra agrees with Bellman-Ford from every node', () => {
  for (const { id: start } of CAMPUS.nodes) {
    const expected = bellmanFord(start);
    const found = findNearest(campus, start, isRestroom, undefined, Infinity);
    const sorted = CAMPUS.nodes.filter(isRestroom).map((n) => expected[n.id]).sort((a, b) => a - b);
    assert.deepStrictEqual(found.map((r) => r.dist), sorted);
    for (const r of found) {
      assert.strictEqual(r.dist, expected[r.id]);
      const walked = r.path.slice(1).reduce((sum, id, i) =>
        sum + campus.neighbors(r.path[i]).find((n) => n.to === id).edge.meters, 0);
      assert.strictEqual(walked, r.dist); // the path adds up to the distance
    }
  }
});

console.log('All tests passed.');
