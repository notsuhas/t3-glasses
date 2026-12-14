import AppIntents

struct TriggerShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: TalkIntent(),
      phrases: ["Talk to \(.applicationName)", "Ask \(.applicationName)"],
      shortTitle: "Talk",
      systemImageName: "mic"
    )

    AppShortcut(
      intent: LookIntent(),
      phrases: ["Look with \(.applicationName)", "Ask \(.applicationName) about this"],
      shortTitle: "Look",
      systemImageName: "eye"
    )

    AppShortcut(
      intent: StopSpeakingIntent(),
      phrases: ["Stop \(.applicationName) speaking", "Quiet \(.applicationName)"],
      shortTitle: "Stop Speaking",
      systemImageName: "speaker.slash"
    )

    AppShortcut(
      intent: CancelRunIntent(),
      phrases: ["Cancel last \(.applicationName) run", "Cancel \(.applicationName)"],
      shortTitle: "Cancel Last Run",
      systemImageName: "xmark.circle"
    )
  }
}
