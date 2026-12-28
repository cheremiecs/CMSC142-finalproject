class Graph {
  constructor() {
    this.nodes = new Map();
    this.adjacency = new Map();
  }

  addNode(node) {
    this.nodes.set(node.id, node);
    this.adjacency.set(node.id, []);
  }

  addEdge(edge) {
    if (!this.nodes.has(edge.a) || !this.nodes.has(edge.b)) {
      throw new Error(`Edge ${edge.a}-${edge.b} uses a node that does not exist`);
    }
    if (!(edge.meters >= 0)) {
      throw new Error(`Edge ${edge.a}-${edge.b} needs a distance of 0 or more`);
    }
    this.adjacency.get(edge.a).push({ to: edge.b, edge });
    this.adjacency.get(edge.b).push({ to: edge.a, edge });
  }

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

if (typeof module !== 'undefined') module.exports = { Graph };
