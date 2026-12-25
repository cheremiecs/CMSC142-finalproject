# UPC CRoute — project brief

Read this first. It is the context from the planning chat. The user is a UP Cebu student working in a group of 3-4. They write casual English with some Cebuano. Keep explanations plain and short, and explain choices because the group has to present and defend this code.

## The assignment
Build a working application where a graph is the core data structure.
Required:
- A real problem for a defined user.
- A defined graph model: what the vertices are, what the edges are, directed or weighted.
- An implementation: our own adjacency list (preferred) or a justified library.
- A graph algorithm that matters to the app.
- A usable interface (web page here).

Deliverables:
1. Source code with setup and run instructions (README).
2. A 2-page report: problem, graph model, algorithms and why, one limitation.
3. A 5-minute video demo.

Rubric: Problem and graph model 25, Graph implementation and algorithms 25, Functionality and interface 20, Report 15, Video demo 15.

## The idea
From where the user is on the UP Cebu campus, find the nearest restroom by walking distance.

## Agreed design
- **Vertices:** building entrances, gates, walkway junctions and restrooms. Restroom vertices carry building and floor.
- **Edges:** walkable connections, weighted in meters, mostly undirected. Attributes: `accessible` (false for stairs), `closed`.
- **Algorithms:**
  - Dijkstra from the user's location, stopping at the first restroom popped. Also return the top 3 nearest by continuing the search.
  - Filters decide what Dijkstra may use: edges (closed, stairs) and restrooms (step-free, residents only).
  - BFS for connectivity validation (every restroom reachable) and "within N hops".
- **Own adjacency list in plain JavaScript.** Built. The user has seen it and not objected.
- **Browser app, static HTML/CSS/JS, no backend.** It must work by opening the file locally, and can be hosted on GitHub Pages.
- **Start location** is set with the "I'm here" dropdown, by tapping a building, or by dragging the person. It is not GPS (GPS is unreliable indoors). GPS is a possible bonus and a limitation to mention in the report.
- **Two views of the same data:** a Map view (our own drawn campus map with the route on it) and a Graph view (dots and lines with meters, so graders can see the model).
- **Name:** "UPC CRoute", taken from the user's landing page design (it replaces "Asa ang CR?"). The question "asa ang pinakaduol na cr ?!" is on the ticket sticker.

## What exists
- Work in this folder (`Documents/CMSC142-finalproject`, the git repo), not in `Documents/cmsc142`.
- **Landing page, built 2026-12-22, committed.** Plain HTML/CSS/JS, opens by double-clicking `index.html`. Has an about section with pinned notes below the first screen.
  - `index.html`: page structure. `style.css`: all styling. `landing.js`: interactions, in four commented sections. No graph code in these.
  - Look: retro CRT TVs on dark red, orange glowing "UPC CRoute" title, scanlines, paper stickers. The TVs are drawn in CSS because there was no TV image. Swap in a transparent PNG if the user sends one.
  - ASCII toilets and paper rolls can be dragged and tossed. `landing.js` draws a simple shape, splits it into a grid and turns each cell into a character.
  - Stickers (`smiley.png`, `asa.png`, `star.png`, `barcode.png`): wiggle on hover, first click jolts, second click peels off, third click puts it back.
  - START zooms into the screen, then opens `app.html`.
  - Colors: reds #7D1216, #4A0E12, #320A0D; orange #FFB54A; cream #F3E6D3. Fonts: Inter (Google Fonts) for the title, Courier New for terminal text.
  - Checked in Chrome with a mouse, at laptop, full HD and phone sizes. Touch dragging on a real phone is not tested.
