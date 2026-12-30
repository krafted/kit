import { LitElement, html, type PropertyDeclarations } from 'lit'

// Structural elements keep their children in the document for shared selectors and ARIA.
export class KitElement extends LitElement {
  static properties: PropertyDeclarations = {
    label: {},
    descriptionId: { attribute: 'description-id' },
  }
  declare label?: string
  declare descriptionId?: string
  private release?: () => void
  private generation = 0
  private applied: string[] = []

  protected render(): unknown {
    return html`<slot></slot>`
  }

  protected classes(value: string) {
    this.classList.remove(...this.applied)
    this.applied = value.split(/\s+/).filter(Boolean)
    this.classList.add(...this.applied)
  }

  protected attrs(values: Record<string, unknown>) {
    for (const [key, value] of Object.entries(values)) {
      if (value == null) this.removeAttribute(key)
      else this.setAttribute(key, String(value))
    }
  }

  protected emit(name: string, detail?: unknown) {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }))
  }

  protected connect(): (() => void) | undefined {
    return undefined
  }

  connectedCallback() {
    super.connectedCallback()
    this.reconnect()
  }

  protected reconnect() {
    this.release?.()
    this.release = undefined
    const generation = ++this.generation
    // Wait until nested elements have stamped their native controls.
    void this.updateComplete.then(() => {
      if (this.isConnected && generation === this.generation) this.release = this.connect()
    })
  }

  disconnectedCallback() {
    ++this.generation
    this.release?.()
    this.release = undefined
    super.disconnectedCallback()
  }
}

// Form controls, owned popovers and measured text need the same DOM tree as their consumers.
// Move the original nodes (including Lit part markers), never clone or serialize their contents.
export class LightElement extends KitElement {
  private initial: ChildNode[] = []
  protected createRenderRoot() {
    return this
  }
  protected willUpdate() {
    if (!this.hasUpdated) this.initial = Array.from(this.childNodes)
  }
  protected project(target: Element) {
    if (!this.initial.length) return
    target.append(...this.initial)
    this.initial = []
  }
  protected transparent() {
    if (!this.style.display) this.style.display = 'contents'
  }
  protected render(): unknown {
    return null
  }
}

export function define(name: string, element: CustomElementConstructor) {
  if (!customElements.get(name)) customElements.define(name, element)
}
