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
const litExample = `import { render } from "lit"
import { Composer } from "@/components/composer/composer"

function chat(onStop?: () => void) {
  return Composer.Root({
    size: "default",
    glow: true,
    onSubmit(event) {
      event.preventDefault()
      const form = event.currentTarget as HTMLFormElement
      console.log(new FormData(form).get("message"))
    }
  },
    Composer.Box(
      Composer.Input({ label: "Prompt" }),
      Composer.Toolbar(Composer.Action({ onStop }))
    )
  )
}

render(chat(), document.body)`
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
