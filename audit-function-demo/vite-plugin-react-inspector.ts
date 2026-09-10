import { type Plugin, createServer } from 'vite'
import { exec } from 'node:child_process'

interface InspectorOptions {
  /**
   * Editor to open. 'auto' tries to detect from env.
   * Supports: vscode, code, webstorm, phpstorm, atom, sublime, vim, emacs
   */
  editor?: 'auto' | 'vscode' | 'code' | 'webstorm' | 'phpstorm' | 'atom' | 'sublime' | 'vim' | 'emacs'
}

/**
 * Vite plugin: Alt+click any element to open its source file in your editor.
 *
 * Works with React + TSX/JSX. Injects data-vite-dev-id attributes into the
 * compiled jsxDEV calls, then a client-side script intercepts Alt+click
 * and calls the open-in-editor endpoint.
 */
export function reactInspector(options: InspectorOptions = {}): Plugin {
  const { editor = 'auto' } = options

  return {
    name: 'vite-plugin-react-inspector',
    apply: 'serve', // dev only
    enforce: 'post', // run after React plugin

    async transform(code, id) {
      // Only transform TSX/JSX files in src/
      if (!/\.(tsx|jsx)$/.test(id)) return
      if (!id.includes('/src/')) return
      if (id.includes('node_modules')) return

      // The React plugin has already compiled JSX → jsxDEV calls.
      // We inject data-vite-dev-id into the props object of each jsxDEV call.
      //
      // Pattern: jsxDEV("tag", { ...props... }, ...)
      // We find the opening { after the tag and inject our attribute.

      const lines = code.split('\n')
      const filePath = id

      // Match jsxDEV calls with their line numbers
      // We need to find the second argument (the props object) and inject
      // data-vite-dev-id into it

      let result = code
      const jsxdevRegex = /jsxDEV\(\s*["'](\w+)["']\s*,\s*\{/g
      let match

      // Collect all matches first (to process in reverse for offset safety)
      const matches: Array<{ index: number; tag: string }> = []
      while ((match = jsxdevRegex.exec(code)) !== null) {
        matches.push({ index: match.index, tag: match[1] })
      }

      // Process in reverse to maintain string indices
      for (let i = matches.length - 1; i >= 0; i--) {
        const { index, tag } = matches[i]
        // Find the line number for this match
        const textBefore = code.substring(0, index)
        const line = textBefore.split('\n').length
        const column = index - textBefore.lastIndexOf('\n')

        // Find the position right after the opening { of the props object
        const propsStart = code.indexOf('{', index + 'jsxDEV('.length)
        if (propsStart === -1) continue

        // Check if this is a self-closing or has children
        // We need to find the matching closing } for the props object
        // Simple approach: inject right after the opening {

        const injection = `data-vite-dev-id:"${filePath}:${line}:${column}",`

        // Check if the props object is empty ({})
        const nextChar = code[propsStart + 1]
        if (nextChar === '}') {
          // Empty props: {} → {data-vite-dev-id:"..."}
          result = result.substring(0, propsStart + 1) + injection + result.substring(propsStart + 1)
        } else {
          // Non-empty props: {key:val} → {data-vite-dev-id:"...",key:val}
          result = result.substring(0, propsStart + 1) + injection + result.substring(propsStart + 1)
        }
      }

      // Also handle the case where jsxDEV is called with `null` props (no attributes)
      // jsxDEV("tag", null, ...) → we skip these since there's nowhere to inject

      if (result !== code) {
        return { code: result, map: null }
      }

      return
    },

    configureServer(server) {
      // Endpoint: open file in editor
      server.middlewares.use('/__open-in-editor', (req, res) => {
        const url = new URL(req.url!, `http://localhost`)
        const file = url.searchParams.get('file')
        const line = url.searchParams.get('line')
        const column = url.searchParams.get('column')

        if (!file) {
          res.statusCode = 400
          res.end('Missing file parameter')
          return
        }

        const editorCmd = getEditorCommand(editor)
        const filePath = `${file}:${line}:${column}`

        let cmd: string
        switch (editorCmd) {
          case 'vscode':
          case 'code':
            cmd = `code --goto "${filePath}"`
            break
          case 'webstorm':
            cmd = `webstorm --line ${line} --column ${column} "${file}"`
            break
          case 'phpstorm':
            cmd = `phpstorm --line ${line} --column ${column} "${file}"`
            break
          case 'sublime':
            cmd = `subl "${filePath}"`
            break
          case 'atom':
            cmd = `atom "${filePath}"`
            break
          case 'vim':
            cmd = `vim +${line} "${file}"`
            break
          case 'emacs':
            cmd = `emacs +${line}:${column} "${file}"`
            break
          default:
            cmd = `code --goto "${filePath}"`
        }

        exec(cmd, (err) => {
          if (err) {
            console.warn('[react-inspector] Failed to open editor:', err.message)
          }
        })

        res.statusCode = 200
        res.end('OK')
      })
    },

    transformIndexHtml(html) {
      // Inject client-side script
      const script = `
<script>
(function() {
  // Alt+click to open source in editor
  document.addEventListener('click', function(e) {
    if (!e.altKey) return

    e.preventDefault()
    e.stopPropagation()

    // Walk up the DOM to find the nearest element with data-vite-dev-id
    var el = e.target
    while (el && el !== document.body) {
      var devId = el.getAttribute && el.getAttribute('data-vite-dev-id')
      if (devId) {
        var parts = devId.split(':')
        var file = parts[0]
        var line = parts[1]
        var column = parts[2]
        fetch('/__open-in-editor?file=' + encodeURIComponent(file) + '&line=' + line + '&column=' + column)
        return
      }
      el = el.parentElement
    }
  }, true)

  // Visual feedback: highlight element under cursor when Alt is held
  var overlay = null

  function createOverlay() {
    var div = document.createElement('div')
    div.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;border:2px solid #646cff;background:rgba(100,108,255,0.1);border-radius:4px;transition:all 0.1s;'
    document.body.appendChild(div)
    return div
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Alt') {
      if (!overlay) overlay = createOverlay()
      document.addEventListener('mousemove', updateHighlight)
    }
  })

  document.addEventListener('keyup', function(e) {
    if (e.key === 'Alt') {
      document.removeEventListener('mousemove', updateHighlight)
      if (overlay) {
        overlay.remove()
        overlay = null
      }
    }
  })

  function updateHighlight(e) {
    if (!overlay) return
    var el = document.elementFromPoint(e.clientX, e.clientY)
    if (!el || el === document.body) {
      overlay.style.display = 'none'
      return
    }
    overlay.style.display = 'block'
    var rect = el.getBoundingClientRect()
    overlay.style.top = rect.top + 'px'
    overlay.style.left = rect.left + 'px'
    overlay.style.width = rect.width + 'px'
    overlay.style.height = rect.height + 'px'
  }
})()
</script>`
      return html.replace('</body>', `${script}</body>`)
    },
  }
}

function getEditorCommand(editor: string): string {
  if (editor !== 'auto') return editor

  // Detect from environment
  const env = process.env
  if (env.TERM_PROGRAM === 'vscode') return 'vscode'
  if (env.VSCODE_PID || env.VSCODE_CWD) return 'vscode'
  // Default to vscode
  return 'vscode'
}
