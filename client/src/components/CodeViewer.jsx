import React, { useState } from 'react'

const s = {
  pre: { margin: 0, fontFamily: 'monospace', fontSize: 13 },
  line: (active, hasComment) => ({
    display: 'flex',
    cursor: 'pointer',
    background: active ? '#ddf4ff' : hasComment ? '#fff8c5' : 'transparent',
    borderLeft: active ? '3px solid #0969da' : hasComment ? '3px solid #0969da' : '3px solid transparent',
    transition: 'background 0.1s',
  }),
  lineNum: { color: '#6e7781', minWidth: 44, padding: '2px 12px 2px 8px', textAlign: 'right', userSelect: 'none', fontSize: 12 },
  lineContent: { color: '#1f2328', padding: '2px 12px 2px 0', flex: 1, whiteSpace: 'pre', overflow: 'hidden' },
  commentBox: { background: '#f6f8fa', borderTop: '1px solid #d0d7de', borderBottom: '1px solid #d0d7de', padding: 12 },
  textarea: { width: '100%', background: '#ffffff', border: '1px solid #d0d7de', borderRadius: 6, padding: '8px 12px', color: '#1f2328', fontSize: 13, fontFamily: 'inherit', resize: 'vertical', height: 70, outline: 'none' },
  btnRow: { display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' },
  addBtn: { background: '#1f883d', border: 'none', borderRadius: 6, padding: '6px 14px', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' },
  cancelBtn: { background: 'transparent', border: '1px solid #d0d7de', borderRadius: 6, padding: '6px 14px', color: '#656d76', fontSize: 12, cursor: 'pointer' },
  header: { background: '#ffffff', borderBottom: '1px solid #d0d7de', padding: '8px 16px', color: '#656d76', fontSize: 12, fontWeight: 600 },
}

export default function CodeViewer({ code, comments, activeCommentLine, onLineClick, onAddComment }) {
  const [commentText, setCommentText] = useState('')
  const lines = code ? code.split('\n') : []
  const commentsByLine = {}
  comments.forEach(c => {
    if (!commentsByLine[c.lineNumber]) commentsByLine[c.lineNumber] = 0
    if (!c.parentCommentId) commentsByLine[c.lineNumber]++
  })

  const handleSubmit = async (lineNumber) => {
    if (!commentText.trim()) return
    await onAddComment(lineNumber, commentText.trim())
    setCommentText('')
    onLineClick(null)
  }

  return (
    <div>
      <div style={s.header}>Code ({lines.length} lines)</div>
      <div style={{ overflowX: 'auto' }}>
        {lines.map((line, idx) => {
          const lineNum = idx + 1
          const isActive = activeCommentLine === lineNum
          const hasComment = commentsByLine[lineNum] > 0
          return (
            <React.Fragment key={lineNum}>
              <div style={s.line(isActive, hasComment)} onClick={() => onLineClick(lineNum)}>
                <span style={s.lineNum}>{lineNum}</span>
                <span style={s.lineContent}>{line || ' '}</span>
                {hasComment && <span style={{ color: '#0969da', fontSize: 11, padding: '2px 8px', alignSelf: 'center' }}>{commentsByLine[lineNum]}</span>}
              </div>
              {isActive && (
                <div style={s.commentBox} onClick={e => e.stopPropagation()}>
                  <textarea
                    style={s.textarea}
                    placeholder={`Comment on line ${lineNum}...`}
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    autoFocus
                  />
                  <div style={s.btnRow}>
                    <button style={s.cancelBtn} onClick={() => { setCommentText(''); onLineClick(null) }}>Cancel</button>
                    <button style={s.addBtn} onClick={() => handleSubmit(lineNum)}>Add Comment</button>
                  </div>
                </div>
              )}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}
