export const commands = [
  { id: 'open', label: 'Open file', shortcut: ['Command', 'O'] },
  { id: 'locked', label: 'Unavailable', disabled: true },
  {
    id: 'projects',
    label: 'Projects',
    children: [
      { id: 'sky', label: 'Sky' },
      { id: 'sea', label: 'Sea' },
    ],
  },
]
const options = [
  { label: 'Sky', value: 'sky', description: 'Blue' },
  { label: 'Sea', value: 'sea' },
  { label: 'Unavailable', value: 'locked', disabled: true },
]
export const questions = [
  { id: 'cover', prompt: 'Choose a cover', options },
  { id: 'tags', prompt: 'Choose tags', multiple: true, options },
]
export const suggestions = [
  { trigger: '@', id: 'sky', label: 'Sky photo', value: 'Sky', group: 'Images' },
  { trigger: '@', id: 'sea', label: 'Sea photo', value: 'Sea', group: 'Images' },
  { trigger: '/', id: 'outline', label: '/outline', value: '/outline', group: 'Commands' },
]
export const filename = 'photos/collections/coast/summer/sky-at-dawn.png'
export function quote(text: string) {
  document.body.dataset.quote = text
}
