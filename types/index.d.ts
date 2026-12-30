export type Round = {
  /** The questions still to come, by index, this one first. */
  deck: number[]
  /** What he said to your answer; null while he waits for one. */
  reaction: { line: string; cells: 0 | 1 } | null
  /** Brain cells earned here, in this conversation. */
  cells: number
}

declare module 'claude-code' {
  interface PluginState {
    darnit: { round: Shaped<Round>; isPanelOn: boolean; word: string | null }
  }
}
