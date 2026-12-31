export type ContextMode = 'normal' | 'near full' | 'off'
export function contextSample(mode = 'normal') {
  return {
    capacity: 128000,
    segments: [
      { label: 'Conversation', tokens: mode === 'near full' ? 99760 : 15600 },
      { label: 'System prompt', tokens: 11500 },
      { label: 'Tool definitions', tokens: 7900 },
      { label: 'Knowledge', tokens: 2284 },
    ],
    totalTokens: 256800,
    cost: '~$1.82',
  }
}
