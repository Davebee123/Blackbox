# Depths

A traced server grows down. Each reboot opens one more **depth** under it, a small map of its own, harder and better
paid the deeper it goes (the designer, December 2026; mockups approved: a way down beside the Core, a depth as its own
map). Built lean: `depths.mjs`, its hooks in `floorplan.mjs`, `netrooms.mjs` and `combat.mjs`.

## The rules

- **Opening.** A reboot (every counted fight room down, then back) opens the next depth, down to 3. Traced servers
  only: not wild ones, sites or temporary servers.
- **The way down** opens beside the Core: beat it and walk on. Each depth ends in the way to the next, dim until the
  next reboot opens it. Walking into the way down takes you to the depth's **Up** room; walking back into Up takes you
  back.
- **A depth** is 5 or 6 rooms on its own map, every one a level higher than the depth above. The server's own rooms,
  Rooms n/N and Mapped are unchanged: depth rooms never count.
- **The reboot** waits on every fight room on every open depth too, and brings them all back.
- **No hunter** below the server.

## Deep rooms

Every fight room on a depth rolls one rule from its depth's pool. The map doesn't name it (the designer: a depth just has stranger viruses); you find it in the fight, a red tag on the part it changed, a Fast clock's by the cycle. Each pays 50% more XP and one more loot roll, and
blue and yellow odds rise 25% a depth.

| Rule | Depths | What it does |
|---|---|---|
| **Hot** | 1–3 | One part more: a copy of one of its own. |
| **Paired** | 1–3 | Two parts are twins: break one and the other reboots it 3 cycles later, unless both are down. |
| **Back to back** | 1–3 | Two viruses, one after the other. Each pays its kill. |
| **Overvolted** | 2–3 | Its hardest hitter hits 50% harder (100% on depth 3). |
| **Forked** | 2–3 | Three copies of one of its parts in place of its parts. |
| **Fast clock** | 3 | Each cycle lasts 3 seconds. |

**Windfall** (one depth in four): a gold cache, five caches' credits and three items (one yellow, two blues) at the
depth's level. It fills again with each reboot.

## Going down

The floor lift's ride without its shaft: the map leaves the way you go and the depth comes in from the other side,
with the *Plumb* (answering later and darker the deeper). The first time a visit, the depth's name prints low on its
ground (the *Label*: DEPTH n, the server and its level). worldfx.mjs `playDepth`, textspace.mjs `playDepthLabel`.

## Not yet

- Hot stays a part you must break (the designer, December 2026: going down is the choice, so nothing below is optional).
- Tuning by play, and the planner beyond keeping the balance tests green.
