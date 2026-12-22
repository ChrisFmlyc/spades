/** A Markdown file in the pane. */
export type Doc = {
  path: string
  kind: string
  title: string
  status: string
  /** The record's other frontmatter, as one line. */
  details: string
  body: string
}

/** A comment the person typed and has not sent. `quote` is what they selected. */
export type Comment = { id: number; path: string; quote: string; text: string }

declare module 'claude-code' {
  interface PluginState {
    spades: {
      docs: Shaped<Doc[]>
      current: Shaped<string>
      turned: Shaped<{ path: string; page: number }>
      comments: Shaped<Comment[]>
      isAsking: Shaped<boolean>
      notice: Shaped<string>
      shows: Shaped<number>
    }
  }
}
