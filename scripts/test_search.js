const { scoreMatch } = require('../js/search.js');

const testCases = [
  ['r', 'Roblox', 'roblox-mod-apk', true],
  ['m', 'Minecraft PE', 'minecraft-pe-mod-apk', true],
  ['g', 'GTA 5 Mobile', 'gta-5-mobile-apk', true],
  ['8', '8 Ball Pool', '8-ball-pool-mod-apk', true],
  ['roblx', 'Roblox', 'roblox-mod-apk', true],
  ['robloks', 'Roblox', 'roblox-mod-apk', true],
  ['subway surfrs', 'Subway Surfers', 'subway-surfers-mod-apk', true],
  ['mincraft', 'Minecraft PE', 'minecraft-pe-mod-apk', true],
  ['mcpe', 'Minecraft PE', 'minecraft-pe-mod-apk', true],
  ['amng us', 'Among Us', 'among-us-mod-apk', true],
  ['imposter', 'Among Us', 'among-us-mod-apk', true],
  ['fortnt', 'Fortnite Mobile', 'fortnite-mobile-apk', true],
  ['gta5', 'GTA 5 Mobile', 'gta-5-mobile-apk', true],
  ['gta v', 'GTA 5 Mobile', 'gta-5-mobile-apk', true],
  ['cod', 'Call of Duty Mobile', 'call-of-duty-mobile-mod-apk', true],
  ['codm', 'Call of Duty Mobile', 'call-of-duty-mobile-mod-apk', true],
  ['cal of duty', 'Call of Duty Mobile', 'call-of-duty-mobile-mod-apk', true],
  ['asfalt', 'Asphalt 9 Legends', 'asphalt-9-legends-mod-apk', true],
  ['genshn', 'Genshin Impact', 'genshin-impact-mod-apk', true],
  ['wuwa', 'Wuthering Waves', 'wuthering-waves-mod-apk', true],
  ['kandy crush', 'Candy Crush Saga', 'candy-crush-saga-mod-apk', true],
  ['stumbel', 'Stumble Guys', 'stumble-guys-mod-apk', true],
  ['Mînecraft', 'Minecraft PE', 'minecraft-pe-mod-apk', true],
  ['Ásphalt', 'Asphalt 9 Legends', 'asphalt-9-legends-mod-apk', true],
  ['xyznonexistent', 'Roblox', 'roblox-mod-apk', false]
];

let failed = 0;
for (const [q, title, pkg, expected] of testCases) {
  const score = scoreMatch(q, title, pkg);
  const matched = score > 0;
  if (matched !== expected) {
    console.error(`FAIL: Query="${q}" Target="${title}" Expected=${expected} Got=${matched} Score=${score}`);
    failed++;
  } else {
    console.log(`PASS: "${q}" -> "${title}" (score: ${score})`);
  }
}

if (failed === 0) {
  console.log(`\nALL ${testCases.length} SEARCH TESTS PASSED PERFECTLY!`);
} else {
  process.exit(1);
}
