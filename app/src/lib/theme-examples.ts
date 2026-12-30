export const themeCommand = 'bunx shadcn@latest add https://kit.krafted.dev/r/theme.json'

export const themeOverrides = `:root {
  color-scheme: light dark;
  --accent: #8b80ff;
  --radius-md: 10px;
}

.workspace {
  --tabs-active: light-dark(#f2f1ff, #25213a);
  --tabs-underline: var(--accent);
}`
