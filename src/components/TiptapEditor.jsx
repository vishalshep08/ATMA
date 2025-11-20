'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { useEffect } from 'react'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Image as ImageIcon,
  Code,
  Redo2,
  Undo2,
  Trash2,
} from 'lucide-react'

export default function TiptapEditor({ value, onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-600 underline cursor-pointer',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'rounded-lg',
        },
      }),
    ],
    content: value || '<p></p>',
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  useEffect(() => {
    if (editor && value && editor.getHTML() !== value) {
      editor.commands.setContent(value)
    }
  }, [editor, value])

  if (!editor) {
    return <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">Loading editor...</div>
  }

  const handleBold = () => editor.chain().focus().toggleBold().run()
  const handleItalic = () => editor.chain().focus().toggleItalic().run()
  const handleUnderline = () => editor.chain().focus().toggleUnderline().run()
  const handleStrike = () => editor.chain().focus().toggleStrike().run()
  
  const handleH1 = () => editor.chain().focus().toggleHeading({ level: 1 }).run()
  const handleH2 = () => editor.chain().focus().toggleHeading({ level: 2 }).run()
  const handleH3 = () => editor.chain().focus().toggleHeading({ level: 3 }).run()
  
  const handleBulletList = () => editor.chain().focus().toggleBulletList().run()
  const handleOrderedList = () => editor.chain().focus().toggleOrderedList().run()
  
  const handleLink = () => {
    if (editor.isActive('link')) {
      editor.chain().focus().unsetLink().run()
    } else {
      const url = prompt('Enter URL:')
      if (url) {
        editor.chain().focus().setLink({ href: url }).run()
      }
    }
  }

  const handleImage = () => {
    const url = prompt('Enter image URL:')
    if (url) {
      editor.chain().focus().setImage({ src: url }).run()
    }
  }

  const handleUndo = () => editor.chain().focus().undo().run()
  const handleRedo = () => editor.chain().focus().redo().run()
  const handleClear = () => editor.chain().focus().clearNodes().unsetAllMarks().run()

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm">
      {/* Toolbar */}
      <div className="bg-gray-100 border-b border-gray-300 p-2 flex flex-wrap gap-1">
        <ToolButton
          onClick={handleBold}
          isActive={editor.isActive('bold')}
          title="Bold (Ctrl+B)"
          icon={Bold}
        />

        <ToolButton
          onClick={handleItalic}
          isActive={editor.isActive('italic')}
          title="Italic (Ctrl+I)"
          icon={Italic}
        />

        <ToolButton
          onClick={handleUnderline}
          isActive={editor.isActive('underline')}
          title="Underline (Ctrl+U)"
          icon={UnderlineIcon}
        />

        <ToolButton
          onClick={handleStrike}
          isActive={editor.isActive('strike')}
          title="Strikethrough"
          icon={Code}
        />

        <div className="w-px bg-gray-300 mx-1" />

        <ToolButton
          onClick={handleH1}
          isActive={editor.isActive('heading', { level: 1 })}
          title="Heading 1"
          icon={Heading1}
        />

        <ToolButton
          onClick={handleH2}
          isActive={editor.isActive('heading', { level: 2 })}
          title="Heading 2"
          icon={Heading2}
        />

        <ToolButton
          onClick={handleH3}
          isActive={editor.isActive('heading', { level: 3 })}
          title="Heading 3"
          icon={Heading3}
        />

        <div className="w-px bg-gray-300 mx-1" />

        <ToolButton
          onClick={handleBulletList}
          isActive={editor.isActive('bulletList')}
          title="Bullet List"
          icon={List}
        />

        <ToolButton
          onClick={handleOrderedList}
          isActive={editor.isActive('orderedList')}
          title="Ordered List"
          icon={ListOrdered}
        />

        <div className="w-px bg-gray-300 mx-1" />

        <ToolButton
          onClick={handleLink}
          isActive={editor.isActive('link')}
          title="Add Link"
          icon={LinkIcon}
        />

        <ToolButton
          onClick={handleImage}
          title="Add Image"
          icon={ImageIcon}
        />

        <div className="w-px bg-gray-300 mx-1" />

        <ToolButton
          onClick={handleUndo}
          title="Undo"
          icon={Undo2}
        />

        <ToolButton
          onClick={handleRedo}
          title="Redo"
          icon={Redo2}
        />

        <ToolButton
          onClick={handleClear}
          title="Clear Formatting"
          icon={Trash2}
        />
      </div>

      {/* Editor */}
      <EditorContent
        editor={editor}
        className="p-4 min-h-80 focus:outline-none text-gray-900 bg-white text-sm leading-relaxed"
        style={{
          fontSize: '14px',
          lineHeight: '1.6',
        }}
      />

      {/* Character Counter */}
      <div className="bg-gray-50 border-t border-gray-300 px-4 py-2 text-xs text-gray-500">
        {editor.storage.characterCount?.characters() || 0} characters
      </div>
    </div>
  )
}

const ToolButton = ({ onClick, isActive, title, icon: Icon }) => (
  <button
    onClick={onClick}
    title={title}
    className={`p-2 rounded transition-all flex items-center justify-center min-w-max ${
      isActive
        ? 'bg-blue-500 text-white shadow-md'
        : 'bg-white text-gray-700 hover:bg-gray-200 border border-gray-200'
    }`}
  >
    <Icon className="w-4 h-4" />
  </button>
)



