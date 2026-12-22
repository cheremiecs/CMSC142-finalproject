// Campus graph built from UPsee's layout (see campus.js, generated from the map).
// Vertices: gates, walkway junctions, building entrances, places, restrooms.
// Edges: walkable connections weighted in meters (undirected).
import { Graph } from './algo.js';
import { CAMPUS } from './campus.js';

export const NODES = CAMPUS.nodes;
export const EDGES = CAMPUS.edges;
export const PLACES = CAMPUS.places;
export const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

// The walkway the "closed" switch turns off (from the Entrance Gate walkway toward the TIC).
export const CLOSED_EDGE = 'm7-m8';
export const WALK_SPEED = 78; // meters per minute

export function buildGraph() {
  const g = new Graph();
  NODES.forEach((n) => g.addNode(n));
  EDGES.forEach((e) => g.addEdge(e.a, e.b, e.w, { id: e.id, inside: e.inside }));
  return g;
}
