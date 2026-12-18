import { setupManifest } from '@start9labs/start-sdk'
import { alertUpdate, long, short } from './i18n'

export const manifest = setupManifest({
  id: 'mempool',
  title: 'Mempool Guide',
  license: 'AGPL',
  packageRepo: 'https://github.com/retropex/mempool-startos',
  upstreamRepo: 'https://github.com/mempool/mempool',
  marketingUrl: 'https://mempool.guide',
  donationUrl: null,
  description: { short, long },
  volumes: ['main', 'cache', 'db', 'config'],
  images: {
    frontend: {
      source: {
        dockerTag: 'ghcr.io/horizon-btc/mempoolfrontend:v3.4-beta10-1',
      },
      arch: ['x86_64', 'aarch64'],
    },
    backend: {
      source: {
        dockerTag: 'ghcr.io/horizon-btc/mempoolbackend:v3.4-beta10-1',
      },
      arch: ['x86_64', 'aarch64'],
    },
    mariadb: {
      source: {
        dockerTag: 'mariadb:10.4.32',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
  preDownloadAlert: {
    message: alertUpdate,
    when: { sourceVersion: '*' },
  },
})
