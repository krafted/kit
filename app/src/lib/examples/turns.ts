export const turns = [
  [
    'Build a conversation timeline.',
    'I’ll map each turn to a small mark beside the chat. Longer responses will get wider marks.',
  ],
  ['Keep it subtle.', 'Only the current mark will stand out.'],
  [
    'How does it track my place?',
    'Scroll down and the highlight follows the last visible turn. Scroll up and it follows the first. That way the mark always points to the part of the conversation coming into view.',
  ],
  ['Can I jump to a turn?', 'Yes. Select a mark to jump.'],
  ['Add a preview.', 'Hover over a mark or focus it with the keyboard to preview the prompt.'],
  [
    'What about long conversations?',
    'You can scroll the trail without moving the chat. A fade at the top means there are earlier turns. A fade at the bottom means there are more ahead.',
  ],
  [
    'Make the edges interactive.',
    'Hover over a fade to scroll. Move closer to the edge to speed up, or away to stop.',
  ],
  [
    'Support keyboard navigation.',
    'Arrow keys step between turns. Home and End go to the first and last. Enter selects a turn and Escape dismisses the preview.',
  ],
  ['Allow custom sizes.', 'Pass a token count as the size.'],
  ['Will streaming change the widths?', 'Yes, as the reply grows.'],
  ['Try it on the right.', 'Switch the side to right and the marks line up against the opposite edge.'],
  [
    'How about the corners?',
    'Set align to start or end to pin the trail to a corner. Top and bottom placements run horizontally.',
  ],
  [
    'Test it on mobile.',
    'The marks have more space between them on touch screens. Swipe along the trail to browse.',
  ],
  [
    'Document the API.',
    'I added examples for React, Vue, Solid, Lit, Svelte and Remix. Each one shows how to match a mark to its turn, add a preview and jump to a message without scrolling the whole page.',
  ],
  ['Ready to ship?', 'Yes. Select the first mark to review from the start.'],
].map(([prompt, reply], index) => ({
  prompt,
  reply,
  size: prompt.length + reply.length,
  id: String(index + 1),
}))
