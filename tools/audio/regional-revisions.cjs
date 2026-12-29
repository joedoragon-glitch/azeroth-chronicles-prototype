'use strict';
// Current approved-master provenance, with region-specific source ledgers.
const greenwood = require('./greenwood-interiors.json');
const marches = require('./marches-revisions.json');
module.exports = {
  music: {...greenwood.music, ...marches.music},
  environment: {...greenwood.environment, ...marches.environment},
};
