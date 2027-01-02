# Kit

Accessible agent UI for React, Vue, Solid, Lit, Svelte and Remix 3. [Showcase](https://kit.krafted.dev) · [Button](https://kit.krafted.dev/docs/button) · [Menu](https://kit.krafted.dev/docs/menu) · [SelectionGroup](https://kit.krafted.dev/docs/selection-group) · [Shimmer](https://kit.krafted.dev/docs/shimmer) · [Table](https://kit.krafted.dev/docs/table) · [Tabs](https://kit.krafted.dev/docs/tabs) · [Truncate](https://kit.krafted.dev/docs/truncate) · [TurnTrail](https://kit.krafted.dev/docs/turn-trail) · [Composer docs](https://kit.krafted.dev/docs/composer)

## Install all components

Run this command in a project with shadcn configured.

```sh
bunx shadcn@latest add https://kit.krafted.dev/r/all-react.json
```

Replace `react` with `vue`, `solid`, `lit`, `svelte` or `remix`. This installs all components for that framework. Utilities are available separately.

## Theme

All six frameworks share [theme.css](packages/core/theme.css). Each registry install includes the same file at `components/theme.css`. Manual downloads include it alongside the component folders. Reuse the existing file when adding components.

To install the defaults on their own, run `bunx shadcn@latest add https://kit.krafted.dev/r/theme.json` and import the installed stylesheet once. Set `color-scheme: light dark` on the root to follow the system. Unlayered overrides on the root or a container take precedence over the `kit.theme` layer. See the [theme reference](https://kit.krafted.dev/docs/theme) for examples.

## Develop

Use Bun 1.5 and Node 22.12 or newer. Run `bun fmt`, `bun lint` and `bun check` directly. Bun reads formatting and lint rules from `bunfig.toml` and follows the project references in `tsconfig.json`. The root install uses the project-local prek binary to install Git hooks.

```sh
bun install --frozen-lockfile
bunx playwright install chromium webkit
bun dev
```

| Command                      | Purpose                                                                                  |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| `bun fmt`                    | Format authored files                                                                    |
| `bun lint`                   | Check complexity and size limits with Bun                                                |
| `bun check`                  | Type-check TypeScript sources and the docs                                               |
| `bun run check:svelte`       | Type-check Svelte templates and scripts                                                  |
| `bun run test`               | Run Vitest and Chromium interaction and axe checks                                       |
| `bun run fuzz`               | Exercise native framework fixtures in headless Chromium with Bombadil                    |
| `bun registry`               | Generate shadcn items in app/public/r                                                    |
| `bun run previews`           | Refresh the framework preview modules after editing component sources during development |
| `bun run test:visual`        | Compare all six built previews in Chromium                                               |
| `bun run test:visual:webkit` | Run the same visual comparisons in WebKit                                                |
| `bun run test:previews`      | Check the built docs examples in Chromium across all six frameworks                      |
| `bun run build`              | Generate registry and prerender TanStack Start into app/dist/client                      |

## Browser checks

Run `bun run test` for the shared component contracts and registry checks. Each adapter mounts real components using its own runtime. The registry checks compare component inventories and resolve imports against each install and its declared dependencies.

Run `bun run fuzz` to exercise all 29 components in React, Vue, Solid, Lit, Svelte and Remix. Install Chromium with `bunx playwright install chromium` if needed. The runner builds each framework’s native fixtures and serves them on a temporary loopback server.

Each browser run starts with a guided pass that opens the menus and lightbox, inserts a suggestion token, navigates controls, and checks rendered text and accessibility state. Bombadil then explores random interactions and checks for browser errors, disabled selections, mismatched tabs and panels, and other invalid states. The runner compares coverage with each framework’s component directories and fails if any component was skipped. When adding a component, mount it in the framework fixtures and verify its behavior in `scripts/browser/exercise.ts` before marking it covered.

The default is 30 seconds per framework. Set `FUZZ_SECONDS=120 bun run fuzz` for a longer pass. A failure exits nonzero after the remaining frameworks run. Inspect a retained trace with `bunx bombadil browser inspect .tools/bombadil/<run>/<framework>/run-0.bin`, substituting the failing trace path. Successful traces are removed.

## Primitives

[Dialog](https://kit.krafted.dev/docs/dialog) uses a native modal with a bottom sheet at 640px and below. Compose a trigger, content, title, optional description and close button. Set `presentation` to `sheet` or `modal` to override the responsive layout. Set `closeOnOutsideClick` to false to ignore backdrop clicks.

[Field](https://kit.krafted.dev/docs/field) styles native labels, inputs, selects and textareas. Bind form state and constraints directly to the controls. Use one Field per input or one per related group of choices.

[Accordion](https://kit.krafted.dev/docs/accordion) groups native disclosures. Use `Accordion.Item` with a `label` and panel content. Set `mode="multiple"` on the root to keep several sections open.

[Questionnaire](https://kit.krafted.dev/docs/questionnaire) supports single and multiple choices, freeform answers and embedding inside Composer.Addon. [Context menu](https://kit.krafted.dev/docs/context-menu) reuses Menu actions and supports right-drag selection. [Glass](https://kit.krafted.dev/docs/glass) provides their shared translucent surface.

For native Remix 3 components, set `jsxImportSource` to `remix/component` and use a client entry for interactive UI. Select Remix in the docs for examples and registry URLs.

[Segmented control](https://kit.krafted.dev/docs/segmented-control) groups mutually exclusive choices. Compose `SegmentedControl.Root` with `SegmentedControl.Item` and use `value` or `defaultValue`.

[Command](https://kit.krafted.dev/docs/command) supports nested menus, ranked fuzzy matches and async search. It includes [Badge](https://kit.krafted.dev/docs/badge) for counts and statuses and [Kbd](https://kit.krafted.dev/docs/kbd) for keyboard shortcuts. Both are available separately in each framework.

Import Button and Menu from `@kit/<framework>/button` and `@kit/<framework>/menu`. Button defaults to primary, rectangle and md. Pass `href` to render an anchor. Menu uses native popovers and supports keyboard selection, disabled items and radio choices. Menu.Trigger uses Button’s variant, size and shape. Place an SVG or Menu.Icon inside any item to align the whole menu to an icon column. Use intent="destructive" for destructive actions.

[Confirm action](https://kit.krafted.dev/docs/confirm-action) gates an existing click handler behind a second click within 3 seconds or an 800 ms hold. [Action feedback](https://kit.krafted.dev/docs/action-feedback) updates text and icons together as an operation starts, succeeds or fails. Both utilities work across frameworks and have configurable timings. Install them individually from `/r/confirm-action.json` and `/r/action-feedback.json` on kit.krafted.dev.

Crossfade blends successive text values over 220ms by default. Set `duration` in milliseconds or use zero for instant updates.

Shimmer moves one highlight across text at 120 pixels per second by default. Set `speed` to change the rate or zero to stop. Wrap Truncate inside Shimmer to highlight the visible label during a marquee.

Set `variant="underline"` on Tabs.Root for an animated selection indicator. Compose a leading SVG, Tabs.Trigger and Tabs.Badge in Tabs.Item. Tabs supports horizontal and vertical lists, Truncate labels, optional previews and close controls. Set scrollMode="hover" to scroll at the edges. The default shows scroll buttons.

SelectionGroup opens a floating toolbar for text selected inside its Root. Place Toolbar alongside the selectable text and pass an `onClick` handler to each Action to receive the selected text. Use `side` and `align` on Toolbar to position it. Alt+F10 focuses the actions, arrow keys move between them and Escape dismisses the toolbar. The install includes Button.

TurnTrail pairs each Segment’s value with a chat element’s `data-turn-id`. Place Root alongside the chat in a positioned wrapper, set `viewportId` to the scrollable chat’s ID and handle `onTurnSelect` to jump. Pass `side` and `align` to choose the edge and position. The neutral highlights use `--trail-active` independently of Composer’s accent.

Edit the shared StyleX sources in `packages/core/components/{button,menu,selection-group,shimmer,tabs,truncate,turn-trail}`. Run `bun styles` to regenerate the class maps and CSS. The registry ships the compiled styles so consumers do not need a StyleX build plugin. The Composer demo uses Button for attachments, Menu for model selection and Truncate for the message queue.

Manual installation provides editable source for each framework at `/r/<component>-<framework>.zip`. Extract the folders into `components/` and configure [StyleX](https://stylexjs.com/docs/learn/installation/) once. Composer uses plain CSS for layout and shares the Glass surface with Command and Menu. The registry command includes compiled styles for projects without StyleX.

## Composer

Each framework exports its own Composer from `@kit/<framework>/composer` within the workspace.
Compose `Composer.Root` with an optional `Composer.Addon`, then `Composer.Box` containing `Composer.Input` and `Composer.Toolbar`. Place `Composer.Action` after your toolbar controls. Vue uses a named export from `composer.ts`. Lit registers custom elements on import. See [the Lit guide](packages/lit/README.md).

Set `size="compact"` on Root for a 48px pill that grows with typed or wrapped lines. Lit accepts the same attribute on `<kit-composer>`. The field scrolls after eight lines. Align the form to the bottom of its container to keep the action anchored. Addon transitions and field resizing respect reduced motion.

During a turn, supply `onStop` on Root (in Lit set `working` and listen for `stop`) and set the theme’s `--accent` color. Pass `glow={false}` on Root to disable the effect. The four-second border loop respects reduced motion. Clear the callback when the agent finishes.

The core package owns the stylesheet, layout measurements and keyboard handling. The example queue, model selection and local file picker in the React showcase are demo controls. Connect your own agent through form submission and the stop callback.

## Registry

With a configured components.json, run the following command in a React app.

```sh
bunx shadcn@latest add https://kit.krafted.dev/r/composer-react.json
```

Replace `composer` with `button`, `menu`, `selection-group`, `shimmer`, `tabs`, `truncate` or `turn-trail` to install a primitive. Replace react with vue, solid, lit, svelte or remix to select a different implementation. The item copies source, CSS, keyboard handling and layout helpers into your configured components directory.

## Contributing

See [AGENTS.md](AGENTS.md). Pre-commit runs `bun fmt`, `bun lint` and `bun check` across the workspace. If formatting changes files, review and stage those changes before retrying the commit. Pre-push runs `bun run test`, including Chromium browser tests. The commit-msg hook and GitHub pull request title check share the validator in scripts/title.ts.

The [Vercel skills](https://github.com/vercel-labs/agent-skills) are managed by skills.sh. Codex and Cursor read `.agents/skills/` directly. Claude Code uses per-skill symlinks in `.claude/skills/`. Restore them from `skills-lock.json` with `bunx skills install --frozen-lockfile -a codex claude-code cursor`.

The hook configuration lives in `prek.toml`. Run `bun run prek validate-config prek.toml` to validate it or `bun run prepare` to reinstall the hooks.

### Visual parity

After `bun run build`, run `bun run test:visual` and `bun run test:visual:webkit`.
Pass component names to either command to narrow the run, for example
`bun run test:visual:webkit composer tabs`. Both compare each framework with React
in the same browser, with motion disabled, at 1440px (dark) and 390px (light).

The suite covers all 29 default previews and individual settings, including disabled
and loading states. It also exercises keyboard focus, hover, open overlays, selection,
editing, filtering, reordering, and attachment removal where applicable. Badge and
Kbd are static. Open panels get a separate capture to include content outside the
example. The runner writes mismatches to `.tools/visual/<browser>/`. These checks
do not catch shared regressions that affect all frameworks equally.
