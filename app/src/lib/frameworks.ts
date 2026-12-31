// Full-color framework artwork from https://github.com/gilbarbara/logos
const jsx = `import { Composer } from "@/components/composer/composer"

export function Chat(props: { onStop?: () => void }) {
  return (
    <Composer.Root
      size="default"
      glow={true}
      onStop={props.onStop}
      onSubmit={event => {
        event.preventDefault()
        console.log(new FormData(event.currentTarget).get("message"))
      }}
    >
      <Composer.Box>
        <Composer.Input aria-label="Prompt" />
        <Composer.Toolbar>
          <Composer.Action />
        </Composer.Toolbar>
      </Composer.Box>
    </Composer.Root>
  )
}`
const vueExample = `<script setup lang="ts">
import { Composer } from "@/components/composer/composer"

defineProps<{ onStop?: () => void }>()
function send(event: SubmitEvent) {
  const form = event.currentTarget as HTMLFormElement
  console.log(new FormData(form).get("message"))
}
</script>

<template>
  <Composer.Root size="default" :glow="true" :on-stop="onStop" @submit.prevent="send">
    <Composer.Box>
      <Composer.Input aria-label="Prompt" />
      <Composer.Toolbar>
        <Composer.Action />
      </Composer.Toolbar>
    </Composer.Box>
  </Composer.Root>
</template>`
const litExample = `import { html, LitElement } from "lit"
import "@/components/composer/composer"

class ChatComposer extends LitElement {
  static properties = { working: { state: true } }
  declare working: boolean

  createRenderRoot() { return this }

  send(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(event.target as HTMLFormElement)
    console.log(data.get("message"))
    this.working = true
  }

  render() {
    return html\`
      <kit-composer size="default" .glow=\${true}
        ?working=\${this.working} @submit=\${this.send}
        @stop=\${() => this.working = false}>
        <kit-composer-box>
          <kit-composer-input label="Prompt"></kit-composer-input>
          <kit-composer-toolbar>
            <kit-composer-action></kit-composer-action>
          </kit-composer-toolbar>
        </kit-composer-box>
      </kit-composer>
    \`
  }
}

customElements.define("chat-composer", ChatComposer)`
const svelteExample = `<script lang="ts">
import { Composer } from "@/components/composer/composer"

let { onStop }: { onStop?: () => void } = $props()
function send(event: SubmitEvent) {
  event.preventDefault()
  const form = event.currentTarget as HTMLFormElement
  console.log(new FormData(form).get("message"))
}
</script>

<Composer.Root size="default" glow={true} {onStop} onsubmit={send}>
  <Composer.Box>
    <Composer.Input aria-label="Prompt" />
    <Composer.Toolbar>
      <Composer.Action />
    </Composer.Toolbar>
  </Composer.Box>
</Composer.Root>`
const remixExample = `import { on, type Handle } from "remix/component"
import { Composer } from "@/components/composer/composer"

export function Chat(h: Handle<{ onStop?: () => void }>) {
  return () => (
    <Composer.Root
      size="default"
      glow={true}
      onStop={h.props.onStop}
      mix={on("submit", event => {
        event.preventDefault()
        console.log(new FormData(event.currentTarget).get("message"))
      })}
    >
      <Composer.Box>
        <Composer.Input aria-label="Prompt" />
        <Composer.Toolbar>
          <Composer.Action />
        </Composer.Toolbar>
      </Composer.Box>
    </Composer.Root>
  )
}`
export const frameworks = [
  { id: 'react', name: 'React', icon: '/frameworks/react.svg', example: jsx, filename: 'Chat.tsx' },
  { id: 'vue', name: 'Vue', icon: '/frameworks/vue.svg', example: vueExample, filename: 'Chat.vue' },
  { id: 'solid', name: 'Solid', icon: '/frameworks/solidjs-icon.svg', example: jsx, filename: 'Chat.tsx' },
  { id: 'lit', name: 'Lit', icon: '/frameworks/lit-icon.svg', example: litExample, filename: 'chat.ts' },
  {
    id: 'svelte',
    name: 'Svelte',
    icon: '/frameworks/svelte-icon.svg',

    example: svelteExample,
    filename: 'Chat.svelte',
  },
  {
    id: 'remix',
    name: 'Remix',
    icon: '/frameworks/remix-icon.svg',
    example: remixExample,
    filename: 'Chat.tsx',
  },
]
export type Framework = (typeof frameworks)[number]

export function composerSetup(fw: Framework, size: string, glow: boolean) {
  return fw.example
    .replace('size="default"', 'size="' + size + '"')
    .replace(/(glow=["${]+)true/, (_, prefix) => prefix + String(glow))
}
