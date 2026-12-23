/** A Markdown file in the pane. */
export type Doc = {
  path: string
  kind: string
  /** Shown above the text, as the status is. */
  title: string
  status: string
  /** The whole file, with the characters that Claude Code refuses to draw marked. */
  text: string
}

/** A comment the person typed and has not sent. `quote` is what they selected. */
export type Comment = { id: number; path: string; quote: string; text: string }

declare module 'claude-code' {
  interface PluginState {
    spades: {
      docs: Shaped<Doc[]>
      current: Shaped<string>
      turned: Shaped<{ path: string; page: number; isWritten: boolean }>
      comments: Shaped<Comment[]>
      isAsking: Shaped<boolean>
      notice: Shaped<string>
      shows: Shaped<number>
    }
  }
}
