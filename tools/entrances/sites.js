// Apply after the established layouts and formations. Historical v5 reference
// generation must still produce the original ordered geometry and scenery.
function exteriorDistrict(z, game) {
  if (game.sceneryReferenceRevision == null && z.regionalWorks && z.exteriorPostsVersion === 1) {
    if (z.id === 'march') {
      z.roads.push([
        { x: 2520, y: 520 },
        { x: 2640, y: 625 },
        { x: 2760, y: 556 },
      ]);
      z.exteriorPostsVersion = 2;
    }
    if (z.id === 'frontier') {
      const flag = z.props.find((p) => p.id === 'frontier-layout-bastion-cordon-46' && !p.r);
      if (flag) Object.assign(flag, { x: 2790, y: 2855 });
      z.exteriorPostsVersion = 2;
    }
  }
  if (
    game.sceneryReferenceRevision != null ||
    z.exteriorPostsVersion >= 2 ||
    !z.regionalWorks ||
    (z.id !== 'crown' && z.id !== 'highlands')
  )
    return;
  const crown = z.id === 'crown';
  const n = z.npcs.find((n) => n.family === (crown ? 'citadel' : 'supply-highlands') && n.kind === 'dungeon');
  if (!n) return;
  // A blocked legacy plot retains its current door permanently. Avoid repeated scans on zone reads.
  z.exteriorPostsVersion = 2;
  const [x, y] = crown ? [1930, 590] : [2210, 290];
  const clear = (x, y, r) =>
    !game.blocked(x, y, z.id, r) && !z.buildings.some((b) => Math.hypot(x - b.x, y - b.y) < (b.r || 32) + r);
  // Keep the previous functional placement on an occupied legacy plot.
  if (!clear(x, y, 28) || !clear(x + 45, y + 35, 19)) return;
  if (!crown) {
    Object.assign(n, { x, y });
    return;
  }
  const pair = z.enemies.filter(
    (e) =>
      ['field-cindermaw-guard-pair-1', 'field-cindermaw-guard-pair-3'].includes(e.pack) &&
      e.guard &&
      e.site === 'entrance' &&
      e.home &&
      e.form === 'normal' &&
      !e.summon,
  );
  const posts = [
    [1700, 656],
    [1780, 773],
    [2050, 410],
    [2095, 515],
    [1910, 900],
    [1830, 530],
  ].filter(
    ([a, b]) =>
      clear(a, b, 25) && !z.enemies.some((e) => e.home && Math.hypot(a - e.home.x, b - e.home.y) < 55),
  );
  if (posts.length < pair.length) return;
  const moves = [];
  for (const b of z.buildings) {
    if (b.kind !== 'barracks' || b.dungeonEntrance !== n.family || Math.hypot(x - b.x, y - b.y) <= 650)
      continue;
    const site = [
      [1870, 820],
      [1950, 550],
      [1780, 920],
      [1880, 405],
      [2020, 345],
    ].find(
      ([a, d]) =>
        clear(a, d, 55) &&
        moves.every((m) => Math.hypot(a - m.x, d - m.y) > 115) &&
        posts.slice(0, pair.length).every(([u, v]) => Math.hypot(a - u, d - v) > 78),
    );
    if (!site) return;
    moves.push({ b, x: site[0], y: site[1] });
  }
  for (const m of moves) Object.assign(m.b, { x: m.x, y: m.y });
  Object.assign(n, { x, y });
  pair.forEach((e, i) => {
    const idle =
      e.hp > 0 &&
      !e.aggro &&
      !e.returning &&
      !e.motion &&
      !e.telegraph &&
      !e.neutral &&
      !e.surrendered &&
      Math.hypot(e.x - e.home.x, e.y - e.home.y) < 1;
    e.home = { x: posts[i][0], y: posts[i][1] };
    if (idle) {
      Object.assign(e, e.home);
      delete e.path;
      delete e.idleWanderTarget;
    }
  });
  // Military road, west of the existing walled command yard.
  z.roads.push([
    { x: 1970, y: 983 },
    { x: 1970, y: 628 },
  ]);
  for (const p of z.props) {
    if (p.r) continue;
    if (p.id === 'aesthetic-nature-87') Object.assign(p, { x: 2190, y: 465 });
    if (p.id === 'aesthetic-nature-76') Object.assign(p, { x: 1750, y: 345 });
  }
}
