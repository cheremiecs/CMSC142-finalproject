# UPC CRoute

Finds the nearest restroom (CR) by walking distance from where you are at UP Cebu.

Final project for CMSC 142: Design and Analysis of Algorithms. The campus is stored as a weighted graph, and the nearest restroom is found with Dijkstra's algorithm.

## The problem
Someone on campus who needs a restroom often does not know which building has one nearby or how far the walk is. You pick where you are, and the app shows the nearest restroom by walking distance, the route on the campus map, and one backup restroom.

## How to run
No install and no server are needed.

1. Open `index.html` in a browser (double-click it). This is the landing page.
2. Press START. It opens the app (`app.html`).
3. Choose where you are from the "I'm here" list, tap a building on the map, or drag the person on the map.

You can also open `app.html` directly.

To run the tests (needs Node.js):

```
node tests/algorithms.test.js
```

It should end with "All tests passed."

## What the app does
- Shows the nearest restroom, its distance in meters, and the walking time (78 meters per minute, our assumption).
- Lists the route step by step, and shows one "Next closest" restroom.
- A "Map" view draws the route on the campus map. A "Graph" view draws the same data as dots and lines with the meters on each line, and reports how many vertices and edges there are.
- The map can be panned, zoomed and rotated.
- Residence hall restrooms are for residents only, so they are skipped unless "I live in the residence halls" is ticked.

## Graph model
The campus is a weighted, undirected graph.

- **Vertices (113):** 4 gates, 42 walkway junctions, 26 places a person can start from, 26 building entrances and 15 restrooms.
- **Edges (120):** a walkway between two vertices, or a short hop from a building entrance into its restroom. Each edge has a length in meters.
- **Undirected:** every walkway can be walked both ways, so each edge is stored in both directions. Edges can be marked as stairs (`accessible: false`) or as inside a building (`inside: true`).

## Implementation and algorithms
- **Adjacency list** (`graph.js`): written from scratch. Each vertex holds a list of its neighbours and the length of the walkway to each. A list is used instead of a matrix because the campus graph is sparse (about 2 edges per vertex).
- **Dijkstra's algorithm with a min-heap** (`algorithms.js`): starts at the person's spot and always visits the closest unvisited vertex next. Because vertices are visited from nearest to farthest, the first restroom reached is the nearest one by walking distance, and the search can stop there. It continues only as far as needed to find the second nearest restroom. Running time is O((V + E) log V). It works because every weight is a positive distance.
- **Breadth-first search (BFS)** (`algorithms.js`): counts steps, not meters, so it cannot find the shortest walk. It is used to check that every restroom can be reached from the entrance gate (15 of 15).
- **Tests** (`tests/algorithms.test.js`): check the min-heap, Dijkstra and BFS on a small graph, and compare Dijkstra with Bellman-Ford from every vertex of the campus graph.

## Project files
| File | What it is |
|---|---|
| `index.html`, `style.css`, `landing.js`, `ascii-cats.js` | Landing page |
| `app.html`, `finder.css`, `finder.js` | The app: map and graph views, start selection, result card |
| `graph.js` | Graph class (adjacency list) |
| `algorithms.js` | Min-heap, Dijkstra, BFS |
| `data/campus.js` | The campus graph: all vertices and edges |
| `data/map-shapes.js` | Map shapes and the places a person can start from |
| `tests/algorithms.test.js` | Tests |
| `asa-ang-cr-2d/` | Earlier prototype, kept for reference. The app does not use it. |

The scripts are plain script tags, not ES modules, because browsers block modules when a page is opened from a file.

## Limitations
- **The distances are estimates, not measurements.** Most walkway lengths come from the drawn length on the campus map, converted at about 3 map units per meter. Many entrance-to-restroom hops are a flat 15 m placeholder. For many start spots the second nearest restroom is close in length to the nearest, so a wrong length could change which restroom the app picks.
- **The restroom information still needs to be checked.** Details such as floors and who may use each restroom are incomplete, and we will update them soon for accuracy.
- **The start location is chosen by hand.** There is no GPS, because GPS is unreliable indoors. The person can only stand on a vertex, because Dijkstra needs a vertex to start from.
- The map is not drawn to scale.
- Tested in Chrome with a mouse. Touch screens and phones have not been tested.

Planned next: measure real distances by counting steps for a few pairs and rescale the map, and add more information about each restroom, such as accessibility.

## Credits
The map and restroom list are based on [UPsee](https://upsee.sheldonarthursagrado.site/map).
