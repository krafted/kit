<script setup lang="ts">
import type { TextareaHTMLAttributes, ButtonHTMLAttributes } from 'vue'
import { submitOnEnter } from '@agentkit/core/keyboard'
import '@agentkit/core/composer.css'
defineProps<{ input?: TextareaHTMLAttributes; action?: ButtonHTMLAttributes; onStop?: () => void }>()
</script>
<template>
  <form aria-label="Composer" class="ak-composer">
    <div class="ak-addon"><slot name="addon" /></div>
    <div class="ak-box">
      <textarea
        aria-label="Message"
        name="message"
        placeholder="Send a message..."
        v-bind="input"
        @keydown="submitOnEnter"
      />
      <div class="ak-bar">
        <slot />
        <button
          class="ak-action"
          :aria-label="onStop ? 'Stop generating' : 'Send message'"
          v-bind="action"
          :type="onStop ? 'button' : 'submit'"
          @click="onStop?.()"
        >
          <slot name="icon"
            ><svg aria-hidden="true" viewBox="0 0 16 16">
              <rect v-if="onStop" x="2.5" y="2.5" width="11" height="11" rx="1.4" fill="currentColor" />
              <path
                v-else
                d="M8 14V2m-5 5 5-5 5 5"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              /></svg
          ></slot>
        </button>
      </div>
    </div>
  </form>
</template>
