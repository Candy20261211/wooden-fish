import '@openuidev/react-ui/index.css'
import React from 'react'
import { createRoot } from 'react-dom/client'
import { Renderer } from '@openuidev/react-lang'
import { openuiLibrary } from '@openuidev/react-ui'

let root = null
let el = null
let last = ''

window.MuyuPanel = {
  systemPrompt() {
    return openuiLibrary.prompt()
  },
  mount(selector) {
    document.documentElement.setAttribute('data-openui-theme', 'dark')
    el = document.querySelector(selector)
    if (!el) return false
    root = createRoot(el)
    return true
  },
  set(text, streaming) {
    if (!root) return
    last = text
    root.render(
      React.createElement(Renderer, {
        library: openuiLibrary,
        response: text,
        isStreaming: !!streaming,
      })
    )
  },
  clear() {
    if (root) root.render(null)
    last = ''
  },
}
