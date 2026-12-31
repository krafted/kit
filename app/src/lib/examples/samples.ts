import type { Question } from '@kit/react/questionnaire'
const theme: Question = {
  id: 'theme',
  prompt: 'Which theme should the screenshot preview use?',
  options: [
    { label: 'Dark', value: 'Dark', description: 'Use a dark background and light text.', recommended: true },
    { label: 'Light', value: 'Light', description: 'Use a light background and dark text.' },
  ],
}
const alerts: Question = {
  id: 'channels',
  prompt: 'Which surfaces should send notifications?',
  multiple: true,
  options: [
    { label: 'Terminal', value: 'Terminal', description: 'Show updates in your terminal.' },
    { label: 'Agent', value: 'Agent', description: 'Post a message in the conversation.' },
    { label: 'Tray', value: 'Tray', description: 'Show desktop notifications.' },
  ],
}
const detail: Question = {
  id: 'time',
  prompt:
    'Imagine you unexpectedly have a month free from your usual responsibilities. How would you spend your days, and what would you like to remember or have made by the end of the month?',
  options: [
    {
      label:
        'Explore a place I’ve never visited, staying long enough to establish a daily routine and get to know the neighborhood.',
      value: 'Explore',
    },
    {
      label:
        'Make something meaningful, like a collection of stories or the first version of an app I’ve wanted to build for years.',
      value: 'Create',
    },
    {
      label:
        'Slow down and reconnect with people I care about, leaving plenty of unstructured time in each day.',
      value: 'Reconnect',
    },
  ],
}
export const samples = { steps: [theme, alerts], single: [theme], multiple: [alerts, theme], long: [detail] }
