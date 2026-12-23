<div align="center">

# @gasolinaradar/collectors

**One aggregated npm package that re-exports every official @gasolinaradar fuel station collector.**
**Un único paquete npm agregador que re-exporta todos los collectors oficiales de estaciones de servicio de @gasolinaradar.**

<p align="center">
  <a href="https://www.npmjs.com/package/@gasolinaradar/collectors"><img alt="npm version" src="https://img.shields.io/npm/v/%40gasolinaradar%2Fcollectors.svg"></a>
  <a href="https://www.npmjs.com/package/@gasolinaradar/collectors"><img alt="npm license" src="https://img.shields.io/npm/l/%40gasolinaradar%2Fcollectors.svg"></a>
  <a href="https://nodejs.org"><img alt="node 18+" src="https://img.shields.io/badge/node-18%2B-339933"></a>
  <img alt="tests" src="https://img.shields.io/badge/tests-node%20--test-blue">
  <img alt="built with node" src="https://img.shields.io/badge/built%20with-Node.js-339933">
  <img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg">
</p>

</div>

---

## Features / Funcionalidades

**EN**

- **Single dependency** — one `npm install` instead of one per collector. Consumers (like the **GasolinaRadar API**) never have to track eight separate packages.
- **Uniform collector contract** — every collector exposes the same `{ name, country, fetch(context) }` interface and returns stations normalized to a single shape.
- **Cross-source matching** — a pure `matching` module that compares stations from different sources with geo proximity plus name/address similarity (0–100 confidence).
- **Field enrichment** — `enrichStations` fills missing fields of a primary source using matched secondary sources, without overwriting existing data.
- **Thin re-export layer** — this package declares the collectors as dependencies and re-exports them; the individual collectors live in their own repositories and are published independently.

**ES**

- **Una sola dependencia** — un solo `npm install` en lugar de uno por collector. Los consumidores (como la **GasolinaRadar API**) no tienen que seguir ocho paquetes por separado.
- **Contrato de collector uniforme** — todos los collectors exponen la misma interfaz `{ name, country, fetch(context) }` y devuelven estaciones normalizadas a una única forma.
- **Cotejo entre fuentes** — un módulo `matching` puro que compara estaciones de distintas fuentes con proximidad geográfica más similitud de nombre/dirección (confianza de 0 a 100).
- **Enriquecido de campos** — `enrichStations` rellena los campos vacíos de una fuente primaria usando las secundarias que hagan match, sin sobrescribir datos existentes.
- **Capa fina de re-exportación** — este paquete declara los collectors como dependencias y los re-exporta; los collectors individuales viven en sus propios repositorios y se publican de forma independiente.

## Installation / Instalación

```bash
npm install @gasolinaradar/collectors
```

Requires Node.js 18 or newer / Requiere Node.js 18 o superior.

## Quick start / Inicio rápido

```js
const { miterd, dgeg, plenergy, dgtEv, bonarea, andorra, repsol, ocm, ballenoil, miteco, osm, prixcarburants, petroprix, irve } = require('@gasolinaradar/collectors');

const miterdCollector = miterd.createMiterdCollector({ logger });
const dgegCollector = dgeg.createDgegCollector({ logger });
const plenergyCollector = plenergy.createPlenergyCollector({ logger });
const dgtEvCollector = dgtEv.createDgtEvCollector({ logger });
const bonareaCollector = bonarea.createBonareaCollector({ logger });
const andorraCollector = andorra.createAndorraCollector({ logger });
const repsolCollector = repsol.createRepsolCollector({ logger });
const ocmCollector = ocm.createOcmCollector({ logger });
const ballenoilCollector = ballenoil.createBallenoilCollector({ logger });

const esStations = await miterdCollector.fetch({ reportProgress });
const ptStations = await dgegCollector.fetch({ reportProgress });
const plenergyStations = await plenergyCollector.fetch({ reportProgress });
const dgtEvStations = await dgtEvCollector.fetch({ reportProgress });
const bonareaStations = await bonareaCollector.fetch({ reportProgress });
const andorraStations = await andorraCollector.fetch({ reportProgress });
const repsolStations = await repsolCollector.fetch({ reportProgress });
const ocmStations = await ocmCollector.fetch({ reportProgress });
const ballenoilStations = await ballenoilCollector.fetch({ reportProgress });
```

