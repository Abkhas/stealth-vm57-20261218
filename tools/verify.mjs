// Bot proof for THE APRICOT COURTYARD: every one of the 384 levels
// (48 courtyards x 8 suns) is solvable unseen; 1,152 medals; 20 cover kinds.
import { verifyAll, LEVELS, MEDALS, COVER_KINDS } from '../game/src/world.js';

const r = verifyAll();
console.log(`bot ${r.solved}/${r.levels} unseen · medals ${r.medals} · cover kinds ${r.cover}`);
if (r.solved !== LEVELS || MEDALS !== 1152 || COVER_KINDS.length !== 20) {
  console.error('VERIFY FAILED');
  process.exit(1);
}
console.log('VERIFY OK');
