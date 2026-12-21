import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  // <upstream version>:<package revision>
  // Upstream 0.4.3: blind-relay 1.6.3 stops a stray datagram for a bridged
  // stream from crashing the relay, and hyperdht moves to 6.36.0.
  version: '0.4.3:0',
  releaseNotes: {
    en_US:
      '**0.4.3:0**: fixes a crash. A single stray network packet aimed at a connection the relay was bridging could stop the relay and drop every connection on it; it is now ignored. The relay also moves to the networking library version current Mirall apps use. No settings change. Updating is recommended.',
    es_ES:
      '**0.4.3:0**: corrige un fallo. Un solo paquete de red perdido, dirigido a una conexión que el relé estaba puenteando, podía detener el relé y cortar todas sus conexiones; ahora se ignora. El relé pasa además a la versión de la biblioteca de red que usan las aplicaciones Mirall actuales. No cambia ningún ajuste. Se recomienda actualizar.',
    de_DE:
      '**0.4.3:0**: behebt einen Absturz. Ein einzelnes verirrtes Netzwerkpaket an eine Verbindung, die das Relay gerade überbrückte, konnte das Relay beenden und alle seine Verbindungen trennen; es wird jetzt ignoriert. Außerdem wechselt das Relay auf die Version der Netzwerkbibliothek, die aktuelle Mirall-Apps verwenden. Keine Einstellung ändert sich. Das Update wird empfohlen.',
    pl_PL:
      '**0.4.3:0**: naprawia awarię. Pojedynczy zabłąkany pakiet sieciowy skierowany do połączenia, które przekaźnik właśnie mostkował, mógł zatrzymać przekaźnik i zerwać wszystkie jego połączenia; teraz jest ignorowany. Przekaźnik przechodzi też na wersję biblioteki sieciowej, której używają aktualne aplikacje Mirall. Żadne ustawienie się nie zmienia. Aktualizacja jest zalecana.',
    fr_FR:
      '**0.4.3:0** : corrige un plantage. Un seul paquet réseau égaré, adressé à une connexion que le relais était en train de relayer, pouvait arrêter le relais et couper toutes ses connexions ; il est désormais ignoré. Le relais passe aussi à la version de la bibliothèque réseau utilisée par les applications Mirall actuelles. Aucun réglage ne change. La mise à jour est recommandée.',
  },
  migrations: {
    // Nothing to migrate. 0.4.3 changes no stored state; `access` in store.json
    // still defaults to 'open' for an install coming from before 0.4.0.
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
