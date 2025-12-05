# Home task

- Auto-detect active meetings on Windows (initial targets: Google Meet in browsers, Zoom desktop, Microsoft Teams desktop) and toggle the timer automatically when a meeting is in progress; architecture stays extendable for more providers.
- Start timer within ~2–3 seconds of detecting a meeting join (window title/process check for Zoom/Teams; tab/title/URL heuristics for Meet) and keep it running while the meeting stays active.
- Stop timer within ~2–3 seconds of detecting the meeting has ended (window closed/left or tab no longer matches meeting heuristics); timer state persists only while the app is open.
- Run fully self-contained on a fresh machine: no external CLI tools or preinstalled binaries required; any detection helpers are bundled with the app installer.
- Avoid false positives by combining signals (process name + window title for Zoom/Teams; tab URL + “Meet” title patterns for Google Meet) and allow easy addition of new signal adapters.
- Respect always-on-top bar behavior when auto-started; manual start/stop still works and overrides auto-state if needed.