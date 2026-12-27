# UPC CRoute: handover

Read this first. It is for whoever picks the project up next (a groupmate, or Claude in a new chat). It says what the project is, what is done, how the code fits together, what is still open, and what to be careful about.

## What this is
CMSC 142 final project (UP Cebu). The group builds a working app where a graph is the core data structure. UPC CRoute finds the nearest restroom (CR) by walking distance from where you are on campus.

What the course asks for: a real problem for a defined user, a defined graph model, our own implementation (adjacency list), a graph algorithm that matters, and a usable interface.

Grading: Problem and graph model 25, Implementation and algorithms 25, Functionality and interface 20, Report 15, Video demo 15.

## Where each deliverable stands
| Deliverable | Status |
|---|---|
| Source code | Done and working. Lives in this folder (a git repo). |
| README with setup and run steps | **Not written yet.** |
| 2-page report | **Drafted.** Two copies: a Claude Doc ("UPC CRoute: Final Project Report") and tab 3 of the group Google Doc "142toiletlovers". It is about 2 pages on A4 (the Claude Doc was checked; the Google Doc copy was not). Group member names still need to be added under the title. |
| 5-minute video demo | **Not made yet.** |

## How to run it
No install, no server. Double-click `index.html` (landing page), press START, and it opens `app.html` (the finder). Plain script tags are used on purpose, because ES modules are blocked when a page is opened from a file. It can also be hosted on GitHub Pages.

Tests: `node tests/algorithms.test.js` (needs Node). It should print "All tests passed."

## The graph model
- **Vertices (113):** 4 gates, 42 walkway junctions, 25 places, 26 building entrances, 15 restrooms.
- **Edges (119):** undirected, weighted in meters. A walkway between two vertices, or a short hop from a building entrance into its restroom (`inside: true`). `accessible: false` marks stairs.
- **Adjacency list:** written by us in plain JavaScript (`graph.js`).

## Algorithms
- **Dijkstra with a min-heap** (`algorithms.js`): starts at the person's spot, stops at the first restroom reached, and keeps going just far enough to find the second nearest (the app shows one "Next closest"). A filter lets it skip restrooms it may not use.
- **BFS:** checks that every restroom can be reached ("15 of 15"). `finder.js` and the test both start it from the gate node `G1`.
- The test compares Dijkstra with Bellman-Ford on the campus graph.
- In the app, only the "I live in the residence halls" checkbox is switched on. Residence hall restrooms (`r5`, `r5a` to `r5d`) are `residentsOnly: true` and are skipped unless it is ticked. A step-free filter and a closed-walkway filter are still in the code, but their checkboxes were removed on purpose.

## Files
| File | What it is |
|---|---|
| `index.html`, `style.css`, `landing.js`, `ascii-cats.js` | Landing page: two full-screen pages (CRT TV screen, then an about screen). `ascii-cats.js` is the cat picture as pre-made cells, made once offline so it works from a file. No graph code here. |
| `app.html`, `finder.css`, `finder.js` | The finder: Map view and Graph view, pan, zoom and rotate, tap a building or drag the person to set the start, result card, "Behind the route" text. |
| `graph.js` | Graph class (adjacency list). |
| `algorithms.js` | Min-heap, Dijkstra (early stop), BFS. |
| `data/campus.js` | All vertices and edges. Node ids must be unique. |
| `data/map-shapes.js` | UPsee's map shapes and the place pills (start spots). |
| `tests/algorithms.test.js` | The tests. |
| `DATA-COLLECTION.md` | Plan for measuring real distances by counting steps. |
| `asa-ang-cr-2d/` | The group's earlier prototype. Kept as a reference. The app does not load it. |

## Rules in the data (easy to break)
- A place's `node` must be a graph node. Each restroom node `rXX` needs a place with id `XX`, or the app throws.
- A place with `node: null` is a label only. `"hidden": true` means it can be a start spot but has no pill. There are 43 start spots (2 hidden) and 8 label-only places: G3, A10, A11, A12, 11a, 11b, 11c, 14.
- The High School area and the AS pill must not be start spots. Walkway junctions are not start spots either.
- The person can only stand on vertices, because Dijkstra needs a vertex to start from. Dragging snaps to the closest start spot within 70 px.
- The default start is `aG1` (Entrance Gate Guard House).
- The project files use CRLF line endings. Keep them.

