import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  // <upstream version>:<package revision>
  version: '0.4.3:1',
  releaseNotes: {
    en_US:
      '**0.4.3:1**: rebuilt on the current StartOS SDK, and now requires StartOS 0.4.3 or later. The relay’s port is forwarded for UDP only, the one protocol it uses. The relay itself and its settings are unchanged.',
    es_ES:
      '**0.4.3:1**: reconstruido con el SDK actual de StartOS; ahora requiere StartOS 0.4.3 o posterior. El puerto del relé se reenvía solo para UDP, el único protocolo que utiliza. El relé y sus ajustes no cambian.',
    de_DE:
      '**0.4.3:1**: neu gebaut mit dem aktuellen StartOS-SDK; erfordert jetzt StartOS 0.4.3 oder neuer. Der Port des Relays wird nur noch für UDP weitergeleitet, das einzige Protokoll, das es verwendet. Das Relay selbst und seine Einstellungen bleiben unverändert.',
    pl_PL:
      '**0.4.3:1**: przebudowany na aktualnym SDK StartOS; wymaga teraz StartOS 0.4.3 lub nowszego. Port przekaźnika jest przekierowywany tylko dla UDP, jedynego protokołu, którego używa. Sam przekaźnik i jego ustawienia pozostają bez zmian.',
    fr_FR:
      '**0.4.3:1** : reconstruit avec le SDK StartOS actuel ; nécessite désormais StartOS 0.4.3 ou plus récent. Le port du relais n’est plus redirigé que pour UDP, le seul protocole qu’il utilise. Le relais lui-même et ses réglages ne changent pas.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
