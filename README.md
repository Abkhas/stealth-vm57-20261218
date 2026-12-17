# THE APRICOT COURTYARD — shade hides you, the noon is shrinking it; cross in 7.1s at 0% seen or lose the $1,080 sun opal, 384 levels, 20 cover kinds, 1,152 medals, bot 384/384 unseen

![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)
![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm57-20261218/rank.svg)
![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm57-20261218/reward.svg)

A cleaner-board stealth game for [make.fun](https://make.fun/c/best-stealth-game-20261216-1200):
one large sunlit courtyard, few big props with breathing room, four named
wardens with saturated crimson cones, and one indigo pergola shade with a
dashed HIDDEN HERE boundary. The noon sun drags the shade east, so safety
moves. WARY fills inside a cone and decays in shade (76% → 18% in 6.0s);
a warden who nearly sees you remembers, then hunts the wrong arch.

NEXT MOVE prices three routes honestly against the real cones — seconds,
% seen, toll, verdict: cross the open court (1.6s, 66% seen), wait in
pergola shade (7.1s, 0% seen), or slip past the fountain (4.1s, 63% seen,
$44). Steal the $1,080 sun opal and reach EXIT unseen.

- 48 courtyards × 8 suns = **384 levels**
- 3 medals per level (unseen / under par / no tricks) = **1,152 medals**
- **20 cover kinds**: pergola shade, apricot tree, fountain spray, marble
  column, lemon planter, canvas awning, tiled bench, water channel, olive
  hedge, clay amphora, linen screen, arch shadow, orange tree, stone
  balustrade, reed mat, copper urn, vine trellis, cooling pool, sack of
  almonds, bell tower shade
- **Bot proof**: `node tools/verify.mjs` — bot 384/384 unseen
- Tricks: coin ×3, parasol ×2, bell ×1

Play: serve `game/` statically, or `node serve.ts`. WASD/arrows move,
SHIFT sneak, SPACE coin, Q parasol, E steal, 1/2/3 pick a forecast route,
N next courtyard after a win. No network, no build step.

MIT licensed. Built for the make.fun best-stealth-game bounty.
