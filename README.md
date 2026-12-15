# T3 Glasses

> Unofficial. Not affiliated with T3 or Meta.

Talk to your coding agents through Meta Ray-Ban glasses. Say what you want, hear "On it", and carry on. T3 Glasses tells you in your ear when the work is done or needs you.

It's a phone app (Expo, iOS 26+) that pairs with your own [T3 Code](https://github.com/pingdotgg/t3code) server. T3 runs the agents, whether that's Claude Code, Codex, OpenCode or another provider it supports. The app adds the glasses: mic, camera, buttons, wake word and voice. Every glasses conversation is a normal T3 thread, so you can pick it up later in T3's own UI.

## How it works

- **Start a turn** with the wake word ("Hey Jarvis" by default), the glasses capture button, or "Hey Meta, start T3 Glasses".
- **Dispatch and report back.** Requests go to a T3 thread and run in the background. Follow-ups within 10 minutes continue the same thread; talking while it runs steers it.
- **Approvals** come to the phone. Full access is switched on in the app, never by voice.
- **Look at this.** Ask it to look and it attaches one frame from the glasses camera.
- **Your choice of engines.** On-device, Whisper or T3 server speech-to-text; system, Kokoro or T3 server voices; openWakeWord or phrase wake words; live conversation through OpenAI Realtime or Gemini Live; quick spoken answers from your own OpenAI-compatible model. Everything is a setting.

There's no T3 Glasses server and no account. The app talks only to the T3 server you pair it with.

## Status

Early. Built and tested on iOS with Ray-Ban Meta glasses. Android code is written alongside iOS but hasn't been run on a device. Meta's button, voice and launch features need the glasses in Developer Mode.

## Get started

You need a Mac with Xcode, [Bun](https://bun.sh), a T3 Code server your phone can reach, and an Apple developer account to install on your phone. [docs/SETUP.md](docs/SETUP.md) walks through all of it, including pairing and Meta's Developer Mode.

```sh
bun install
cp apps/mobile/local.config.example.json apps/mobile/local.config.json  # then fill it in
cd apps/mobile && bunx expo prebuild && bunx expo run:ios --device
```

No glasses? Turn on **Settings → Glasses → Use mock glasses** to try the controls.

## Docs

- [docs/SETUP.md](docs/SETUP.md): tools, T3 pairing, Meta keys, local config, build
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the pieces fit, decisions and risks
- [docs/CONTEXT.md](docs/CONTEXT.md): terms used in code and docs
- [CONTRIBUTING.md](CONTRIBUTING.md): checks, code style, commits

## Name

The app name lives in [`packages/core/src/brand/brand.json`](packages/core/src/brand/brand.json). Change it there and the app, store names and UI follow. The assistant's name and wake phrase are separate in-app settings.

## Credits

- Glasses 3D model: ["Ray-Ban Meta Smart Glasses 3D Model"](https://sketchfab.com/3d-models/ray-ban-meta-smart-glasses-3d-model-4da6290830774000bdab675a5663d666) by mminharali, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Converted to USDZ.
- Glasses access uses Meta's [Wearables Device Access Toolkit](https://github.com/facebook/meta-wearables-dat-ios), fetched at build time under Meta's own license.
- T3 and T3 Code belong to their owners. Ray-Ban and Meta are trademarks of their owners.

## License

[MIT](LICENSE), except the bundled glasses model (CC BY 4.0, above).
