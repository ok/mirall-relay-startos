import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  // <upstream version>:<package revision>
  version: '0.4.6:0',
  releaseNotes: {
    en_US:
      '**0.4.6**: security and reliability fixes from upstream 0.4.4 to 0.4.6. The relay no longer connects to a third party on a client’s behalf. A member removed while connecting is turned away, and the connection limits can no longer be bypassed. Filling the relay with unfinished pairings no longer locks other clients out. The relay refuses to start if its port is taken instead of moving to another one, and it stops faster. No settings change.',
    es_ES:
      '**0.4.6**: correcciones de seguridad y fiabilidad de las versiones 0.4.4 a 0.4.6 del relé. El relé ya no se conecta a terceros en nombre de un cliente. Un miembro eliminado mientras se conecta es rechazado, y los límites de conexión ya no se pueden eludir. Llenar el relé de emparejamientos sin terminar ya no deja fuera a los demás clientes. El relé se niega a arrancar si su puerto está ocupado en lugar de pasar a otro, y se detiene más rápido. Los ajustes no cambian.',
    de_DE:
      '**0.4.6**: Sicherheits- und Zuverlässigkeitskorrekturen aus den Relay-Versionen 0.4.4 bis 0.4.6. Das Relay verbindet sich nicht mehr im Auftrag eines Clients mit Dritten. Ein Mitglied, das während des Verbindungsaufbaus entfernt wird, wird abgewiesen, und die Verbindungslimits lassen sich nicht mehr umgehen. Wer das Relay mit unvollständigen Kopplungen füllt, sperrt andere Clients nicht mehr aus. Das Relay startet nicht, wenn sein Port belegt ist, statt auf einen anderen auszuweichen, und es stoppt schneller. Die Einstellungen bleiben unverändert.',
    pl_PL:
      '**0.4.6**: poprawki bezpieczeństwa i niezawodności z wersji przekaźnika od 0.4.4 do 0.4.6. Przekaźnik nie łączy się już z osobami trzecimi w imieniu klienta. Członek usunięty w trakcie łączenia jest odrzucany, a limitów połączeń nie da się już obejść. Zapełnienie przekaźnika niedokończonymi parowaniami nie blokuje już innych klientów. Przekaźnik nie uruchamia się, gdy jego port jest zajęty, zamiast przechodzić na inny, i szybciej się zatrzymuje. Ustawienia pozostają bez zmian.',
    fr_FR:
      '**0.4.6** : correctifs de sécurité et de fiabilité des versions 0.4.4 à 0.4.6 du relais. Le relais ne se connecte plus à un tiers pour le compte d’un client. Un membre retiré pendant sa connexion est refusé, et les limites de connexion ne peuvent plus être contournées. Remplir le relais d’appairages inachevés ne bloque plus les autres clients. Le relais refuse de démarrer si son port est occupé au lieu d’en prendre un autre, et il s’arrête plus vite. Les réglages ne changent pas.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
