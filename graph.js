// Our own graph, stored as an adjacency list.
// It is weighted (meters) and undirected (you can walk both ways).

class Graph {
  constructor() {
    this.nodes = new Map();     // id -> the node's data
    this.adjacency = new Map(); // id -> list of { to, edge }
  }

  addNode(node) {
    this.nodes.set(node.id, node);
    this.adjacency.set(node.id, []);
  }

  // Undirected, so the edge goes in both nodes' lists.
  addEdge(edge) {
    if (!this.nodes.has(edge.a) || !this.nodes.has(edge.b)) {
      throw new Error(`Edge ${edge.a}-${edge.b} uses a node that does not exist`);
    }
    if (!(edge.meters >= 0)) { // Dijkstra is only correct without negative weights
      throw new Error(`Edge ${edge.a}-${edge.b} needs a distance of 0 or more`);
    }
    this.adjacency.get(edge.a).push({ to: edge.b, edge });
    this.adjacency.get(edge.b).push({ to: edge.a, edge });
  }

  // The nodes next to `id`. canUse(edge) can rule edges out, like stairs or a closed walkway.
  neighbors(id, canUse = () => true) {
    return this.adjacency.get(id).filter(({ edge }) => canUse(edge));
  }

  static from({ nodes, edges }) {
    const graph = new Graph();
    nodes.forEach((node) => graph.addNode(node));
    edges.forEach((edge) => graph.addEdge(edge));
    return graph;
  }
}

if (typeof module !== 'undefined') module.exports = { Graph }; // lets the tests load this file
