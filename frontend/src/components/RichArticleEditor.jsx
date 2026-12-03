import React, { useRef, useState } from 'react';
import { sanitizeHtml } from '../utils/security';
import { Editor } from '@tinymce/tinymce-react';

const RichArticleEditor = ({ value = '', onChange, height = 450, placeholder = 'Write your news article content...' }) => {
  const editorRef = useRef(null);
  const [useFallback, setUseFallback] = useState(false);
  const fallbackRef = useRef(null);

  // TinyMCE configuration matching all features in the user's screenshot
  const editorConfig = {
    height: height,
    menubar: 'file edit view insert format help',
    plugins: [
      'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
      'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
      'insertdatetime', 'media', 'table', 'help', 'wordcount', 'emoticons'
    ],
    toolbar1: 'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | forecolor backcolor | alignleft aligncenter alignright alignjustify | lineheight',
    toolbar2: 'bullist numlist checklist | outdent indent | removeformat | link image media table blockquote codesample hr | emoticons charmap | preview code fullscreen',
    content_style: `
      body { 
        font-family: 'Plus Jakarta Sans', Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
        font-size: 15px; 
        line-height: 1.7; 
        color: #1e293b; 
        padding: 16px;
      }
      h1, h2, h3, h4, h5, h6 { color: #0f172a; font-weight: 700; margin-top: 1.2em; margin-bottom: 0.5em; }
      h1 { font-size: 2rem; }
      h2 { font-size: 1.6rem; }
      h3 { font-size: 1.3rem; }
      blockquote { border-left: 4px solid #ef4444; margin: 16px 0; padding: 12px 20px; background-color: #f8fafc; font-style: italic; border-radius: 0 8px 8px 0; }
      pre, code { background: #0f172a; color: #f8fafc; padding: 12px; border-radius: 6px; font-family: monospace; }
      img { max-width: 100%; height: auto; border-radius: 8px; margin: 12px 0; }
      table { border-collapse: collapse; width: 100%; margin: 16px 0; }
      table td, table th { border: 1px solid #cbd5e1; padding: 8px 12px; }
      table th { background-color: #f1f5f9; font-weight: 600; }
      a { color: #dc2626; text-decoration: underline; }
    `,
    placeholder: placeholder,
    branding: false,
    promotion: false,
    elementpath: true,
    resize: true,
    statusbar: true,
    automatic_uploads: true,
    file_picker_types: 'image media file',
    file_picker_callback: (cb, value, meta) => {
      const input = document.createElement('input');
      input.setAttribute('type', 'file');
      if (meta.filetype === 'image') {
        input.setAttribute('accept', 'image/*');
      } else if (meta.filetype === 'media') {
        input.setAttribute('accept', 'video/*,audio/*');
      } else {
        input.setAttribute('accept', '*/*');
      }

      input.onchange = function () {
        const file = this.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('media', file);
        formData.append('photo', file);

        fetch('/api/upload/media', {
          method: 'POST',
          body: formData,
        })
          .then((res) => res.json())
          .then((data) => {
            const finalUrl = data.url || data.location || ('/' + data.filename);
            cb(finalUrl, { title: file.name, alt: file.name });
          })
          .catch((err) => {
            console.error("Upload error, using blob preview fallback:", err);
            const reader = new FileReader();
            reader.onload = function () {
              cb(reader.result, { title: file.name });
            };
            reader.readAsDataURL(file);
          });
      };

      input.click();
    },
    images_upload_handler: (blobInfo) => new Promise((resolve) => {
      const formData = new FormData();
      formData.append('media', blobInfo.blob(), blobInfo.filename());
      formData.append('photo', blobInfo.blob(), blobInfo.filename());

      fetch('/api/upload/media', {
        method: 'POST',
        body: formData,
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.location || data.url) {
            resolve(data.location || data.url);
          } else {
            resolve('data:' + blobInfo.blob().type + ';base64,' + blobInfo.base64());
          }
        })
        .catch(() => {
          resolve('data:' + blobInfo.blob().type + ';base64,' + blobInfo.base64());
        });
    }),
  };

  const handleEditorChange = (content) => {
    if (onChange) {
      onChange(content);
    }
  };

  // Fallback rich editor commands for offline/fallback mode
  const execCmd = (cmd, arg = null) => {
    document.execCommand(cmd, false, arg);
    if (fallbackRef.current && onChange) {
      onChange(fallbackRef.current.innerHTML);
    }
  };

  const insertLink = () => {
    const url = prompt('Enter URL link:');
    if (url) execCmd('createLink', url);
  };

  const insertImage = () => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const formData = new FormData();
        formData.append('media', file);
        formData.append('photo', file);
        fetch('/api/upload/media', { method: 'POST', body: formData })
          .then(res => res.json())
          .then(data => {
            const imgUrl = data.url || data.location || ('/' + data.filename);
            execCmd('insertImage', imgUrl);
          })
          .catch(() => {
            const reader = new FileReader();
            reader.onload = () => execCmd('insertImage', reader.result);
            reader.readAsDataURL(file);
          });
      }
    };
    fileInput.click();
  };

  if (useFallback) {
    return (
      <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#ffffff' }}>
        {/* Fallback Menu / Toolbar */}
        <div style={{ background: '#f8fafc', borderBottom: '1px solid #cbd5e1', padding: '8px 12px', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          <select onChange={(e) => execCmd('formatBlock', e.target.value)} style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}>
            <option value="p">Paragraph</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
            <option value="blockquote">Blockquote</option>
            <option value="pre">Code Block</option>
          </select>
          <button type="button" onClick={() => execCmd('bold')} style={btnStyle} title="Bold"><b>B</b></button>
          <button type="button" onClick={() => execCmd('italic')} style={btnStyle} title="Italic"><i>I</i></button>
          <button type="button" onClick={() => execCmd('underline')} style={btnStyle} title="Underline"><u>U</u></button>
          <button type="button" onClick={() => execCmd('strikeThrough')} style={btnStyle} title="Strikethrough"><s>S</s></button>
          <div style={{ width: '1px', height: '20px', background: '#cbd5e1', margin: '0 4px' }} />
          <button type="button" onClick={() => execCmd('justifyLeft')} style={btnStyle} title="Align Left">⬅</button>
          <button type="button" onClick={() => execCmd('justifyCenter')} style={btnStyle} title="Align Center">↔</button>
          <button type="button" onClick={() => execCmd('justifyRight')} style={btnStyle} title="Align Right">➡</button>
          <div style={{ width: '1px', height: '20px', background: '#cbd5e1', margin: '0 4px' }} />
          <button type="button" onClick={() => execCmd('insertUnorderedList')} style={btnStyle} title="Bullet List">• List</button>
          <button type="button" onClick={() => execCmd('insertOrderedList')} style={btnStyle} title="Numbered List">1. List</button>
          <div style={{ width: '1px', height: '20px', background: '#cbd5e1', margin: '0 4px' }} />
          <button type="button" onClick={insertLink} style={btnStyle} title="Insert Link">🔗 Link</button>
          <button type="button" onClick={insertImage} style={btnStyle} title="Insert Image">🖼 Image</button>
          <button type="button" onClick={() => execCmd('removeFormat')} style={btnStyle} title="Clear Formatting">🧹 Clear</button>
        </div>
        <div
          ref={fallbackRef}
          contentEditable
          onInput={() => onChange && onChange(fallbackRef.current.innerHTML)}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(value) }}
          style={{ minHeight: `${height - 60}px`, padding: '16px', outline: 'none', fontSize: '0.95rem', lineHeight: '1.6' }}
        />
      </div>
    );
  }

  return (
    <div style={{ border: '1px solid #cbd5e1', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <Editor
        tinymceScriptSrc="https://cdnjs.cloudflare.com/ajax/libs/tinymce/7.3.0/tinymce.min.js"
        onInit={(evt, editor) => {
          editorRef.current = editor;
        }}
        value={value}
        init={editorConfig}
        onEditorChange={handleEditorChange}
        onError={() => setUseFallback(true)}
      />
    </div>
  );
};

const btnStyle = {
  padding: '4px 10px',
  borderRadius: '4px',
  border: '1px solid #cbd5e1',
  background: '#ffffff',
  cursor: 'pointer',
  fontSize: '0.85rem',
  fontWeight: '600',
  color: '#334155',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center'
};

export default RichArticleEditor;
