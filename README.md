[![Switchyard railway puzzle](board.svg)](https://avinir-nikolaev.github.io/switchyard/)

**[Play in your browser](https://avinir-nikolaev.github.io/switchyard/)** · [C# rules](Yard.cs) · [Graph compiler](Program.cs) · [Replay tests](test.cjs)

Three trains share one line. Park A at the west terminal, B at the north siding and C at the east terminal. Each move takes a train one stop along an empty rail. The lower siding lets one train wait while another passes.

| Shift | Starting stations (A, B, C) | Minimum moves |
| --- | --- | ---: |
| First light | 1, 5, 2 | 3 |
| Cross traffic | 4, 5, 0 | 10 |
| Last service | 6, 4, 3 | 15 |

## Why compile a puzzle?

A client that reimplements the solver's rules can disagree with its hints. Here the C# build enumerates every legal move once. The web client reads that table for input validation, highlights, victory and hints.

```mermaid
flowchart LR
  A[C# domain] --> B[Reverse BFS]
  B --> C[Static move table]
  C --> D[Session]
  D --> E[Board]
  E -->|train and destination| D
```

The string `152` means A at station 1, B at 5 and C at 2. A move from 1 to 0 yields `052`. The solved state is `054`. Since every move can be reversed, breadth-first search from the goal gives the shortest distance for every start. A hint follows an edge that decreases the distance by one.

[Session](docs/session.js) keeps the initial arrangement and a list of accepted moves. Undo drops the last move. Replay submits the recorded inputs through the same validation path. The [view](docs/view.js) owns the timer and DOM, so the session tests run without a browser.

This approach fits 7 × 6 × 5 = 210 states and 720 directed edges. Ten trains on twenty stops would allow over 670 billion arrangements. At that scale I'd search on demand and cache a bounded set of results.

## Run locally

Open **docs/index.html** directly. The generated table is checked in and works offline.

With .NET 10 and Node.js installed, run these commands from the repository root.

```sh
dotnet run
node test.cjs
```

The compiler checks reachability, reversibility, collision safety and distance consistency. The Node tests solve all three shifts, undo to the initial state and replay to the goal. No third-party packages are required.
