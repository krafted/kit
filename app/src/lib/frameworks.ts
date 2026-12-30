import react from 'simple-icons/icons/react.svg'
import solid from 'simple-icons/icons/solid.svg'
import vue from 'simple-icons/icons/vuedotjs.svg'
import lit from 'simple-icons/icons/lit.svg'
export const frameworks = [
  {
    id: 'react',
    name: 'React',
    icon: react,
    color: '#64d9fb',
    example: `import { Composer } from "@/components/composer/composer"

export function Chat() {
  return (
    <Composer
      input={{ "aria-label": "Prompt" }}
      onSubmit={event => {
        event.preventDefault()
        console.log(new FormData(event.currentTarget).get("message"))
      }}
    />
  )
}`,
  },
  {
    id: 'vue',
    name: 'Vue',
    icon: vue,
    color: '#4bcc95',
    example: `<script setup lang="ts">
import Composer from "@/components/composer/composer.vue"

function send(event: SubmitEvent) {
  const form = event.currentTarget as HTMLFormElement
  console.log(new FormData(form).get("message"))
}
</script>

<template>
  <Composer :input="{ 'aria-label': 'Prompt' }" @submit.prevent="send" />
</template>`,
  },
  {
    id: 'solid',
    name: 'Solid',
    icon: solid,
    color: '#74aff6',
    example: `import { Composer } from "@/components/composer/composer"

export function Chat() {
  return (
    <Composer
      input={{ "aria-label": "Prompt" }}
      onSubmit={event => {
        event.preventDefault()
        console.log(new FormData(event.currentTarget).get("message"))
      }}
    />
  )
}`,
  },
  {
    id: 'lit',
    name: 'Lit',
    icon: lit,
    color: '#53b8ff',
    example: `import { render } from "lit"
import { composer } from "@/components/composer/composer"

render(composer({
  input: { label: "Prompt" },
  onSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget as HTMLFormElement
    console.log(new FormData(form).get("message"))
  }
}), document.body)`,
  },
]
export type Framework = (typeof frameworks)[number]
