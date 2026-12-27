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
- **Edges:** walkable connections, weighted in meters, mostly undirected. Attributes: `inside` (entrance to restroom hop), `accessible` (false for stairs).
- **Algorithms:**
  - Dijkstra from the user's location, stopping at the first restroom popped. It also finds the second nearest (the app shows one "Next closest").
  - Filters decide what Dijkstra may use. In the app only "residents only" restrooms is switched on by a checkbox. The step-free and closed-walkway filters are still in the code but their checkboxes were removed (user's decision, 2026-12-28).
  - BFS for connectivity validation (every restroom reachable) and "within N hops".
- **Own adjacency list in plain JavaScript.** Built. The user has seen it and not objected.
- **Browser app, static HTML/CSS/JS, no backend.** It must work by opening the file locally, and can be hosted on GitHub Pages.
- **Start location** is set with the "I'm here" dropdown, by tapping a building, or by dragging the person. It is not GPS (GPS is unreliable indoors). GPS is a possible bonus and a limitation to mention in the report.
- **Two views of the same data:** a Map view (UPsee's campus map with the route on it) and a Graph view (dots and lines with meters, so graders can see the model).
- **Name:** "UPC CRoute", taken from the user's landing page design (it replaces "Asa ang CR?"). The question "asa ang pinakaduol na cr ?!" is on the ticket sticker.

## What exists
- Work in this folder (`Documents/CMSC142-finalproject`, the git repo), not in `Documents/cmsc142`.
- **Landing page, built 2026-12-22.** Plain HTML/CSS/JS, opens by double-clicking `index.html`. Two full-screen pages: the TV first screen, then an about screen with four pinned notes.
  - `index.html`: page structure. `style.css`: all styling. `landing.js`: interactions. `ascii-cats.js`: the cat picture as pre-made cells (made once offline, so it works from a file). No graph code in these.
  - Look: retro CRT TVs on dark red, orange glowing "UPC CRoute" title, scanlines, paper stickers. The TVs are drawn in CSS.
  - First screen: ASCII toilets and paper rolls you can drag and toss. `landing.js` draws a simple shape, splits it into a grid and turns each cell into a character.
  - Second screen (updated 2026-12-28): fills the window like the first, the notes scale to fit, and six draggable ASCII cats (the cat with glasses, made from the user's photo) sit around the notes. The about text no longer mentions the accessible route or two backups.
  - Stickers (`smiley.png`, `asa.png`, `star.png`, `barcode.png`): wiggle on hover, first click jolts, second click peels off, third click puts it back.
  - START zooms into the screen, then opens `app.html`. The UPsee credit link opens in a new tab.
  - Colors: reds #7D1216, #4A0E12, #320A0D; orange #FFB54A; cream #F3E6D3. Fonts: Inter (Google Fonts) for the title, Courier New for terminal text.
  - Checked in Chrome with a mouse. Touch dragging on a real phone is not tested.
- **Finder, built 2026-12-22**, from the group's prototype in `asa-ang-cr-2d/` (kept as reference, the app does not load it), restyled to match the landing page.
  - `app.html`, `finder.css`, `finder.js`: the page, with Map and Graph views, pan, zoom and rotate, names on hover, and tap a building or drag the person to set the start.
  - Rotate the map (added 2026-12-28): the two arrow buttons (15 degrees each), right-drag or Shift-drag with the mouse, or twist two fingers. Labels stay upright. Reset straightens it.
  - The left panel can be resized by dragging its edge (double-click resets). The width is remembered in `localStorage`.
  - Result card: name, meters, minutes (78 m/min is our assumption), "Has restrooms.", "Residents only." where it applies, "Checked by the group" only when checked, the route steps, and one "Next closest" (yellow). The floors, male/female and elevator text was removed on request. Under it is a "Behind the route" paragraph (graph, Dijkstra, BFS, estimates disclaimer).
  - **The map is UPsee's own vector map** (`up_map.svg` from the public UPCampus-frontend repo, 387 shapes, drawn by `drawBaseMap` in `finder.js`) in `data/map-shapes.js`. The user said the group has permission. The earlier hand-traced map was dropped. The repo has no license file.
  - **Start spots:** 43 places in `data/map-shapes.js` have a `node` and can be stood on (two of them are `"hidden": true`: no pill, but still startable). 8 are labels only (`"node": null`): G3, A10, A11, A12, 11a, 11b, 11c, 14. The user does not want the High School area or the AS pill to be start spots. The 29 walkway junctions are not start spots. A place's `node` must be a graph node, and each restroom node `rXX` needs a place with id `XX` or the app throws.
  - **The user's drawings are the rule.** When the user draws a route on a screenshot, follow it literally and do not second-guess the line. Many start spots have their own links only along the drawn line (for example the Entrance Gate Guard House, the Admin Cottages, Volleyball Court, Library, Admin Field, Science, Sunset Garden and ASX spots). New links were measured from the screenshot: straight drawn length divided by 3.02 map units per meter. All are estimates, not real distances. The East Wing restroom edge has an assumed +20 m for the stairs (my estimate). The default start is `aG1` (Entrance Gate Guard House). `bfs` in `finder.js` and the BFS test still start from the gate node `G1`.
  - `graph.js`: Graph class with the adjacency list. `algorithms.js`: min-heap, Dijkstra (early stop), BFS.
  - `data/campus.js`: 113 vertices (4 gates, 42 junctions, 25 places, 26 building entrances, 15 restrooms) and 119 edges. Node ids must be unique (a duplicate id once broke the BFS test).
  - `tests/algorithms.test.js`: run with `node tests/algorithms.test.js`. Covers the sample graph below, BFS reaching every node, and compares Dijkstra with Bellman-Ford on the campus graph.
  - Residence hall restrooms (r5, r5a-r5d) have `residentsOnly: true` and are skipped unless "I live in the residence halls" is on. The user confirmed this rule 2026-12-22. Access rules for other buildings are not known yet.
  - Why the person only stands on vertices: Dijkstra needs a vertex to start from.
  - Phones: the map comes right after the dropdown, an answer bar sits on the map, and labels are bigger with the less important ones hidden until you zoom in (`sizeLabels` in `finder.js`). Not tested on a real phone.
  - Style feedback from the user: no scanlines or dark edges over the map, and no glow on the title in the finder.
  - Plain script tags, not ES modules, because modules are blocked when the page is opened from a file.
- A clickable design prototype exists as a Claude artifact (https://claude.ai/artifact/4rpijDzdSNX3PuKeziViwV). It is a reference for the finder layout only. Its Dijkstra ran on invented sample data.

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
- **The distances are not real.** They are estimates: the user said Claude made them (2026-12-22), and every link added since is the drawn length divided by 3.02 map units per meter. Indoor entrance-to-restroom hops are mostly a flat 15 m placeholder. The app says so (disclaimer under "Behind the route"). The group plans to update it later with better accuracy and more CR info such as accessibility. Call them sample data until checked.
  - Why it matters: for many start spots the second nearest restroom is close to the nearest, so wrong distances could change the answer.
  - The user has no easy way to measure. Suggested: Google Maps satellite "Measure distance", or counting steps (about 0.7 m each), for a few pairs, then rescale. `DATA-COLLECTION.md` has the step-counting plan.
  - This is the likely "one limitation" for the report.
- UPsee has no accessibility, covered walkway or exact restroom location data. The group has to supply walkway connections, distances and which edges have stairs.
- Credit: the app and landing page say the map and restroom list are based on UPsee, with a link. The user removed the author's name from the app on 2026-12-28 because the project is by a group, and said they will write the proper credits themselves. Keep UPsee credited in the report too. The map is UPsee's vector map, not to scale.

## Next steps (in order)
1. Group tasks, in `data/campus.js`: a few real distances to fix the scale, which walkways are wrong or missing and which have stairs, whether non-residents can walk past Lalahon Hall, whether any restroom is restricted, whether Science has a 6th floor restroom, and checking the 11 restrooms still marked "Not checked yet".
2. Update the group's credits wording where the user wants it (CLAUDE.md, `data/map-shapes.js` comments and the report still name the UPsee author).
3. README with setup and run instructions.
4. The 2-page report and the 5-minute video demo.
5. Possible: remove the unused step-free and closed-walkway code, and a real-phone test.

## Rules
- Do not invent campus data. Anything not confirmed by the group is marked as sample.
- Keep the code readable and commented lightly. Students must explain it in the demo.
- Run the algorithm tests before saying they pass.
- Never invent numbers. Say where each number came from and mark estimates as estimates.
- Write files in this folder with the same line endings as the file (the project files use CRLF).
