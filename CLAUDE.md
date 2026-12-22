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
  - Accessible mode filters out non-accessible and closed edges before running Dijkstra.
  - BFS for connectivity validation (every restroom reachable) and "within N hops".
- **Own adjacency list in JavaScript.** The user has not explicitly confirmed JavaScript. Confirm it before large work.
- **Browser app, static HTML/CSS/JS, no backend.** It must work by opening the file locally, and can be hosted on GitHub Pages.
- **Start location** is an "I'm here" dropdown, not GPS (GPS is unreliable indoors). GPS is a possible bonus and a limitation to mention in the report.
- **Two views of the same data:** a Map view (our own drawn campus map with the route on it) and a Graph view (dots and lines with meters, so graders can see the model).
- **Name:** "UPC CRoute", taken from the user's landing page design (it replaces "Asa ang CR?"). The question "asa ang pinakaduol na cr ?!" is on the ticket sticker.

## What exists
- Work in this folder (`Documents/CMSC142-finalproject`, the git repo), not in `Documents/cmsc142`.
- **Landing page, built 2026-12-22, waiting for the user's feedback.** Plain HTML/CSS/JS, opens by double-clicking `index.html`. Not committed yet as of that date.
  - `index.html`: page structure. `style.css`: all styling. `landing.js`: interactions, in four commented sections. No graph code in these.
  - Look: retro CRT TVs on dark red, orange glowing "UPC CRoute" title, scanlines, paper stickers. The TVs are drawn in CSS because there was no TV image. Swap in a transparent PNG if the user sends one.
  - ASCII toilets and paper rolls can be dragged and tossed. `landing.js` draws a simple shape, splits it into a grid and turns each cell into a character.
  - Stickers (`smiley.png`, `asa.png`, `star.png`, `barcode.png`): wiggle on hover, first click jolts, second click peels off, third click puts it back.
  - START zooms into the screen, then opens `app.html`.
  - Colors: reds #7D1216, #4A0E12, #320A0D; orange #FFB54A; cream #F3E6D3. Fonts: Inter (Google Fonts) for the title, Courier New for terminal text.
  - Checked in Chrome with a mouse, at laptop, full HD and phone sizes. Touch dragging on a real phone is not tested.
- `app.html`: a "Not built yet" placeholder. The real finder replaces it.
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
- UPsee has no accessibility, covered walkway or exact restroom location data. The group has to supply walkway connections, distances and which edges have stairs.
- Credit UPsee and Sheldon Arthurs Sagrado in the app and the report. The map is our own drawing, based on the UPsee map and the UP Cebu campus map, not to scale.

## Next steps (in order)
0. **Current step:** finish the landing page with the user. They want it done before discussing anything else.
1. Confirm with the user that the group is okay with plain JavaScript for the graph code.
2. Create the campus data (nodes and edges) from the checked sheet plus real walkways and distances. Suggested: a `data/campus.js` file loaded with a script tag, because browsers usually block `fetch` of a `.json` file when the page is opened locally.
3. Write `graph.js`: Graph class with an adjacency list, `addNode`, `addEdge`, and neighbors that respect the filters.
4. Write `algorithms.js`: Dijkstra with early stop and top-N, BFS reachability. Test them with small cases and the sample graph above.
5. Build the finder in `app.html` with the dropdown, toggles, result card and the Graph view.
6. Build the Map view last. The user wants to work out how the map should look first, so do not start it until asked.
7. README with setup and run instructions.

## Rules
- Do not invent campus data. Anything not confirmed by the group is marked as sample.
- Keep the code readable and commented lightly. Students must explain it in the demo.
- Run the algorithm tests before saying they pass.
