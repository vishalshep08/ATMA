'use client'

export default function HTMLDisplay({ content, className = '', language = 'en' }) {
  if (!content) return null

  // Handle both string and object (bilingual) formats
  let htmlContent = content;
  if (typeof content === 'object') {
    htmlContent = content[language] || content.en || content.mr || '';
  }

  if (!htmlContent) return null

  return (
    <>
      <style>{`
        .html-display h1, .html-display h2, .html-display h3, .html-display h4, .html-display h5, .html-display h6 {
          font-weight: bold;
          margin: 1em 0 0.5em 0;
        }
        .html-display h1 { font-size: 2em; }
        .html-display h2 { font-size: 1.5em; }
        .html-display h3 { font-size: 1.17em; }
        .html-display h4 { font-size: 1em; }
        .html-display h5 { font-size: 0.83em; }
        .html-display h6 { font-size: 0.67em; }
        
        .html-display p {
          margin: 0.5em 0;
          line-height: 1.6;
        }
        
        .html-display ul, .html-display ol {
          margin: 1em 0;
          padding-left: 2em;
        }
        
        .html-display ul {
          list-style-type: disc;
        }
        
        .html-display ol {
          list-style-type: decimal;
        }
        
        .html-display li {
          margin: 0.5em 0;
          line-height: 1.6;
        }
        
        .html-display ul ul, .html-display ol ol {
          margin: 0.5em 0;
          padding-left: 2em;
        }
        
        .html-display a {
          color: #0066cc;
          text-decoration: underline;
          cursor: pointer;
        }
        
        .html-display a:hover {
          color: #0052a3;
        }
        
        .html-display strong, .html-display b {
          font-weight: bold;
        }
        
        .html-display em, .html-display i {
          font-style: italic;
        }
        
        .html-display u {
          text-decoration: underline;
        }
        
        .html-display s, .html-display del {
          text-decoration: line-through;
        }
        
        .html-display code {
          background-color: #f5f5f5;
          padding: 2px 4px;
          border-radius: 3px;
          font-family: monospace;
        }
        
        .html-display pre {
          background-color: #f5f5f5;
          padding: 1em;
          border-radius: 5px;
          overflow-x: auto;
          margin: 1em 0;
          font-family: monospace;
        }
        
        .html-display pre code {
          background-color: transparent;
          padding: 0;
        }
        
        .html-display img {
          max-width: 100%;
          height: auto;
          border-radius: 4px;
          margin: 1em 0;
        }
        
        .html-display blockquote {
          margin: 1em 0;
          padding-left: 1em;
          border-left: 4px solid #ccc;
          color: #666;
        }
        
        .html-display hr {
          margin: 1em 0;
          border: none;
          border-top: 1px solid #ccc;
        }
      `}</style>
      <div
        className={`html-display text-gray-800 leading-relaxed ${className}`}
        dangerouslySetInnerHTML={{ __html: htmlContent }}
        style={{
          fontSize: '14px',
          lineHeight: '1.6',
        }}
      />
    </>
  )
}
