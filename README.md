# opencode-wakelock

Keep your machine awake **only while an OpenCode agent is actually working**. When the agent finishes, normal sleep resumes.

## Requirements

- macOS
- OpenCode v2.4 or newer

## Install

```sh
opencode plugin add github:melkady/opencode-wakelock
```

Or add it to your global config (`~/.config/opencode/opencode.jsonc`):

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["opencode-wakelock"],
}
```

Config changes apply live; no restart needed.

## Notes

- Closing the lid on battery still sleeps the Mac. That is a hardware behavior no userspace process can override.
- The plugin keeps the machine awake; it does not unlock it. Your screen lock and screensaver still work.

## Disable

```sh
opencode plugin remove opencode-wakelock
```

or add `"-opencode.wakelock"` to the `plugins` array.

## Development

```sh
bun install
bun run format
bun run typecheck
```

To try the local checkout, create an `opencode.jsonc` in a scratch project with:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["/absolute/path/to/opencode-wakelock"],
}
```

Then start a run and check the assertion:

```sh
pmset -g assertions | grep -i caffeinate
```

## License

MIT
