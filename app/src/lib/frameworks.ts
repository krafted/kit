import react from 'simple-icons/icons/react.svg'
import solid from 'simple-icons/icons/solid.svg'
import vue from 'simple-icons/icons/vuedotjs.svg'
import lit from 'simple-icons/icons/lit.svg'
const jsx = `import { Composer } from "@/components/composer/composer"

export function Chat(props: { onStop?: () => void }) {
  return (
    <Composer.Root
      variant="default"
      glowColor="#629fff"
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
  <Composer.Root variant="default" glow-color="#629fff" :on-stop="onStop" @submit.prevent="send">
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
    variant: "default",
    glowColor: "#629fff",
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
export const frameworks = [
  { id: 'react', name: 'React', icon: react, color: '#64d9fb', example: jsx, filename: 'Chat.tsx' },
  { id: 'vue', name: 'Vue', icon: vue, color: '#4bcc95', example: vueExample, filename: 'Chat.vue' },
  { id: 'solid', name: 'Solid', icon: solid, color: '#74aff6', example: jsx, filename: 'Chat.tsx' },
  { id: 'lit', name: 'Lit', icon: lit, color: '#53b8ff', example: litExample, filename: 'chat.ts' },
]
export type Framework = (typeof frameworks)[number]
