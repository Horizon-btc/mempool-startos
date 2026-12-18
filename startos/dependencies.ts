import { autoconfig } from 'knots-startos/startos/actions/config/autoconfig'
import { configJson } from './file-models/mempool-config.json'
import { i18n } from './i18n'
import {
  bitcoindDescription,
  clnDescription,
  electrsDescription,
  fulcrumDescription,
  lndDescription,
} from './manifest/i18n'
import { sdk } from './sdk'

const bitcoind = sdk.Dependency.required('bitcoind', {
  description: bitcoindDescription,
  metadata: {
    title: 'Bitcoin Knots',
    icon: 'https://raw.githubusercontent.com/horizon-btc/knots-startos/e46e25d7234b4a1b709a260b75e40e091b4a4e5c/dep-icon.svg',
  },
  kind: 'running',
  versionRange: '>=#knots:29.4.1:7',
  healthChecks: ['bitcoind', 'sync-progress'],
}).withInit(async (effects) => {
  const requiredConfig = { prune: 0, txindex: true }
  await sdk.action.createTask(effects, 'bitcoind', autoconfig, 'critical', {
    input: { kind: 'partial', accept: [requiredConfig], set: requiredConfig },
    when: { condition: 'input-not-matches', once: false },
    reason: i18n('Mempool requires an archival node and transaction indexing'),
  })
})

const electrs = sdk.Dependency.optional('electrs', {
  description: electrsDescription,
  metadata: {
    title: 'Electrs',
    icon: 'https://raw.githubusercontent.com/Start9Labs/electrs-startos/refs/heads/master/icon.svg',
  },
  kind: 'running',
  versionRange: '>=0.11.1:3',
  healthChecks: ['electrs', 'sync'],
  enabled: async ({ effects }) =>
    (await configJson.read((c) => c.ELECTRUM.HOST).const(effects)) ===
    'electrs.startos',
})

const fulcrum = sdk.Dependency.optional('fulcrum', {
  description: fulcrumDescription,
  metadata: {
    title: 'Fulcrum',
    icon: 'https://raw.githubusercontent.com/Start9Labs/fulcrum-startos/master/icon.png',
  },
  kind: 'running',
  versionRange: '>=#blake:2.1.2:0',
  healthChecks: ['primary', 'sync-progress'],
  enabled: async ({ effects }) =>
    (await configJson.read((c) => c.ELECTRUM.HOST).const(effects)) ===
    'fulcrum.startos',
})

const cln = sdk.Dependency.optional('c-lightning', {
  description: clnDescription,
  metadata: {
    title: 'Core Lightning',
    icon: 'https://raw.githubusercontent.com/Start9Labs/cln-startos/refs/heads/master/icon.svg',
  },
  kind: 'running',
  versionRange: '>=25.12.1:8',
  healthChecks: ['lightningd', 'check-synced'],
  enabled: async ({ effects }) =>
    !!(await configJson
      .read((c) => c.LIGHTNING.ENABLED && c.LIGHTNING.BACKEND === 'cln')
      .const(effects)),
})

const lnd = sdk.Dependency.optional('lnd', {
  description: lndDescription,
  metadata: {
    title: 'LND',
    icon: 'https://raw.githubusercontent.com/Start9Labs/lnd-startos/refs/heads/master/icon.svg',
  },
  kind: 'running',
  versionRange: '>=0.20.1-beta:2',
  healthChecks: ['lnd', 'sync-progress'],
  enabled: async ({ effects }) =>
    !!(await configJson
      .read((c) => c.LIGHTNING.ENABLED && c.LIGHTNING.BACKEND === 'lnd')
      .const(effects)),
})

export const dependencies = sdk.Dependencies.of()
  .addDependency(bitcoind)
  .addDependency(electrs)
  .addDependency(fulcrum)
  .addDependency(cln)
  .addDependency(lnd)