- **Finder, built 2026-12-22** from the group's prototype in `asa-ang-cr-2d/` (kept as reference, the app does not load it), restyled to match the landing page.
  - `app.html`, `finder.css`, `finder.js`: the page, with Map and Graph views, pan and zoom, names on hover, and tap a building or drag the person to set the start. Users can only start from the 32 places marked on the map that are connected to the graph (`startPlaces`), using UPsee names. The 29 walkway junctions stay in the graph as vertices but cannot be chosen (user's decision, 2026-12-26). In Graph view, hover or tap a dot to see its name.
  - `graph.js`: Graph class with the adjacency list. `algorithms.js`: min-heap, Dijkstra (early stop, top 3), BFS.
  - `data/campus.js`: 79 nodes and 80 edges. Meters are not real, see Data. `data/map-shapes.js`: the drawing only.
  - `tests/algorithms.test.js`: run with `node tests/algorithms.test.js`. Covers the sample graph below and compares Dijkstra with Bellman-Ford on the campus graph.
  - Residence hall restrooms (r5, r5a-r5d) have `residentsOnly: true` and are skipped unless "I live in the residence halls" is on. The user confirmed this rule 2026-12-22. Access rules for other buildings are not known yet.
  - 18 marked places (Volleyball Court, Soccer Field, cottages, parking and others) have `"node": null` in `data/map-shapes.js`, so they cannot be a start yet. Each needs a node and an edge in `campus.js` once the group says which walkway it connects to.
  - Why the person only stands on vertices: Dijkstra needs a vertex to start from. Stopping anywhere along a walkway (splitting an edge) was offered as an option, but the recommendation was to keep vertices and add missing spots.
  - Phones: the map comes right after the dropdown, an answer bar sits on the map, and labels are bigger with the less important ones hidden until you zoom in (`sizeLabels` in `finder.js`). Checked in Chrome with simulated touch, upright and sideways. Not tested on a real phone.
  - Style feedback from the user: no scanlines or dark edges over the map, and no glow on the title in the finder. The landing page still has both; the user was asked and has not answered.
  - Plain script tags, not ES modules, because modules are blocked when the page is opened from a file.
  - "Step-free restrooms only" filters restrooms (ground floor or elevator). It also skips edges with `accessible: false`, but no edge has that yet: the group must say where the stairs are.
- A clickable design prototype exists as a Claude artifact (https://claude.ai/artifact/4rpijDzdSNX3PuKeziViwV). It has the finder layout: a left panel (I'm here dropdown, Accessible route checkbox, a "closed walkway" demo checkbox, result card with name, meters, minutes at 78 m/min and route steps, "Closest three" list) and a Map/Graph toggle on the right. It is a reference for the finder layout only; its old teal look is replaced by the style above. Its Dijkstra ran on invented sample data and was never run and checked.

## Sample graph from the prototype (invented, to be replaced by real data)
Edge format: `[a, b, meters, accessible]`
```
['g1','j1',40,1],['j1','j3',75,1],['j3','j4',35,1],['j4','j6',125,1],['j3','b1',20,1],
['b1','r1',15,1],['b1','b2',40,1],['b2','r2',15,1],['j6','b7',30,1],['b7','r7',15,1],
['b7','b10',65,1],['b10','r10',15,1],['j4','jc',45,1],['jc','jn',60,1],['jn','b11',60,1],
['b11','r11',15,1],['jn','b13',50,1],['b13','r13',15,1],['j1','j7',45,1],['j7','b3',35,0],
['b3','r3',15,1],['j7','b4',55,1],['b4','r4',15,1]
```
Intended demo: start at the Entrance Gate (g1). Normal goes to the TIC restroom (135 m). Accessible on goes to Admin (150 m). Accessible plus the walkway in front of Admin closed goes to the Library (155 m). These numbers were worked out by hand, so verify by running them.

## Data
- The restroom list comes from UPsee (https://upsee.sheldonarthursagrado.site/map), UP Cebu Campus Explorer, by Sheldon Arthurs Sagrado. UPsee numbering: 1 Admin, 2 Science, 3 TIC, 3a Cafeteria, 3b Clinic, 4 Library, 5 Residence Halls (5a-5d), 6 SoM (6a-6c), 7 Undergraduate, 8 and 9 Arts and Design Workshops, 10 ASX, 11 AS Bldg (11a-11c), 12 Union, 13 Cebu Cultural Center, 14 High School Area.
- The group is checking it in a Google Sheet called "upc bathrooms" (columns: Bldg, Building, Floor, Listed on UPsee, Data flag, Group check, Ramp or elevator nearby, Notes). Group-confirmed so far: Science Bldg has 7 floors, Liadlaw Hall (5c) has 4 floors, Library has 2 floors. Each has male and female restrooms on every floor. Export the sheet as CSV and put it in `data/` when the group is done. Do not guess restroom data.
- **The distances are not real.** The user said Claude made them (2026-12-22). The 62 outdoor edges are straight lines on the drawing times one scale of unknown origin (about 3 map units = 1 m). The 18 indoor edges are a flat 15 m placeholder. Which points connect is unchecked too. Call them sample data until checked.
  - Why it matters: from 24 of the 61 non-restroom vertices, the second nearest restroom is within 20% of the nearest, so wrong distances could change the answer. From the Entrance Gate, TIC is 106 m and Admin 109 m.
  - The user has no easy way to measure (no Google Street View inside campus). Suggested: Google Maps satellite view with "Measure distance", or counting steps (about 0.7 m each), for a few pairs, then rescale all outdoor edges together.
  - App's straight-line values to compare: Entrance Gate to Exit Gate 118 m, High School Gate to AS Gate 86, Entrance Gate to Library entrance 79, Entrance Gate to Admin entrance 73, Exit Gate to ASX entrance 118, AS Gate to Union entrance 132.
  - This is the likely "one limitation" for the report.
- UPsee has no accessibility, covered walkway or exact restroom location data. The group has to supply walkway connections, distances and which edges have stairs.
- Credit UPsee and Sheldon Arthurs Sagrado in the app and the report. The map is our own drawing, based on the UPsee map and the UP Cebu campus map, not to scale.

## Next steps (in order)
1. Get answers from the group, then update `data/campus.js`:
   - A few real distances, to fix the scale.
   - Which walkways are wrong or missing, and which have stairs. The landing page says the accessible route skips stairs, which is not true until stairs are marked.
   - Can non-residents walk past Lalahon Hall? The Liadlaw to TIC route goes that way.
   - Are other restrooms restricted (staff only, high school only, locked after hours)?
   - Does Science have a restroom on the 6th floor? The data skips it, but the group said every floor has one.
   - 14 of 18 restrooms still say "Not checked yet".
   - Places people often stay that have no start point (Soccer Field and Basketball Court have none).
2. README with setup and run instructions.
3. The 2-page report and the 5-minute video demo.

## Rules
- Do not invent campus data. Anything not confirmed by the group is marked as sample.
- Keep the code readable and commented lightly. Students must explain it in the demo.
- Run the algorithm tests before saying they pass.