## The big caveat: distances are estimates
The distances are not real measurements.
- The first set was made up by Claude in the planning chat, as sample data.
- Every link added since is the straight drawn length on the map divided by 3.02 map units per meter, measured from the group's screenshots.
- Many entrance-to-restroom hops are a flat 15 m placeholder.
- The East Wing restroom edge has an assumed +20 m for the stairs (an estimate).
- Walking time uses 78 m/min, which is our assumption.
- The app says all this under "Behind the route", and the report names it as the one limitation.

Why it matters: from many start spots the second nearest restroom is close to the nearest, so a wrong distance can change the answer.

To fix it: measure a few real pairs by counting steps (about 0.7 m each) or with Google Maps satellite "Measure distance", then rescale. See `DATA-COLLECTION.md`.

## Where the data comes from
- **Map and restroom list: UPsee** (https://upsee.sheldonarthursagrado.site/map). The map is UPsee's own vector map (`up_map.svg` from the public repo `cup-noodlehS/UPCampus-frontend`, 387 shapes, not to scale). The group says it has permission. The repo has no license file. Keep UPsee credited, with the link, in the app, the landing page and the report. The group writes its own credits.
- UPsee numbering: 1 Admin, 2 Science, 3 TIC, 3a Cafeteria, 3b Clinic, 4 Library, 5 Residence Halls (5a-5d), 6 SoM (6a-6c), 7 Undergraduate, 8 and 9 Arts and Design Workshops, 10 ASX, 11 AS Bldg (11a-11c), 12 Union, 13 Cebu Cultural Center, 14 High School Area.
- UPsee has no accessibility, covered walkway or exact restroom location data. The group supplies walkway links, distances and stairs.
- **The group's check sheet:** the Google Sheet "upc bathrooms" (columns: Bldg, Building, Floor, Listed on UPsee, Data flag, Group check, Ramp or elevator nearby, Notes). Confirmed so far: Science has 7 floors, Liadlaw Hall (5c) has 4 floors, Library has 2 floors, each with male and female restrooms on every floor. **11 of the 15 restrooms are still "Not checked yet".** Do not edit the sheet without the group's go-ahead.
- **Routes follow the group's drawings.** The walkway links for many start spots (Entrance Gate Guard House, Admin Cottages, Volleyball Court, Library, Admin Field, Science, Sunset Garden, ASX, and others) were drawn by a groupmate on screenshots and followed literally. If a route looks odd, ask the person who drew it before changing it.

## What is left
1. Write the README (setup, run, what each file does, how to run the tests).
2. Make the 5-minute video demo. A suggested flow: landing page, pick a start, show the nearest and next closest, switch to the Graph view, explain the adjacency list, Dijkstra and BFS, then state the limitation.
3. Add the group member names to the report. Check the Google Doc copy is at most 2 pages.
4. Measure a few real distances and fix the scale. Check the 11 unchecked restrooms.
5. Some routes may still be wrong (a groupmate said so). Ask which start spots.
6. Optional: overlapping labels "Management Administration" and "School of Management" on the map; remove the unused step-free and closed-walkway code; test on a real phone; strip the UPsee author's name from `data/map-shapes.js` header comments.

## Not tested
- A real phone, and real touch dragging. Everything was checked in Chrome with a mouse.
- The result card, rotation, panel resize and landing page were checked with Playwright and by eye, not by other people.

## Look and feel (so new pages match)
Retro CRT TVs on dark red, orange glowing "UPC CRoute" title on the landing page, paper stickers. Colors: reds #7D1216, #4A0E12, #320A0D; orange #FFB54A; cream #F3E6D3. Fonts: Inter for titles, Courier New for terminal text. In the finder: no scanlines or dark edges over the map, and no glow on the title.

## Working rules
- Do not invent campus data. Anything not confirmed by the group is marked as sample.
- Never invent numbers. Say where each number came from and mark estimates as estimates.
- Run `node tests/algorithms.test.js` before saying the tests pass.
- Keep the code readable and lightly commented. Students must explain it in the demo.
- When the group draws a route on a screenshot, follow it literally. Do not second-guess the line.
- Explain choices in plain, short English. The user writes casual English with some Cebuano.
