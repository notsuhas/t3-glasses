import MWDATCore

func cancelTokens(_ tokens: [any AnyListenerToken]) {
  guard !tokens.isEmpty else { return }

  Task {
    for token in tokens {
      await token.cancel()
    }
  }
}
