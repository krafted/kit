import { createContext } from 'svelte'
export const [getTurn, setTurn] = createContext<() => (() => void) | undefined>()
