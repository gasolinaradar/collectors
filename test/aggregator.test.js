const { test } = require('node:test');
const assert = require('node:assert');
const aggregator = require('../src');

test('aggregator re-exports the miterd collector', () => {
  assert.equal(typeof aggregator.miterd.createMiterdCollector, 'function');
  assert.equal(typeof aggregator.miterd.fetchStations, 'function');
});

test('aggregator re-exports the dgeg collector', () => {
  assert.equal(typeof aggregator.dgeg.createDgegCollector, 'function');
  assert.equal(typeof aggregator.dgeg.fetchStations, 'function');
});

test('aggregator re-exports the plenergy collector', () => {
  assert.equal(typeof aggregator.plenergy.createPlenergyCollector, 'function');
  assert.equal(typeof aggregator.plenergy.fetchStations, 'function');
});

test('aggregator re-exports the dgt-ev collector', () => {
  assert.equal(typeof aggregator.dgtEv.createDgtEvCollector, 'function');
  assert.equal(typeof aggregator.dgtEv.fetchStations, 'function');
});

test('aggregator re-exports the bonarea collector', () => {
  assert.equal(typeof aggregator.bonarea.createBonareaCollector, 'function');
  assert.equal(typeof aggregator.bonarea.fetchStations, 'function');
});

test('aggregator re-exports the andorra collector', () => {
  assert.equal(typeof aggregator.andorra.createAndorraCollector, 'function');
  assert.equal(typeof aggregator.andorra.fetchStations, 'function');
});

test('aggregator re-exports the repsol collector', () => {
  assert.equal(typeof aggregator.repsol.createRepsolCollector, 'function');
  assert.equal(typeof aggregator.repsol.fetchStations, 'function');
});

test('aggregator re-exports the ocm collector', () => {
  assert.equal(typeof aggregator.ocm.createOcmCollector, 'function');
  assert.equal(typeof aggregator.ocm.fetchStations, 'function');
});

test('aggregator re-exports the ballenoil collector', () => {
  assert.equal(typeof aggregator.ballenoil.createBallenoilCollector, 'function');
  assert.equal(typeof aggregator.ballenoil.fetchStations, 'function');
});

test('repsol collector matches the normalized contract', () => {
  const collector = aggregator.repsol.createRepsolCollector({});
  assert.equal(collector.name, 'repsol');
  assert.equal(collector.country, 'ES');
  assert.equal(typeof collector.fetch, 'function');
});

test('ocm collector matches the normalized contract', () => {
  const collector = aggregator.ocm.createOcmCollector({});
  assert.equal(collector.name, 'ocm');
  assert.equal(collector.country, 'ES');
  assert.equal(typeof collector.fetch, 'function');
});

test('ballenoil collector matches the normalized contract', () => {
  const collector = aggregator.ballenoil.createBallenoilCollector({});
  assert.equal(collector.name, 'ballenoil');
  assert.equal(collector.country, 'ES');
  assert.equal(typeof collector.fetch, 'function');
});

test('miteco collector matches the normalized contract', () => {
  const collector = aggregator.miteco.createMitecoCollector({});
  assert.equal(collector.name, 'miteco');
  assert.equal(collector.country, 'ES');
  assert.equal(typeof collector.fetch, 'function');
});

test('osm collector matches the normalized contract', () => {
  const collector = aggregator.osm.createOsmCollector({});
  assert.equal(collector.name, 'osm');
  assert.equal(collector.country, 'ES');
  assert.equal(typeof collector.fetch, 'function');
});

test('prixcarburants collector matches the normalized contract', () => {
  const collector = aggregator.prixcarburants.createPrixCarburantsCollector({});
  assert.equal(collector.name, 'prixcarburants');
  assert.equal(collector.country, 'FR');
  assert.equal(typeof collector.fetch, 'function');
});

test('petroprix collector matches the normalized contract', () => {
  const collector = aggregator.petroprix.createPetroprixCollector({});
  assert.equal(collector.name, 'petroprix');
  assert.equal(collector.country, 'ES');
  assert.equal(typeof collector.fetch, 'function');
});

test('irve collector matches the normalized contract', () => {
  const collector = aggregator.irve.createIrveCollector({});
  assert.equal(collector.name, 'irve');
  assert.equal(collector.country, 'FR');
  assert.equal(typeof collector.fetch, 'function');
});
