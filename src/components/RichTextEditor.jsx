'use client'

import { useRef, useState, useEffect } from 'react'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link,
  Undo2,
  Redo2,
  Code,
  Palette,
} from 'lucide-react'

export default function RichTextEditor({ value, onChange }) {
  const editorRef = useRef(null)
  const codeViewRef = useRef(null)
  const [showCodeView, setShowCodeView] = useState(false)
  const [history, setHistory] = useState([value || '<p></p>'])
  const [historyIndex, setHistoryIndex] = useState(0)
  const [currentStyle, setCurrentStyle] = useState('p')

  useEffect(() => {
    if (editorRef.current && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value || '<p></p>'
    }
  }, [])

  const execCmd = (command, cmdValue = null) => {
    document.execCommand(command, false, cmdValue)
    editorRef.current?.focus()
  }

  const updateHistory = (html) => {
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(html)
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
    onChange(html)
  }

  const handleInput = (e) => {
    updateHistory(e.currentTarget.innerHTML)
  }

  const applyStyle = (style) => {
    if (style === 'p') {
      execCmd('formatBlock', 'p')
    } else if (style === 'h2') {
      execCmd('formatBlock', 'h2')
    } else if (style === 'h3') {
      execCmd('formatBlock', 'h3')
    }
    setCurrentStyle(style)
  }

  const formatHTML = (html) => {
    return html
      .replace(/<br>/g, '<br/>')
      .replace(/<hr>/g, '<hr/>')
      .replace(/<img(.*?)>/g, '<img$1/>')
  }

  const toggleCodeView = () => {
    if (!showCodeView) {
      if (codeViewRef.current) {
        codeViewRef.current.value = formatHTML(editorRef.current.innerHTML)
      }
      setShowCodeView(true)
    } else {
      if (codeViewRef.current && editorRef.current) {
        editorRef.current.innerHTML = codeViewRef.current.value
        updateHistory(codeViewRef.current.value)
      }
      setShowCodeView(false)
    }
  }

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      editorRef.current.innerHTML = history[newIndex]
      onChange(history[newIndex])
    }
  }

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      editorRef.current.innerHTML = history[newIndex]
      onChange(history[newIndex])
    }
  }

  return (
    <div className="editor-container">
      <style>{`
        .editor-container {
          border: 1px solid #ccc;
          border-radius: 6px;
          overflow: hidden;
          background: white;
        }
        
        .toolbar {
          border-bottom: 1px solid #ccc;
          padding: 10px;
          background: #f1f1f1;
          display: flex;
          flex-wrap: wrap;
          gap: 2px;
          align-items: center;
        }

        .toolbar button {
          margin: 2px;
          background: white;
          border: 1px solid #ddd;
          padding: 8px 10px;
          cursor: pointer;
          font-size: 14px;
          border-radius: 3px;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 36px;
          color: #333;
        }

        .toolbar button:hover {
          background: #e5e7eb;
          border-color: #999;
        }

        .toolbar button:active {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }

        .toolbar button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .toolbar select {
          margin: 2px;
          padding: 8px;
          font-size: 14px;
          border: 1px solid #ddd;
          border-radius: 3px;
          cursor: pointer;
          background: white;
          height: 36px;
        }

        .toolbar input[type="color"] {
          margin: 2px;
          padding: 2px;
          border: 1px solid #ddd;
          border-radius: 3px;
          cursor: pointer;
          height: 36px;
          width: 45px;
        }

        .divider {
          width: 1px;
          background: #ccc;
          margin: 0 4px;
          height: 24px;
        }

        .editor-wrapper {
          border-top: 1px solid #ccc;
          min-height: 300px;
          padding: 10px;
          background: white;
        }

        .editor-content {
          min-height: 300px;
          outline: none;
          padding: 8px;
          font-size: 14px;
          line-height: 1.6;
          color: #111827;
          font-family: Arial, sans-serif;
        }

        .editor-content:focus {
          outline: 2px solid #3b82f6;
          outline-offset: -1px;
        }

        .editor-content h1 {
          font-size: 2em;
          font-weight: bold;
          margin: 0.67em 0;
        }

        .editor-content h2 {
          font-size: 1.5em;
          font-weight: bold;
          margin: 0.75em 0;
        }

        .editor-content h3 {
          font-size: 1.17em;
          font-weight: bold;
          margin: 0.83em 0;
        }

        .editor-content h4 {
          font-size: 1em;
          font-weight: bold;
          margin: 1em 0;
        }

        .editor-content h5 {
          font-size: 0.85em;
          font-weight: bold;
          margin: 1.17em 0;
        }

        .editor-content h6 {
          font-size: 0.75em;
          font-weight: bold;
          margin: 1.33em 0;
        }

        .editor-content p {
          margin: 0.5em 0;
        }

        .editor-content ul {
          list-style-type: disc;
          list-style-position: inside;
          margin: 0.5em 0 0.5em 2em;
          padding: 0;
        }

        .editor-content ol {
          list-style-type: decimal;
          list-style-position: inside;
          margin: 0.5em 0 0.5em 2em;
          padding: 0;
        }

        .editor-content li {
          margin: 0.25em 0;
          margin-left: 0;
          list-style-position: inside;
        }

        .editor-content a {
          color: #0066cc;
          text-decoration: underline;
          cursor: pointer;
        }

        .editor-content a:hover {
          color: #0052a3;
        }

        #code-view {
          width: 100%;
          min-height: 300px;
          padding: 8px;
          font-family: 'Courier New', monospace;
          font-size: 12px;
          border: 1px solid #ddd;
          border-radius: 3px;
          resize: vertical;
        }
      `}</style>

      {/* Toolbar */}
      <div className="toolbar">
        <button onClick={() => execCmd('bold')} title="Bold (Ctrl+B)" type="button">
          <Bold size={18} />
        </button>
        <button onClick={() => execCmd('italic')} title="Italic (Ctrl+I)" type="button">
          <Italic size={18} />
        </button>
        <button onClick={() => execCmd('underline')} title="Underline (Ctrl+U)" type="button">
          <Underline size={18} />
        </button>
        <button onClick={() => execCmd('strikeThrough')} title="Strikethrough" type="button">
          <Strikethrough size={18} />
        </button>

        <div className="divider" />

        <select onChange={(e) => applyStyle(e.target.value)} value={currentStyle} title="Text Style">
          <option value="p">Normal Text</option>
          <option value="h2">Heading</option>
          <option value="h3">Sub Heading</option>
        </select>

        <input
          type="color"
          onChange={(e) => execCmd('foreColor', e.target.value)}
          title="Font Color"
          defaultValue="#000000"
        />

        <div className="divider" />

        <button onClick={() => execCmd('insertUnorderedList')} title="Bullet List" type="button">
          <List size={18} />
        </button>
        <button onClick={() => execCmd('insertOrderedList')} title="Ordered List" type="button">
          <ListOrdered size={18} />
        </button>

        <div className="divider" />

        <button onClick={() => execCmd('justifyLeft')} title="Align Left" type="button">
          <AlignLeft size={18} />
        </button>
        <button onClick={() => execCmd('justifyCenter')} title="Align Center" type="button">
          <AlignCenter size={18} />
        </button>
        <button onClick={() => execCmd('justifyRight')} title="Align Right" type="button">
          <AlignRight size={18} />
        </button>
        <button onClick={() => execCmd('justifyFull')} title="Justify" type="button">
          <AlignJustify size={18} />
        </button>

        <div className="divider" />

        <button
          onClick={() => {
            const url = prompt('Enter URL:', 'http://')
            if (url) execCmd('createLink', url)
          }}
          title="Insert Link"
          type="button"
        >
          <Link size={18} />
        </button>

        <div className="divider" />

        <button onClick={handleUndo} disabled={historyIndex === 0} title="Undo" type="button">
          <Undo2 size={18} />
        </button>
        <button onClick={handleRedo} disabled={historyIndex >= history.length - 1} title="Redo" type="button">
          <Redo2 size={18} />
        </button>

        <button onClick={toggleCodeView} title="Code View" type="button">
          <Code size={18} />
        </button>
      </div>

      {/* Editor */}
      <div className="editor-wrapper">
        {!showCodeView ? (
          <div
            ref={editorRef}
            className="editor-content"
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onBlur={handleInput}
          />
        ) : (
          <textarea
            ref={codeViewRef}
            id="code-view"
            defaultValue={formatHTML(editorRef.current?.innerHTML || '')}
          />
        )}
      </div>
    </div>
  )
}
