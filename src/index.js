const miterd = require('@gasolinaradar/miterd-collector');
const dgeg = require('@gasolinaradar/dgeg-collector');
const plenergy = require('@gasolinaradar/plenergy-collector');
const dgtEv = require('@gasolinaradar/dgt-ev-collector');
const bonarea = require('@gasolinaradar/bonarea-collector');
const andorra = require('@gasolinaradar/andorra-collector');
const repsol = require('@gasolinaradar/repsol-collector');
const ocm = require('@gasolinaradar/ocm-collector');
const ballenoil = require('@gasolinaradar/ballenoil-collector');
const miteco = require('@gasolinaradar/miteco-collector');
const osm = require('@gasolinaradar/osm-collector');
const prixcarburants = require('@gasolinaradar/prixcarburants-collector');
const petroprix = require('@gasolinaradar/petroprix-collector');
const irve = require('@gasolinaradar/irve-collector');
const matching = require('./matching');

module.exports = {
  miterd,
  dgeg,
  plenergy,
  dgtEv,
  bonarea,
  andorra,
  repsol,
  ocm,
  ballenoil,
  miteco,
  osm,
  prixcarburants,
  petroprix,
  irve,
  matching,
};