## API

Each collector follows the same contract / Cada collector sigue el mismo contrato:

```js
{ name: 'miterd' | 'dgeg' | 'plenergy' | 'dgt-ev' | 'bonarea' | 'andorra' | 'repsol' | 'ocm' | 'ballenoil' | 'miteco' | 'osm' | 'prixcarburants' | 'petroprix' | 'irve', country: 'ES' | 'PT' | 'AD' | 'FR', fetch(context) }
```

## Station contract / Contrato de estación

Every station returned by `fetch()` is normalized to the same shape regardless of source, which is what makes cross-source matching possible:

Cada estación devuelta por `fetch()` está normalizada con la misma forma independientemente de la fuente, lo que es lo que hace posible el cotejo entre fuentes:

```js
{
  source, country, sourceStationId,
  name, address, municipality, province, postalCode,
  schedule, services,
  location: { type: 'Point', coordinates: [lon, lat] },
  prices,
  lastUpdated,
}
```

## Matching stations across sources / Cotejar estaciones entre fuentes

The `matching` module compares normalized stations from different collectors (e.g. a MITERD station branded "PLENERGY" against the Plenergy collector's own stations) using **geographic proximity plus name/address similarity**, and returns a **0–100 confidence score**. It never touches the network or a database — it's a **pure function** over whatever stations you already fetched.

El módulo `matching` compara estaciones normalizadas de distintos collectors (p. ej. una estación de MITERD con rótulo "PLENERGY" frente a las propias estaciones del collector de Plenergy) usando **proximidad geográfica más similitud de nombre/dirección**, y devuelve una **confianza de 0 a 100**. No toca la red ni ninguna base de datos: es una **función pura** sobre las estaciones que ya hayas descargado.

```js
const { miterd, plenergy, matching } = require('@gasolinaradar/collectors');

const miterdStations = await miterd.createMiterdCollector({ logger }).fetch({ reportProgress });
const plenergyStations = await plenergy.createPlenergyCollector({ logger }).fetch({ reportProgress });

const { pairs, groups } = matching.matchStations([...miterdStations, ...plenergyStations]);
// groups: [{ stations: [miterdStation, plenergyStation], confidence: 92 }, ...]
```

If you designate a **primary source** (e.g. `miterd`, the government feed with all stations but only basic data), `enrichStations` fills the primary station's empty fields (`schedule`, `services`, `postalCode`, ...) using the matched secondary stations, **without ever overwriting a field the primary already has** — the primary source is configurable, so you can repoint it to a different collector later without changing your API code:

Si designas una **fuente primaria** (p. ej. `miterd`, la fuente del gobierno con todas las estaciones pero solo datos básicos), `enrichStations` rellena los campos vacíos de la estación primaria (`schedule`, `services`, `postalCode`, ...) usando las estaciones secundarias que hagan match, **sin sobrescribir nunca un campo que la primaria ya tenga** — la fuente primaria es configurable, así que puedes cambiarla por otro collector más adelante sin tocar el código de tu API:

```js
const enrichedStations = matching.enrichStations([...miterdStations, ...plenergyStations], {
  primarySource: 'miterd', // swap to another collector's `source` name later if needed
});
// one entry per miterd station, each with `sources` (which collectors contributed)
// and `matchConfidence` (undefined when no match was found)
```

Both **`minConfidence` (default 70)** and **`maxDistanceMeters` (default 500m)** are configurable via `options` on every function — see `src/matching.js` for the full set of tunables (**`weights`**, **`fillableFields`**).

Tanto **`minConfidence` (por defecto 70)** como **`maxDistanceMeters` (por defecto 500m)** son configurables vía `options` en todas las funciones — consulta `src/matching.js` para el conjunto completo de parámetros ajustables (**`weights`**, **`fillableFields`**).

## Testing / Tests

```bash
npm test
```

Runs the full suite with the built-in Node.js test runner (`node --test`).

Ejecuta la suite completa con el runner de tests integrado de Node.js (`node --test`).

## Ecosystem / Ecosistema

Each collector lives in **its own repository** and is published **independently to npm**. This package only declares them as dependencies and re-exports them. Adding a new collector means publishing it and adding it to the `dependencies` of this package (plus re-exporting it from `src/index.js`). Consumers do **not** need to change their dependency list.

Cada collector vive en **su propio repositorio** y se publica de forma **independiente en npm**. Este paquete solo los declara como dependencias y los re-exporta. Añadir un nuevo collector implica publicarlo y añadirlo a `dependencies` de este paquete (y re-exportarlo desde `src/index.js`). Los consumidores **no** necesitan cambiar su lista de dependencias.

### Included collectors / Collectors incluidos

| Export | Package | npm | Repo | Country / País |
| ------ | ------- | --- | ---- | -------------- |
| `miterd` | `@gasolinaradar/miterd-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/miterd-collector) | [repo](https://github.com/gasolinaradar/miterd-collector) | ES |
| `dgeg` | `@gasolinaradar/dgeg-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/dgeg-collector) | [repo](https://github.com/gasolinaradar/dgeg-collector) | PT |
| `plenergy` | `@gasolinaradar/plenergy-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/plenergy-collector) | [repo](https://github.com/gasolinaradar/plenergy-collector) | ES |
| `dgtEv` | `@gasolinaradar/dgt-ev-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/dgt-ev-collector) | [repo](https://github.com/gasolinaradar/dgt-ev-collector) | ES |
| `bonarea` | `@gasolinaradar/bonarea-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/bonarea-collector) | [repo](https://github.com/gasolinaradar/bonarea-collector) | ES |
| `andorra` | `@gasolinaradar/andorra-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/andorra-collector) | [repo](https://github.com/gasolinaradar/andorra-collector) | AD |
| `repsol` | `@gasolinaradar/repsol-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/repsol-collector) | [repo](https://github.com/gasolinaradar/repsol-collector) | ES |
| `ocm` | `@gasolinaradar/ocm-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/ocm-collector) | [repo](https://github.com/gasolinaradar/ocm-collector) | ES |
| `ballenoil` | `@gasolinaradar/ballenoil-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/ballenoil-collector) | [repo](https://github.com/gasolinaradar/ballenoil-collector) | ES |
| `miteco` | `@gasolinaradar/miteco-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/miteco-collector) | [repo](https://github.com/gasolinaradar/miteco-collector) | ES |
| `osm` | `@gasolinaradar/osm-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/osm-collector) | [repo](https://github.com/gasolinaradar/osm-collector) | ES |
| `prixcarburants` | `@gasolinaradar/prixcarburants-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/prixcarburants-collector) | [repo](https://github.com/gasolinaradar/prixcarburants-collector) | FR |
| `petroprix` | `@gasolinaradar/petroprix-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/petroprix-collector) | [repo](https://github.com/gasolinaradar/petroprix-collector) | ES |
| `irve` | `@gasolinaradar/irve-collector` | [npm](https://www.npmjs.com/package/@gasolinaradar/irve-collector) | [repo](https://github.com/gasolinaradar/irve-collector) | FR |

## Publishing / Publicación

Merge the pending PRs of the individual collectors, then publish everything from the latest `origin/main` in one go (collectors first, this aggregator last; versions already on npm are skipped):

Fusiona las PR pendientes de los collectors y publica todo de una vez desde el último `origin/main` (primero los collectors, este agregador al final; se omiten las versiones que ya están en npm):

```bash
npm login
npm run publish:all -- --dry-run
npm run publish:all
npm run publish:all -- --only miterd-collector,ocm-collector
```

Works the same from PowerShell, cmd or Linux/macOS shells (plain Node, no bash). Each repo is cloned fresh into a temp directory, so local checkouts are never touched. Bump each collector's `version` before merging, otherwise it is skipped.

Funciona igual desde PowerShell, cmd o Linux/macOS (Node puro, sin bash). Cada repo se clona en un directorio temporal, así que tus copias locales no se tocan. Sube la `version` de cada collector antes de fusionar, si no se omite.

## Legal / Legal

Each collector ships its own legal documents. Data belongs to the respective public administrations and is provided "as is".

Cada collector incluye sus propios documentos legales. Los datos pertenecen a las respectivas administraciones públicas y se proporcionan "tal cual".

## License / Licencia

MIT. See [LICENSE](./LICENSE). Individual collectors have their own `LICENSE`.

MIT. Consulta [LICENSE](./LICENSE). Cada collector individual tiene su propio `LICENSE`.
