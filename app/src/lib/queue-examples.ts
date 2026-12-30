const component = 'import { Queue } from "@/components/queue/queue"'
const data = `const initial = [
  { id: "notes", text: "Review notes", file: "notes.md" },
  { id: "test", text: "Run tests", file: "tests.ts" }
]

function move(items: typeof initial, from: number, to: number) {
  const next = items.slice()
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}`
const jsx = `    <Queue.Root onReorder={reorder}>
      {items.map(item => (
        <Queue.Item key={item.id} label={"Move " + item.text}>
          {item.text}
          <Queue.Attachment name={item.file} />
        </Queue.Item>
      ))}
    </Queue.Root>`

export const queueExamples = {
  react: [
    `import { useState } from "react"
${component}

${data}`,
    `export function Messages() {
  const [items, setItems] = useState(initial)
  function reorder(from: number, to: number) {
    setItems(list => move(list, from, to))
  }
  return (
${jsx}
  )
}`,
  ],
  remix: [
    `import type { Handle } from "remix/component"
${component}

${data}`,
    `export function Messages(handle: Handle) {
  let items = initial
  function reorder(from: number, to: number) {
    items = move(items, from, to)
    void handle.update()
  }
  return () => (
${jsx}
  )
}`,
  ],
  solid: [
    `import { createSignal, For } from "solid-js"
${component}

${data}`,
    `export function Messages() {
  const [items, setItems] = createSignal(initial)
  function reorder(from: number, to: number) {
    setItems(list => move(list, from, to))
  }
  return (
    <Queue.Root onReorder={reorder}>
      <For each={items()}>{item => (
        <Queue.Item label={"Move " + item.text}>
          {item.text}
          <Queue.Attachment name={item.file} />
        </Queue.Item>
      )}</For>
    </Queue.Root>
  )
}`,
  ],
  vue: [
    `<script setup lang="ts">
import { ref } from "vue"
${component}

${data}

const items = ref(initial)
function reorder(from: number, to: number) {
  items.value = move(items.value, from, to)
}
</script>`,
    `<template>
  <Queue.Root @reorder="reorder">
    <Queue.Item v-for="item in items" :key="item.id" :label="'Move ' + item.text">
      {{ item.text }}
      <Queue.Attachment :name="item.file" />
    </Queue.Item>
  </Queue.Root>
</template>`,
  ],
  svelte: [
    `<script lang="ts">
${component}

${data}

let items = $state(initial)
function reorder(from: number, to: number) {
  items = move(items, from, to)
}
</script>`,
    `<Queue.Root onReorder={reorder}>
  {#each items as item (item.id)}
    <Queue.Item label={"Move " + item.text}>
      {item.text}
      <Queue.Attachment name={item.file} />
    </Queue.Item>
  {/each}
</Queue.Root>`,
  ],
  lit: [
    `import { html, LitElement } from "lit"
import { repeat } from "lit/directives/repeat.js"
import "@/components/queue/queue"

${data}`,
    `class Messages extends LitElement {
  createRenderRoot() { return this }
  items = initial
  reorder(event: CustomEvent<{ from: number; to: number }>) {
    const { from, to } = event.detail
    this.items = move(this.items, from, to)
    this.requestUpdate()
  }
  render() {
    return html\`
      <kit-queue @reorder=\${this.reorder}>
        \${repeat(this.items, item => item.id, item => html\`
          <kit-queue-item label=\${"Move " + item.text}>
            \${item.text}
            <kit-queue-attachment name=\${item.file}></kit-queue-attachment>
          </kit-queue-item>
        \`)}
      </kit-queue>
    \`
  }
}
customElements.define("message-list", Messages)`,
  ],
}
