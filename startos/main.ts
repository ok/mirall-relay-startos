import { T } from '@start9labs/start-sdk'
import { StoreShape, storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  adminPort,
  adminTokenFile,
  fetchReadyz,
  fetchStatus,
  nodeBin,
  prepareIdentityScript,
  relayMounts,
  relayPort,
  rosterFile,
  seedFile,
} from './utils'

type HealthResult = T.NamedHealthCheckResultKindInput

// Every knob upstream exposes has a MIRALL_RELAY_* equivalent, so the relay
// needs no arguments and no config file — just this environment.
function relayEnv(store: StoreShape | null): Record<string, string> {
  const env: Record<string, string> = {
    MIRALL_RELAY_SEED_FILE: seedFile,
    // Both belong on the volume with the seed: members.json holds every
    // member's seed and is the same class of secret, and a regenerated admin
    // token would silently invalidate the operator's copy.
    MIRALL_RELAY_ROSTER_FILE: rosterFile,
    MIRALL_RELAY_ADMIN_TOKEN_FILE: adminTokenFile,
    MIRALL_RELAY_ACCESS: store?.access ?? 'open',
    MIRALL_RELAY_PORT: `${relayPort}`,
    // Bound to all interfaces so the StartOS proxy can serve the status page;
    // health checks and actions still reach it on 127.0.0.1 from inside the
    // container. The status page has no auth of its own, and the operator
    // chooses which addresses serve it — see interfaces.ts. Upstream's
    // DNS-rebinding check stays off on a non-loopback bind by design, because a
    // proxy legitimately sets its own Host.
    MIRALL_RELAY_ADMIN_HOST: '0.0.0.0',
    MIRALL_RELAY_ADMIN_PORT: `${adminPort}`,
    MIRALL_RELAY_REGION: store?.region || 'unknown',
    MIRALL_RELAY_OPERATOR: store?.operator || 'unknown',
    MIRALL_RELAY_MAX_ACTIVE_LINKS: `${store?.maxActiveLinks ?? 2000}`,
    MIRALL_RELAY_MAX_SESSIONS_PER_KEY: `${store?.maxSessionsPerKey ?? 64}`,
    MIRALL_RELAY_MAX_LINK_RATE: store?.maxLinkRate || '4MiB',
    MIRALL_RELAY_MAX_LINK_BYTES: store?.maxLinkBytes || '512MB',
    MIRALL_RELAY_LOG_LEVEL: store?.logLevel || 'info',
  }
  // Left unset rather than empty: upstream validates these at startup and
  // refuses to boot on a malformed list.
  if (store?.assumeReachable) env.MIRALL_RELAY_ASSUME_REACHABLE = 'true'
  if (store?.allowlist) env.MIRALL_RELAY_ALLOWLIST = store.allowlist
  if (store?.banlist) env.MIRALL_RELAY_BANLIST = store.banlist
  return env
}

// A home line with a dynamic IP re-learns its public address for a few minutes
// after every reconnect, and a static-IP server never enters this state. About
// three times the one re-learn time observed; long enough that a daily
// reconnect is not an alarm, short enough that an address that never settles is.
const UNKNOWN_GRACE_MS = 10 * 60_000

let unknownSince: number | null = null

