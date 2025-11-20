'use client'

import { CKEditor } from '@ckeditor/ckeditor5-react'
import ClassicEditor from '@ckeditor/ckeditor5-build-classic'

export default function CKEditorComponent({ value, onChange }) {
  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm">
      <CKEditor
        editor={ClassicEditor}
        data={value || '<p></p>'}
        onChange={(event, editor) => {
          const data = editor.getData()
          onChange(data)
        }}
        config={{
          toolbar: [
            'heading',
            '|',
            'bold',
            'italic',
            'underline',
            'strikethrough',
            '|',
            'bulletList',
            'numberedList',
            '|',
            'link',
            'blockQuote',
            'imageUpload',
            '|',
            'undo',
            'redo',
            'removeFormat',
          ],
          heading: {
            options: [
              { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
              { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
              { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
              { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' },
            ],
          },
          image: {
            toolbar: [
              'imageStyle:full',
              'imageStyle:side',
              '|',
              'imageTextAlternative',
            ],
          },
          link: {
            addTargetToExternalLinks: true,
          },
        }}
      />
    </div>
  )
}
