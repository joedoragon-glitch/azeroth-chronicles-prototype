// A deliberately crowded source patch to exercise each renderer's upper bound.
module.exports = {
  size: 1200,
  screen: p => ({ x: p.x - 300, y: p.y - 420 }),
  zone: {
    id: 'fixture',
    props: ['wildflowers','cattails','appalachian-tree','pioneer-grasses','torch'].flatMap(
      structure => Array.from({ length: 20 }, (_, i) => ({
        id: structure + i, structure, x: 450 + 16*i, y: 540 + 12*(i%5),
      })),
    ),
  },
};