// /readyz's `state` is 'reachable' only when the relay is listening,
// bootstrapped, not firewalled AND has a stable public address — the condition
// that makes a relay useful.
async function checkReachability(): Promise<HealthResult> {
  try {
    const { ready, state, firewalled, probed } = await fetchReadyz()
    if (state !== 'unknown') unknownSince = null
    if (state === 'port-unstable') {
      return {
        result: 'failure',
        message: i18n(
          'Reachable, but its outbound port is being rewritten, so peers cannot connect to it directly. If you publish the relay through StartTunnel, set its Outbound Gateway to StartTunnel too. StartTunnel before 1.3.1 rewrites the port itself, so update it if it is behind. If none of this applies, restart the relay; if it stays red, see Limitations in the instructions.',
        ),
      }
    }
    if (state === 'unknown') {
      unknownSince ??= Date.now()
      return Date.now() - unknownSince < UNKNOWN_GRACE_MS
        ? {
            result: 'loading',
            // A clock rather than a spinner: nothing here is progressing, the
            // relay is waiting on other DHT nodes to report its address.
            waiting: true,
            message: i18n(
              'Re-learning its public address after a network change. This normally takes a few minutes.',
            ),
          }
        : {
            result: 'failure',
            message: i18n(
              'Its public address has not settled for over 10 minutes, so peers cannot connect to it directly. Check the Outbound Gateway and your internet connection; see Limitations in the instructions.',
            ),
          }
    }
    if (ready && firewalled === false) {
      // `firewalled: false` is forced by ASSUME_REACHABLE, so on its own it is
      // not evidence. Saying "peers can reach this relay" on an unprobed node
      // is the overstatement this check existed to avoid.
      return probed === false
        ? {
            result: 'success',
            message: i18n(
              'Running, but reachability was asserted rather than measured — "Assume Reachable" is on. Confirm it from another machine.',
            ),
          }
        : {
            result: 'success',
            message: i18n('Peers on the internet can reach this relay'),
          }
    }
    if (firewalled) {
      return {
        result: 'failure',
        message: i18n(
          'Peers cannot reach this relay. Switch on a Public address under Interfaces → Relay Endpoint: StartTunnel, with the Outbound Gateway set to StartTunnel too, or your router, with UDP 49737 forwarded to this server. See the instructions.',
        ),
      }
    }
    return {
      result: 'starting',
      message: i18n('Joining the DHT and probing reachability'),
    }
  } catch {
    return {
      result: 'starting',
      message: i18n('Waiting for the relay to answer'),
    }
  }
}

// An empty private relay is a state the operator chose, not a fault, so it is
// a success with the consequence spelled out rather than a red check.
async function checkAccess(): Promise<HealthResult> {
  try {
    const { access } = await fetchStatus()
    if (access.mode === 'invite') {
      const active = access.members?.active ?? 0
      return active === 0
        ? {
            result: 'success',
            message: i18n(
              'Private, with no members yet — nobody can connect. Add people on the Members Page.',
            ),
          }
        : {
            result: 'success',
            message: `${i18n('Private. Members who can connect:')} ${active}`,
          }
    }
    if (access.mode === 'allowlist') {
      return {
        result: 'success',
        message: i18n(
          'Restricted to the Static Keys list. Invited members are not admitted until Access is Private.',
        ),
      }
    }
    return {
      result: 'success',
      message: i18n('Public — anyone with the relay key can connect'),
    }
  } catch {
    return {
      result: 'starting',
      message: i18n('Waiting for the relay to answer'),
    }
  }
}

export const main = sdk.setupMain(async ({ effects }) => {
  const store = await storeJson.read((s) => s).const(effects)

  const relaySub = sdk.SubContainer.of(
    effects,
    { imageId: 'mirall-relay' },
    relayMounts,
    'mirall-relay-sub',
  )

  return (
    sdk.Daemons.of(effects)
      // The image runs as uid 65532 but a StartOS volume arrives owned by root,
      // so the relay could neither create its seed nor read one that came back
      // from a backup. Runs as root; the relay itself does not.
      .addOneshot('prepare-identity', {
        subcontainer: relaySub,
        exec: {
          command: [nodeBin, '-e', prepareIdentityScript],
          user: 'root',
        },
        requires: [],
      })
      .addDaemon('relay', {
        subcontainer: relaySub,
        exec: {
          command: sdk.useEntrypoint(),
          env: relayEnv(store),
        },
        ready: {
          display: i18n('Relay'),
          fn: () =>
            sdk.healthCheck.checkPortListening(effects, relayPort, {
              successMessage: i18n('The relay is listening'),
              errorMessage: i18n('The relay is not listening'),
            }),
        },
        requires: ['prepare-identity'],
      })
      .addHealthCheck('reachability', {
        ready: {
          display: i18n('Internet Reachability'),
          fn: checkReachability,
          // The default trigger re-polls a failing check every second and logs
          // each failure. Firewalled is a state that lasts minutes or hours, so
          // that buried the relay's own log lines under one per second.
          trigger: sdk.trigger.statusTrigger(30_000, {
            starting: 2_000,
            failure: 30_000,
          }),
          // HyperDHT takes a while to bootstrap and have its address confirmed
          // by other nodes; a red flash before that means nothing.
          gracePeriod: 120_000,
        },
        requires: ['relay'],
      })
      .addHealthCheck('access', {
        ready: {
          display: i18n('Access'),
          fn: checkAccess,
        },
        requires: ['relay'],
      })
  )
})
