import { useEffect, useRef, useState } from 'react'
import { apiRequest } from './api.js'
import BrandLogo from './BrandLogo.jsx'
import { InfoPage, SiteFooter } from './InfoPages.jsx'

const supportedDocumentExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'txt', 'xls', 'xlsx', 'ppt', 'pptx']
const documentFileAccept = '.pdf,.jpg,.jpeg,.png,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx'

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function Button({ children, className = '', ...props }) {
  return <button className={`workspace-button ${className}`} {...props}>{children}</button>
}

function Notice({ message, onDismiss }) {
  if (!message) return null
  return <div className="workspace-notice" role="status">{message}<button type="button" aria-label="Dismiss message" onClick={onDismiss}>×</button></div>
}

function WorkspaceProfile({ user, onLogout, onProfileUpdated }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(() => !user.fullName)
  const [fullName, setFullName] = useState(user.fullName || '')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const profileRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined

    function closeOnOutsideClick(event) {
      if (!profileRef.current?.contains(event.target)) setIsOpen(false)
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen])

  async function saveFullName(event) {
    event.preventDefault()
    setError('')
    setIsSaving(true)
    try {
      const updatedUser = await onProfileUpdated(fullName)
      setFullName(updatedUser.fullName || fullName)
      setIsEditing(false)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="workspace-profile" ref={profileRef}>
      <button
        ref={triggerRef}
        className="workspace-profile-trigger"
        type="button"
        aria-label={`Account menu: ${user.fullName || 'set your name'}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="workspace-profile-name">{user.fullName || 'Set your name'}</span>
        <span className="workspace-profile-chevron" aria-hidden="true">⌄</span>
      </button>
      {isOpen && <div className="workspace-profile-menu" id="workspace-profile-menu">
        <div className="workspace-profile-details">
          <strong>{user.fullName || 'Add your full name'}</strong>
          <span>{user.email}</span>
        </div>
        {isEditing || !user.fullName
          ? <form className="workspace-profile-form" onSubmit={saveFullName}>
            <label htmlFor="workspace-profile-full-name">Full name</label>
            <input
              id="workspace-profile-full-name"
              type="text"
              autoComplete="name"
              required
              maxLength={120}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
            {error && <p className="workspace-profile-error" role="alert">{error}</p>}
            <Button type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save name'}</Button>
          </form>
          : <button className="workspace-profile-edit" type="button" onClick={() => setIsEditing(true)}>Edit full name</button>}
        <Button className="workspace-profile-logout" type="button" onClick={onLogout}>Log out</Button>
      </div>}
    </div>
  )
}

function ExactTextComparison({ extractedText, isTruncated }) {
  const [referenceText, setReferenceText] = useState('')
  const [comparison, setComparison] = useState(null)

  function compareText() {
    let firstDifference = 0
    while (
      firstDifference < extractedText.length
      && firstDifference < referenceText.length
      && extractedText[firstDifference] === referenceText[firstDifference]
    ) {
      firstDifference += 1
    }
    setComparison({
      matches: firstDifference === extractedText.length && firstDifference === referenceText.length,
      firstDifference,
    })
  }

  return (
    <section className="workspace-card">
      <h2>Compare with reference text</h2>
      <label className="field-label" htmlFor="reference-text">
        Paste the reference text
        <textarea
          id="reference-text"
          maxLength={1000000}
          value={referenceText}
          onChange={(event) => {
            setReferenceText(event.target.value)
            setComparison(null)
          }}
          placeholder="Paste the text you want to compare with the extracted document text."
        />
      </label>
      <p className="workspace-disclaimer">Exact comparison: spaces, punctuation, and line breaks must match. Reference text is only held in this page and is not saved.</p>
      {isTruncated && <p className="workspace-error">The stored extracted text is limited to 1,000,000 characters, so comparison uses that stored portion only.</p>}
      <Button type="button" disabled={!referenceText} onClick={compareText}>Compare exactly</Button>
      {comparison && <p className={comparison.matches ? 'workspace-success' : 'workspace-error'} role="status">
        {comparison.matches
          ? 'Exact match.'
          : `No exact match. First difference at character ${comparison.firstDifference + 1}; extracted text has ${extractedText.length} characters and the reference has ${referenceText.length}.`}
      </p>}
    </section>
  )
}

function DocumentTable({ documents, onSelect, onDelete }) {
  if (!documents.length) return <div className="workspace-empty">No documents yet. Upload a supported file (up to 10 MB) to get started.</div>
  return (
    <div className="workspace-table-scroll">
      <table className="workspace-table">
        <thead><tr><th>Document</th><th>Format</th><th>Analyzed</th><th>Risk flags</th><th>Actions</th></tr></thead>
        <tbody>
          {documents.map((document) => {
            const highestRisk = document.analysisMode === 'demo' ? 'General review' : document.risks?.some((risk) => risk.level === 'high')
              ? 'High'
              : document.risks?.some((risk) => risk.level === 'medium') ? 'Medium' : 'Low'
            return (
              <tr key={document.id}>
                <td>{document.originalName}</td>
                <td>{document.format?.toUpperCase()}</td>
                <td>{formatDate(document.analyzedAt)}</td>
                <td><span className={`risk-badge ${document.analysisMode === 'demo' ? 'demo' : highestRisk.toLowerCase()}`}>{highestRisk}</span></td>
                <td className="workspace-actions">
                  <Button className="text-button" type="button" onClick={() => onSelect(document)}>View results</Button>
                  {onDelete && <Button className="danger-text" type="button" onClick={() => onDelete(document)}>Delete</Button>}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function AnalysisPage({ document, onBack, onAskProfessional }) {
  const [copyStatus, setCopyStatus] = useState('')

  async function copyExtractedText() {
    try {
      if (typeof navigator.clipboard?.writeText !== 'function') {
        setCopyStatus('Copy is unavailable here. Select the text and copy it manually.')
        return
      }
      await navigator.clipboard.writeText(document.extractedText)
      setCopyStatus('Extracted text copied.')
    } catch {
      setCopyStatus('Could not copy automatically. Select the text and press Ctrl+C or Command+C.')
    }
  }

  if (!document) return <section className="workspace-card"><p>Select a document to view its analysis.</p></section>
  const isGeneralReview = document.analysisMode === 'demo'
  return (
    <main className="workspace-main">
      <div className="workspace-title-row">
        <div><button className="back-link" type="button" onClick={onBack}>← Documents</button><h1>{document.originalName}</h1><p>{isGeneralReview ? 'General text review' : 'AI-assisted preliminary review'} · {formatDate(document.analyzedAt)}</p></div>
        <Button className="primary-workspace-button" type="button" onClick={() => onAskProfessional(document)}>Ask a legal professional</Button>
      </div>
      <section className="workspace-card">
        <h2>Plain-language summary</h2>
        <p className="analysis-copy">{document.summary}</p>
      </section>
      {isGeneralReview && <section className="workspace-card">
        <h2>General feedback</h2>
        {document.generalFeedback?.length
          ? <div className="analysis-list">{document.generalFeedback.map((item, index) => (
            <article className="analysis-item" key={`${item.topic}-${index}`}>
              <h3>{item.topic}</h3>
              <blockquote>{item.excerpt}</blockquote>
              <p>{item.feedback}</p>
            </article>
          ))}</div>
          : <p>No common contract topics matched the extracted text. You can still review the extracted text below.</p>}
      </section>}
      {(document.clauses?.length > 0 || !isGeneralReview) && <section className="workspace-card">
        <h2>Key clauses</h2>
        {document.clauses?.length ? <div className="analysis-list">{document.clauses.map((clause, index) => (
          <article className="analysis-item" key={`${clause.category}-${index}`}><h3>{clause.category}</h3><blockquote>{clause.text}</blockquote><p>{clause.explanation}</p></article>
        ))}</div> : <p>No key clauses were identified.</p>}
      </section>}
      {!isGeneralReview && <section className="workspace-card">
        <h2>Potential risks</h2>
        {document.risks?.length ? <div className="analysis-list">{document.risks.map((risk, index) => (
          <article className="analysis-item" key={`${risk.text}-${index}`}><span className={`risk-badge ${risk.level}`}>{risk.level} risk</span><h3>{risk.text}</h3><p>{risk.explanation}</p></article>
        ))}</div> : <p>No specific risk flags were returned. This does not guarantee that the document is safe.</p>}
      </section>}
      {(document.terms?.length > 0 || !isGeneralReview) && <section className="workspace-card">
        <h2>Legal terms</h2>
        {document.terms?.length ? <dl className="term-list">{document.terms.map((term) => <div key={term.term}><dt>{term.term}</dt><dd>{term.definition}</dd></div>)}</dl> : <p>No legal terms were identified.</p>}
      </section>}
      {document.knowledgeSources?.length > 0 && <section className="workspace-card">
        <h2>Background sources retrieved</h2>
        <p className="workspace-disclaimer">General reference material used as issue-spotting context. These sources may not apply to your document or jurisdiction.</p>
        <ul className="knowledge-source-list">{document.knowledgeSources.map((source) => <li key={source.id}>
          <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
          <span>{source.publisher} — {source.scopeNote}</span>
        </li>)}</ul>
      </section>}
      {document.extractedText && <ExactTextComparison
        key={document.id}
        extractedText={document.extractedText}
        isTruncated={document.extractedTextTruncated}
      />}
      {document.extractedText && <details className="workspace-card extracted-document">
        <summary>Extracted document text</summary>
        <Button type="button" className="text-button" onClick={copyExtractedText}>Copy text</Button>
        {copyStatus && <p className={copyStatus.startsWith('Extracted') ? 'workspace-success' : 'workspace-error'} role="status">{copyStatus}</p>}
        <pre tabIndex={0} aria-label="Extracted document text">{document.extractedText}</pre>
      </details>}
    </main>
  )
}

function UserHome({ documents, onUpload, onSelect, onNavigate, isUploading }) {
  const fileInput = useRef(null)
  return (
    <main className="workspace-main">
      <section className="workspace-hero">
        <div><span className="workspace-eyebrow">Understand. Analyze. Protect.</span><h1>Legal document review, made clearer.</h1><p>Upload a PDF, image, Word file, text file, spreadsheet, or presentation to extract text and get a plain-language review.</p>        <p className="workspace-disclaimer">AI analysis is preliminary and cannot certify a document as genuine, valid, or enforceable. Extracted text is sent to the configured AI provider and stored in your MongoDB workspace.</p></div>
        <div>
          <Button className="primary-workspace-button" type="button" disabled={isUploading} onClick={() => fileInput.current?.click()}>{isUploading ? 'Analyzing…' : 'Upload a document'}</Button>
          <input ref={fileInput} className="visually-hidden" type="file" accept={documentFileAccept} onChange={onUpload} />
          <small className="upload-hint">PDF, JPG/PNG, DOC/DOCX, TXT, XLS/XLSX, PPT/PPTX · 10 MB max · English OCR, scanned PDFs up to 30 pages</small>
        </div>
      </section>
      <div className="workspace-section-heading"><h2>Recent documents</h2><Button className="text-button" type="button" onClick={() => onNavigate('documents')}>View all</Button></div>
      <section className="workspace-card"><DocumentTable documents={documents.slice(0, 5)} onSelect={onSelect} onDelete={null} /></section>
    </main>
  )
}

function UserDocuments({ documents, onSelect, onDelete, onUpload, isUploading }) {
  const fileInput = useRef(null)
  return (
    <main className="workspace-main">
      <div className="workspace-title-row"><div><h1>My documents</h1><p>Analysis results and document history.</p></div><Button className="primary-workspace-button" disabled={isUploading} type="button" onClick={() => fileInput.current?.click()}>{isUploading ? 'Analyzing…' : 'Upload a document'}</Button>
        <input ref={fileInput} className="visually-hidden" type="file" accept={documentFileAccept} onChange={onUpload} />
      </div>
      <section className="workspace-card"><DocumentTable documents={documents} onSelect={onSelect} onDelete={onDelete} /></section>
    </main>
  )
}

function ChatPage({ documents, conversations, onSend, onDelete, isSending }) {
  const [conversationId, setConversationId] = useState('')
  const [documentId, setDocumentId] = useState('')
  const [question, setQuestion] = useState('')
  const [error, setError] = useState('')
  const activeConversation = conversations.find((item) => item._id === conversationId)
  const activeDocumentId = activeConversation?.document?._id || activeConversation?.document || documentId
  const messages = activeConversation?.messages || []

  async function submit(event) {
    event.preventDefault()
    if (!activeDocumentId || !question.trim()) return
    setError('')
    try {
      const result = await onSend({ documentId: activeDocumentId, conversationId, question: question.trim() })
      setConversationId(result.conversationId)
      setQuestion('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="workspace-main chat-workspace">
      <div className="workspace-title-row"><div><h1>Ask LexAI</h1><p>Ask questions about an analyzed document. You can also request a human professional review.</p></div></div>
      <div className="chat-workspace-grid">
        <aside className="workspace-card conversation-list">
          <h2>Conversation history</h2>
          {conversations.map((conversation) => <div className="conversation-entry" key={conversation._id}>
            <button type="button" className={conversation._id === conversationId ? 'selected' : ''} onClick={() => setConversationId(conversation._id)}>{conversation.title}<small>{conversation.document?.originalName || 'Document'}</small></button>
            <button type="button" aria-label="Delete conversation" onClick={() => {
              if (conversation._id === conversationId) {
                setConversationId('')
                setDocumentId('')
              }
              onDelete(conversation._id)
            }}>×</button>
          </div>)}
          <Button type="button" className="text-button" onClick={() => { setConversationId(''); setDocumentId('') }}>New conversation</Button>
        </aside>
        <section className="workspace-card conversation-panel">
          <label className="field-label">Document
            <select value={activeDocumentId} onChange={(event) => { setDocumentId(event.target.value); setConversationId('') }}>
              <option value="">Select an analyzed document</option>
              {documents.map((document) => <option key={document.id} value={document.id}>{document.originalName}</option>)}
            </select>
          </label>
          <div className="conversation-messages" aria-live="polite">
            {messages.map((message, index) => <article className={`conversation-message ${message.role}`} key={`${message.createdAt || index}-${index}`}><strong>{message.role === 'user' ? 'You' : 'LexAI'}</strong><p>{message.text}</p></article>)}
            {!messages.length && <p className="workspace-empty">Select a document and ask a question to begin.</p>}
          </div>
          {error && <p className="workspace-error" role="alert">{error}</p>}
          <form className="question-form" onSubmit={submit}>
            <textarea required maxLength={4000} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a question about this document…" />
            <Button className="primary-workspace-button" disabled={isSending || !activeDocumentId} type="submit">{isSending ? 'Thinking…' : 'Send'}</Button>
          </form>
          <p className="workspace-disclaimer">LexAI provides general information, not legal advice.</p>
        </section>
      </div>
    </main>
  )
}

function ProfessionalHelp({ documents, questions, selectedDocument, onSubmit }) {
  const [question, setQuestion] = useState('')
  const [documentId, setDocumentId] = useState(selectedDocument?.id || '')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSent(false)
    try {
      await onSubmit({ question: question.trim(), documentId: documentId || undefined })
      setQuestion('')
      setSent(true)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="workspace-main">
      <div className="workspace-title-row"><div><h1>Professional help</h1><p>Send a question for a legal professional to review. Response times may vary.</p></div></div>
      <section className="workspace-card">
        <h2>Ask a legal professional</h2>
        <form className="professional-question-form" onSubmit={submit}>
          <label className="field-label">Related document (optional)
            <select value={documentId} onChange={(event) => setDocumentId(event.target.value)}><option value="">No document selected</option>{documents.map((document) => <option key={document.id} value={document.id}>{document.originalName}</option>)}</select>
          </label>
          <label className="field-label">Your question<textarea required maxLength={4000} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Describe what you need help understanding…" /></label>
          {error && <p className="workspace-error" role="alert">{error}</p>}
          {sent && <p className="workspace-success" role="status">Your question was sent to the professional inbox.</p>}
          <Button type="submit" className="primary-workspace-button">Send question</Button>
        </form>
      </section>
      <section className="workspace-card"><h2>Your questions</h2>
        {!questions.length ? <p className="workspace-empty">You have not asked a professional a question yet.</p> : questions.map((item) => <article className="question-ticket" key={item._id}>
          <div className="ticket-heading"><strong>{item.document?.originalName || 'General question'}</strong><span className={`ticket-status ${item.status}`}>{item.status}</span></div>
          <p>{item.question}</p>
          {item.answer && <div className="professional-answer"><strong>Professional response</strong><p>{item.answer}</p><small>{item.professional?.email || 'Legal professional'} · {formatDate(item.updatedAt)}</small></div>}
        </article>)}
      </section>
    </main>
  )
}

function ProfessionalInbox({ questions, onAnswer }) {
  const [answers, setAnswers] = useState({})
  const [error, setError] = useState('')
  const [sendingId, setSendingId] = useState('')

  async function submit(event, question) {
    event.preventDefault()
    const answer = answers[question._id]?.trim()
    if (!answer) return
    setError('')
    setSendingId(question._id)
    try {
      await onAnswer(question._id, answer)
      setAnswers((current) => ({ ...current, [question._id]: '' }))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSendingId('')
    }
  }

  return (
    <main className="workspace-main">
      <div className="workspace-title-row"><div><h1>Professional inbox</h1><p>Respond to users requesting human legal guidance.</p></div></div>
      {error && <p className="workspace-error" role="alert">{error}</p>}
      {!questions.length && <section className="workspace-card workspace-empty">There are no open questions at this time.</section>}
      {questions.map((item) => <section className="workspace-card professional-ticket" key={item._id}>
        <div className="ticket-heading"><div><strong>{item.owner?.email || 'User'}</strong><p>{item.document?.originalName || 'General question'} · {formatDate(item.createdAt)}</p></div><span className="ticket-status open">Open</span></div>
        <p className="ticket-question">{item.question}</p>
        {item.document?.extractedText && <details><summary>View user-provided document text</summary><pre>{item.document.extractedText}</pre></details>}
        <form className="professional-question-form" onSubmit={(event) => submit(event, item)}>
          <label className="field-label">Response<textarea required maxLength={12000} value={answers[item._id] || ''} onChange={(event) => setAnswers((current) => ({ ...current, [item._id]: event.target.value }))} placeholder="Write a helpful response. Avoid creating an attorney-client relationship." /></label>
          <Button className="primary-workspace-button" type="submit" disabled={sendingId === item._id}>{sendingId === item._id ? 'Sending…' : 'Send response'}</Button>
        </form>
      </section>)}
    </main>
  )
}

function AdminDashboard({ users, logs, onUpdateUser, onCreate, onDeleteUser }) {
  const [error, setError] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  async function update(user, change) {
    setError('')
    try {
      await onUpdateUser(user.id || user._id, change)
    } catch (requestError) {
      setError(requestError.message)
    }
  }
  async function remove(user) {
    if (!window.confirm(`Permanently delete ${user.email} and their related documents and questions?`)) return
    setError('')
    try {
      await onDeleteUser(user.id || user._id)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="workspace-main">
      <div className="workspace-title-row"><div><h1>Admin dashboard</h1><p>Manage accounts, assign roles, and review audit activity.</p></div><Button className="primary-workspace-button" type="button" onClick={() => setShowCreateForm((shown) => !shown)}>{showCreateForm ? 'Cancel' : 'Create account'}</Button></div>
      {error && <p className="workspace-error" role="alert">{error}</p>}
      {showCreateForm && <section className="workspace-card">
        <h2>Create account</h2>
        <form className="admin-create-form" onSubmit={async (event) => {
          event.preventDefault()
          const formElement = event.currentTarget
          const form = new FormData(formElement)
          setError('')
          try {
            const result = await apiRequest('/api/admin/users', {
              method: 'POST',
              body: {
                fullName: form.get('fullName'),
                email: form.get('email'),
                phoneNumber: form.get('phoneNumber'),
                password: form.get('password'),
                role: form.get('role'),
              },
            })
            await onCreate(result.user)
            formElement.reset()
            setShowCreateForm(false)
          } catch (requestError) {
            setError(requestError.message)
          }
        }}>
          <label className="field-label">Full name<input name="fullName" type="text" autoComplete="name" required maxLength={120} /></label>
          <label className="field-label">Email<input name="email" type="email" required maxLength={254} /></label>
          <label className="field-label">Phone number<input name="phoneNumber" type="tel" required pattern="\+?[0-9\s().-]{8,20}" /></label>
          <label className="field-label">Temporary password<input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label>
          <label className="field-label">Role<select name="role" defaultValue="user"><option value="user">User</option><option value="legal_professional">Legal professional</option><option value="admin">Admin</option></select></label>
          <Button className="primary-workspace-button" type="submit">Create account</Button>
        </form>
      </section>}
      <section className="workspace-card"><h2>Accounts</h2>
        <div className="workspace-table-scroll"><table className="workspace-table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{users.map((user) => <tr key={user.id || user._id}>
            <td>{user.fullName || '—'}</td><td>{user.email}</td><td>{user.phoneNumber}</td>
            <td><select aria-label={`Role for ${user.email}`} value={user.role} onChange={(event) => update(user, { role: event.target.value })}><option value="user">User</option><option value="legal_professional">Legal professional</option><option value="admin">Admin</option></select></td>
            <td>{user.isActive ? 'Active' : 'Disabled'}</td>
            <td className="workspace-actions"><Button className="text-button" type="button" onClick={() => update(user, { isActive: !user.isActive })}>{user.isActive ? 'Disable' : 'Enable'}</Button><Button className="danger-text" type="button" onClick={() => remove(user)}>Delete</Button></td>
          </tr>)}</tbody>
        </table></div>
      </section>
      <section className="workspace-card"><h2>Audit log</h2>
        {!logs.length ? <p className="workspace-empty">No audit activity has been recorded.</p> : <div className="audit-list">{logs.map((log) => <div className="audit-row" key={log._id}><strong>{log.action}</strong><span>{log.actor?.email || 'System'}</span><span>{log.targetType} {log.targetId}</span><time>{formatDate(log.createdAt)}</time></div>)}</div>}
      </section>
    </main>
  )
}

export default function Workspace({ user, onLogout, onProfileUpdated }) {
  const [page, setPage] = useState(() => user.role === 'admin' ? 'admin' : user.role === 'legal_professional' ? 'inbox' : 'home')
  const [documents, setDocuments] = useState([])
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [conversations, setConversations] = useState([])
  const [questions, setQuestions] = useState([])
  const [users, setUsers] = useState([])
  const [logs, setLogs] = useState([])
  const [notice, setNotice] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [isSending, setIsSending] = useState(false)

  function navigateToPage(nextPage) {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [page])

  async function loadUserData() {
    const result = await apiRequest('/api/documents')
    setDocuments(result.documents)
    const [chatResult, questionResult] = await Promise.all([
      apiRequest('/api/conversations'),
      apiRequest('/api/professional-questions/mine'),
    ])
    setConversations(chatResult.conversations)
    setQuestions(questionResult.questions)
  }

  async function loadAdminData() {
    const [userResult, logResult] = await Promise.all([
      apiRequest('/api/admin/users'),
      apiRequest('/api/admin/audit-logs'),
    ])
    setUsers(userResult.users)
    setLogs(logResult.logs)
  }

  async function loadProfessionalData() {
    const result = await apiRequest('/api/professional-questions')
    setQuestions(result.questions)
  }

  useEffect(() => {
    let active = true
    const load = user.role === 'admin' ? loadAdminData
      : user.role === 'legal_professional' ? loadProfessionalData
        : loadUserData
    load().catch((error) => {
      if (active) setNotice(error.message)
    })
    return () => { active = false }
  }, [user.id, user.role])

  const navItems = user.role === 'admin'
    ? [{ id: 'admin', label: 'Admin dashboard' }]
    : user.role === 'legal_professional'
      ? [{ id: 'inbox', label: 'Professional inbox' }]
      : [
        { id: 'home', label: 'Overview' },
        { id: 'documents', label: 'My documents' },
        { id: 'chat', label: 'AI chat & history' },
        { id: 'support', label: 'Professional help' },
      ]

  async function uploadFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!supportedDocumentExtensions.includes(extension)) {
      setNotice('Supported files are PDF, JPG/JPEG, PNG, DOC/DOCX, TXT, XLS/XLSX, and PPT/PPTX.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setNotice('Files must be 10 MB or smaller.')
      return
    }
    const formData = new FormData()
    formData.append('document', file)
    setIsUploading(true)
    setNotice('')
    try {
      const result = await apiRequest('/api/documents', { method: 'POST', body: formData })
      const documentEntry = { ...result.document }
      delete documentEntry.extractedText
      setDocuments((current) => [documentEntry, ...current.filter((item) => item.id !== result.document.id)])
      setSelectedDocument(result.document)
      setPage('analysis')
      setNotice('')
    } catch (error) {
      setNotice(error.message)
    } finally {
      setIsUploading(false)
    }
  }

  async function selectDocument(document) {
    try {
      const result = await apiRequest(`/api/documents/${document.id}`)
      setSelectedDocument(result.document)
      setPage('analysis')
    } catch (error) {
      setNotice(error.message)
    }
  }

  async function deleteDocument(document) {
    if (!window.confirm(`Delete "${document.originalName}" and its related history?`)) return
    try {
      await apiRequest(`/api/documents/${document.id}`, { method: 'DELETE' })
      setDocuments((current) => current.filter((item) => item.id !== document.id))
      setConversations((current) => current.filter((item) => item.document?._id !== document.id))
      setNotice('Document deleted.')
    } catch (error) {
      setNotice(error.message)
    }
  }

  async function sendChat({ documentId, conversationId, question }) {
    setIsSending(true)
    try {
      const result = await apiRequest(`/api/documents/${documentId}/chat`, {
        method: 'POST',
        body: { question, ...(conversationId ? { conversationId } : {}) },
      })
      const document = documents.find((item) => item.id === documentId)
      setConversations((current) => {
        const existing = current.find((item) => item._id === result.conversationId)
        const updated = {
          _id: result.conversationId,
          title: existing?.title || question.slice(0, 120),
          document: { _id: documentId, originalName: document?.originalName || 'Document' },
          messages: result.messages,
          updatedAt: new Date().toISOString(),
        }
        return [updated, ...current.filter((item) => item._id !== result.conversationId)]
      })
      return result
    } finally {
      setIsSending(false)
    }
  }

  async function deleteConversation(conversationId) {
    try {
      await apiRequest(`/api/conversations/${conversationId}`, { method: 'DELETE' })
      setConversations((current) => current.filter((item) => item._id !== conversationId))
    } catch (error) {
      setNotice(error.message)
    }
  }

  async function askProfessional({ question, documentId }) {
    const result = await apiRequest('/api/professional-questions', { method: 'POST', body: { question, documentId } })
    setQuestions((current) => [result.question, ...current])
  }

  async function answerQuestion(questionId, answer) {
    const result = await apiRequest(`/api/professional-questions/${questionId}/answer`, { method: 'POST', body: { answer } })
    setQuestions((current) => current.filter((item) => item._id !== result.question._id))
    setNotice('Your response was sent to the user.')
  }

  async function updateUser(userId, changes) {
    const result = await apiRequest(`/api/admin/users/${userId}`, { method: 'PATCH', body: changes })
    setUsers((current) => current.map((item) => (item.id || item._id) === userId ? { ...item, ...result.user } : item))
    const logsResult = await apiRequest('/api/admin/audit-logs')
    setLogs(logsResult.logs)
  }

  async function createUser(user) {
    setUsers((current) => [user, ...current])
    const logsResult = await apiRequest('/api/admin/audit-logs')
    setLogs(logsResult.logs)
  }

  async function deleteUser(userId) {
    await apiRequest(`/api/admin/users/${userId}`, { method: 'DELETE' })
    setUsers((current) => current.filter((item) => (item.id || item._id) !== userId))
    const logsResult = await apiRequest('/api/admin/audit-logs')
    setLogs(logsResult.logs)
  }

  return (
    <div className="workspace-shell">
      <header className="workspace-header">
        <a className="workspace-brand" href="#" onClick={(event) => { event.preventDefault(); navigateToPage(navItems[0].id) }} aria-label="LexAI workspace home"><BrandLogo className="workspace-logo" /></a>
        <nav className="workspace-nav" aria-label="Workspace navigation">{navItems.map((item) => <button key={item.id} className={page === item.id ? 'active' : ''} aria-current={page === item.id ? 'page' : undefined} type="button" onClick={() => navigateToPage(item.id)}>{item.label}</button>)}</nav>
        <WorkspaceProfile user={user} onLogout={onLogout} onProfileUpdated={onProfileUpdated} />
      </header>
      <Notice message={notice} onDismiss={() => setNotice('')} />
      {user.role === 'user' && page === 'home' && <UserHome documents={documents} onUpload={uploadFile} onSelect={selectDocument} onNavigate={setPage} isUploading={isUploading} />}
      {user.role === 'user' && page === 'documents' && <UserDocuments documents={documents} onSelect={selectDocument} onDelete={deleteDocument} onUpload={uploadFile} isUploading={isUploading} />}
      {user.role === 'user' && page === 'analysis' && <AnalysisPage document={selectedDocument} onBack={() => setPage('documents')} onAskProfessional={(document) => { setSelectedDocument(document); setPage('support') }} />}
      {user.role === 'user' && page === 'chat' && <ChatPage documents={documents} conversations={conversations} onSend={sendChat} onDelete={deleteConversation} isSending={isSending} />}
      {user.role === 'user' && page === 'support' && <ProfessionalHelp documents={documents} questions={questions} selectedDocument={selectedDocument} onSubmit={askProfessional} />}
      {user.role === 'legal_professional' && page === 'inbox' && <ProfessionalInbox questions={questions} onAnswer={answerQuestion} />}
      {user.role === 'admin' && page === 'admin' && <AdminDashboard users={users} logs={logs} onUpdateUser={updateUser} onCreate={createUser} onDeleteUser={deleteUser} />}
      {['about', 'how-it-works', 'faq', 'contact', 'privacy', 'terms'].includes(page) && <InfoPage
        page={page}
        onNavigate={navigateToPage}
        isSignedIn
        workspaceHome={navItems[0].id}
        workspaceAction={user.role === 'user' ? 'documents' : navItems[0].id}
        canAskProfessional={user.role === 'user'}
      />}
      <SiteFooter onNavigate={navigateToPage} isSignedIn workspaceHome={navItems[0].id} />
    </div>
  )
}
