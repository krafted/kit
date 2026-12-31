# Kit

Read [vercel-react-best-practices](.agents/skills/vercel-react-best-practices/SKILL.md) and
[vercel-composition-patterns](.agents/skills/vercel-composition-patterns/SKILL.md) before editing components.
Apply composition, state ownership and performance principles across React, Lit, Solid, Vue and Svelte.
Use idiomatic slots, templates and children. Keep framework-specific hooks in their framework.

- Put components in `components/<name>`. Nested components belong in a local `components/` directory. Put utilities, hooks and helpers in `lib/`.
- Keep styles and keyboard behavior in the core package. Ship the same CSS to all five targets. Update the registry and docs alongside the component.
- Expose accessible names, descriptions, keyboard interaction and replaceable icons. Preserve native form semantics and test focus and disabled states.
- Limit functions to 50 lines, files to 500 lines and cyclomatic complexity to 3. Keep generated artifacts and upstream skills intact.
- Colocate Vitest unit tests and Vitest Browser Mode component tests. Run `bun fmt`, `bun lint`, `bun check`, `bun run test` and `bun run build`.
- Use Conventional Commits for commits and PR titles. Keep the prek commit-msg hook and GitHub PR check on the shared validator. Example: `feat(composer): add attachment controls`.
- Use sentence case throughout the site, including navigation, headings, controls and example labels. Preserve proper names, acronyms and code identifiers.
- Commit and push the changes at each completed checkpoint.
