import FeatureIcon from './FeatureIcon.jsx'

const navigationItems = [
  { id: 'about', label: 'About' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
]

const pageDetails = {
  about: {
    eyebrow: 'About LexAI',
    title: 'Clearer documents. More informed next steps.',
    intro: 'LexAI helps people understand the language in legal documents and decide what questions to ask next.',
  },
  'how-it-works': {
    eyebrow: 'How it works',
    title: 'From document to understanding, step by step.',
    intro: 'A practical first review can help you find important details. LexAI combines text extraction, AI-generated explanations, and an option to ask a human legal professional.',
  },
  faq: {
    eyebrow: 'Frequently asked questions',
    title: 'Answers before you get started.',
    intro: 'Learn what LexAI can do, what it cannot do, and how your document is handled.',
  },
  contact: {
    eyebrow: 'Contact and support',
    title: 'Find the right way to get help.',
    intro: 'Get guidance about a document through the professional-help workflow, or contact the team that operates your LexAI service for account support.',
  },
  privacy: {
    eyebrow: 'Privacy',
    title: 'Your documents deserve careful handling.',
    intro: 'This page explains what the current LexAI application processes and where it goes. The organization operating your deployment should review and customize this notice before public launch.',
  },
  terms: {
    eyebrow: 'Terms of use',
    title: 'Use LexAI as an informational tool.',
    intro: 'These plain-language terms describe the current product. They are a product summary, not a substitute for terms reviewed by the organization operating this service.',
  },
}

function LinkButton({ page, onNavigate, children, className = '' }) {
  return <button className={`info-link-button ${className}`} type="button" onClick={() => onNavigate(page)}>{children}</button>
}

function AboutContent({ onNavigate, workspaceAction }) {
  return (
    <>
      <section className="info-card info-mission">
        <span className="info-card-number">Our purpose</span>
        <h2>Make complex wording easier to question.</h2>
        <p>Legal documents can be difficult to understand, especially when professional help is hard to access. LexAI is designed to explain document text in everyday language, surface clauses that may deserve attention, and provide a route to ask a legal professional.</p>
      </section>
      <div className="info-card-grid">
        <article className="info-card"><FeatureIcon className="info-card-icon" name="extract" /><h2>Plain-language review</h2><p>Get a summary, explanations of selected clauses, possible risk flags, and definitions of legal terms in the document.</p></article>
        <article className="info-card"><FeatureIcon className="info-card-icon" name="question" /><h2>Ask follow-up questions</h2><p>Ask LexAI about extracted document text, or send a question to a human legal professional through the professional-help workflow.</p></article>
        <article className="info-card"><FeatureIcon className="info-card-icon" name="review" /><h2>Know the limits</h2><p>AI output may be incomplete or incorrect. LexAI does not certify authenticity, legality, or enforceability and does not replace independent legal advice.</p></article>
      </div>
      <section className="info-callout"><div><h2>Ready to take a closer look?</h2><p>Start with a supported document and review the results with care.</p></div><LinkButton page={workspaceAction || 'signup'} onNavigate={onNavigate} className="primary-info-link">{workspaceAction ? 'Open my workspace' : 'Create an account'}</LinkButton></section>
    </>
  )
}

function HowItWorksContent({ onNavigate, workspaceAction }) {
  const steps = [
    ['upload', 'Upload', 'Choose a PDF, JPG/PNG, DOC/DOCX, TXT, XLS/XLSX, or PPT/PPTX file up to 10 MB. OCR extracts English text from images and scanned PDFs.'],
    ['extract', 'Extract', 'The server checks the file type and size, then extracts readable text. Files that cannot be read are rejected with an explanation.'],
    ['review', 'Review', 'AI creates a plain-language summary, highlights selected clauses, flags possible risks, and defines legal terms. Treat these as pointers, not conclusions.'],
    ['chat', 'Ask', 'Ask LexAI a question about an analyzed document, or submit a question for the legal-professional inbox and follow the response in your account.'],
  ]
  return (
    <>
      <section className="info-steps">
        {steps.map(([icon, title, description]) => <article className="info-step" key={title}>
          <span className="info-step-icon"><FeatureIcon name={icon} /></span>
          <div><h2>{title}</h2><p>{description}</p></div>
        </article>)}
      </section>
      <div className="info-warning"><strong>Important:</strong> automated review cannot determine whether a document is genuine, signed by the right people, legally valid, or enforceable. Ask a qualified professional for advice about your situation.</div>
      <section className="info-callout"><div><h2>See what is in your document</h2><p>Sign in to upload a document or return to your workspace.</p></div><LinkButton page={workspaceAction || 'signup'} onNavigate={onNavigate} className="primary-info-link">{workspaceAction ? 'Open my workspace' : 'Get started'}</LinkButton></section>
    </>
  )
}

function FaqContent({ onNavigate }) {
  const questions = [
    ['Does LexAI prove that a document is real?', 'No. LexAI reviews extracted text only. It cannot verify the source, signatures, identity of the parties, authenticity, legal validity, or enforceability of a document.'],
    ['Which files can I upload?', 'The application accepts PDF, JPG/JPEG, PNG, DOC/DOCX, TXT, XLS/XLSX, and PPT/PPTX files up to 10 MB. English OCR is used for images and scanned PDFs up to 30 pages; clear, upright pages produce the best results. AI analysis is currently intended for English text.'],
    ['Can I compare extracted text with my own text?', 'Yes. Open an analyzed document, paste your reference text into Compare with reference text, and choose Compare exactly. Spaces, punctuation, and line breaks must match. The pasted reference stays in the page and is not saved.'],
    ['Is the AI analysis legal advice?', 'No. It is general information to help you understand wording and identify questions. It may miss context or be wrong. Consult a qualified legal professional before making decisions.'],
    ['What happens to my document text?', 'The server extracts the text, sends relevant text to the configured OpenAI service for analysis or chat, and stores extracted text and results in the configured MongoDB database for your account. See the Privacy page.'],
    ['Can I ask a real person a question?', 'Yes. Sign in, open Professional help, and submit your question. A legal professional with the appropriate account role can respond in their inbox. Availability and response time depend on the service operator.'],
    ['How do I access the professional or admin view?', 'Accounts start with the user role. An administrator assigns legal_professional or admin access. The server enforces each role; signing in again refreshes the role displayed in the workspace.'],
    ['Can I delete an uploaded document?', 'Signed-in users can delete documents and related conversations from My documents. Administrators can manage accounts. Contact the service operator for account-level data requests or assistance.'],
  ]
  return (
    <>
      <section className="info-faq-list">
        {questions.map(([question, answer]) => <details className="info-faq-item" key={question}>
          <summary>{question}<span aria-hidden="true">+</span></summary>
          <p>{answer}</p>
        </details>)}
      </section>
      <section className="info-callout"><div><h2>Still have a question?</h2><p>Ask a legal professional about your document from your signed-in workspace.</p></div><LinkButton page="contact" onNavigate={onNavigate} className="primary-info-link">Contact and support</LinkButton></section>
    </>
  )
}

function ContactContent({ onNavigate, canAskProfessional }) {
  return (
    <>
      <div className="info-card-grid contact-card-grid">
        <article className="info-card"><span className="info-card-number">Document questions</span><h2>Ask a legal professional</h2><p>For help understanding a particular document, submit a question from the Professional help page. You can optionally link one of your analyzed documents.</p>{canAskProfessional ? <LinkButton page={canAskProfessional === true ? 'support' : canAskProfessional} onNavigate={onNavigate} className="inline-info-link">{canAskProfessional === true ? 'Open Professional help' : 'Create an account to ask'}</LinkButton> : <p className="info-muted">Professional help is available from a user workspace.</p>}</article>
        <article className="info-card"><span className="info-card-number">Account and access</span><h2>Contact your service operator</h2><p>Account support and data requests are handled by the organization operating this LexAI deployment. Its contact details should be provided alongside this service.</p><p className="info-muted">No support email or phone has been configured in this application.</p></article>
      </div>
      <div className="info-warning">Do not use this site to submit urgent legal deadlines or emergencies. Contact an appropriate local legal professional or service directly.</div>
    </>
  )
}

function PrivacyContent() {
  return (
    <div className="legal-content">
      <p className="legal-updated">Product information · Review and complete this notice before public launch</p>
      <p>This notice describes data handling implemented by the current LexAI application. It does not identify the organization responsible for a specific deployment, establish a legal retention period, or replace a jurisdiction-specific privacy notice.</p>
      <h2>Information processed</h2>
      <ul>
        <li><strong>Account data:</strong> full name, email address, phone number, role, account status, and timestamps.</li>
        <li><strong>Credentials:</strong> passwords are stored as bcrypt hashes; the original password is not stored. Authentication uses a signed, HTTP-only session cookie.</li>
        <li><strong>Documents:</strong> uploaded PDF, image, Word, text, spreadsheet, or presentation files are processed in memory to extract text. Extracted text, file name, size, analysis, and timestamps are stored in MongoDB. Reference text entered into the exact comparison tool is not saved.</li>
        <li><strong>Requests:</strong> document questions, AI chat messages, professional questions and responses, and administrative activity are stored to provide the service.</li>
        <li><strong>Technical data:</strong> the audit log records event types, actor references, target identifiers, timestamps, and request IP addresses.</li>
      </ul>
      <h2>AI processing and storage</h2>
      <p>Extracted document text is sent from the server to the OpenAI API configured by the service operator for document analysis and AI chat. The application stores account and workspace data in the operator-configured MongoDB database. The operator should review the providers’ current terms, data-processing settings, and regional requirements before enabling the service.</p>
      <h2>Access, deletion, and retention</h2>
      <p>Users can delete individual documents and their associated conversations and professional questions. Administrators can manage accounts; deleting an account removes its documents, conversations, and questions, while audit records may remain. This version does not publish an automatic retention period or a self-service account deletion flow. Contact the deployment operator for access, correction, or deletion requests.</p>
      <h2>Security and responsibility</h2>
      <p>Passwords are hashed and session cookies are HTTP-only. These controls do not by themselves guarantee security. The operator is responsible for production HTTPS, secret management, MongoDB access controls, backups, retention, incident response, and applicable privacy obligations.</p>
      <h2>Questions about this notice</h2>
      <p>Contact the organization that operates the LexAI instance you are using. The deployment should publish its legal name and contact details here.</p>
    </div>
  )
}

function TermsContent() {
  return (
    <div className="legal-content">
      <p className="legal-updated">Product information · Review and complete these terms before public launch</p>
      <p>These terms summarize the current LexAI product behavior. They are not a complete contract and should be reviewed and completed by the organization operating the service, including its identity, jurisdiction, and contact details.</p>
      <h2>Informational use only</h2>
      <p>LexAI provides automated explanations and workflow tools for general information. It is not a law firm, does not provide legal advice, and does not create an attorney-client relationship. AI outputs may be inaccurate, incomplete, or omit important context. Consult a qualified legal professional before relying on an interpretation or taking action.</p>
      <h2>No document verification</h2>
      <p>Text analysis cannot verify that a document is genuine, complete, signed by the correct parties, legally valid, or enforceable. Risk flags are not a guarantee that a document is safe or unsafe.</p>
      <h2>Supported files and acceptable use</h2>
      <p>The current service accepts PDF, JPG/JPEG, PNG, DOC/DOCX, TXT, XLS/XLSX, and PPT/PPTX files up to 10 MB. English OCR is available for images and scanned PDFs; clear, upright pages produce the best results. AI analysis is currently intended for English text. Only upload material you are authorized to use and share with the service and its configured processing providers. Do not upload unlawful material or attempt to disrupt, misuse, or gain unauthorized access to the service.</p>
      <h2>Professional responses</h2>
      <p>Professional responses are provided by users assigned the legal_professional role. The platform does not guarantee availability, response times, or that a professional response creates a formal client relationship. The service operator should provide details about any professional’s identity, qualifications, scope, and engagement terms separately.</p>
      <h2>Availability and changes</h2>
      <p>The service is provided subject to the operator’s deployment, security, and availability decisions. Features, supported formats, and processing providers may change. The operator should add applicable warranty, liability, dispute, and governing-law terms before public release.</p>
      <h2>Questions</h2>
      <p>For questions about these terms, contact the organization operating the LexAI deployment. Its legal name and contact information should be published with this service.</p>
    </div>
  )
}

export function InfoPage({ page, onNavigate, isSignedIn = false, workspaceHome = 'home', workspaceAction, canAskProfessional = false }) {
  const details = pageDetails[page] || pageDetails.about
  return (
    <main className="info-page">
      <div className="info-page-heading">
        <span className="eyebrow">{details.eyebrow}</span>
        <h1>{details.title}</h1>
        <p>{details.intro}</p>
      </div>
      <div className="info-page-content">
        {page === 'about' && <AboutContent onNavigate={onNavigate} workspaceAction={workspaceAction} />}
        {page === 'how-it-works' && <HowItWorksContent onNavigate={onNavigate} workspaceAction={workspaceAction} />}
        {page === 'faq' && <FaqContent onNavigate={onNavigate} />}
        {page === 'contact' && <ContactContent onNavigate={onNavigate} canAskProfessional={canAskProfessional} />}
        {page === 'privacy' && <PrivacyContent />}
        {page === 'terms' && <TermsContent />}
      </div>
      <nav className="info-bottom-navigation" aria-label="More LexAI pages">
        <span>Explore LexAI</span>
        {navigationItems.filter((item) => item.id !== page).map((item) => <LinkButton key={item.id} page={item.id} onNavigate={onNavigate}>{item.label}</LinkButton>)}
        {page !== 'privacy' && <LinkButton page="privacy" onNavigate={onNavigate}>Privacy</LinkButton>}
        {page !== 'terms' && <LinkButton page="terms" onNavigate={onNavigate}>Terms</LinkButton>}
        {isSignedIn && <LinkButton page={workspaceHome} onNavigate={onNavigate}>Back to workspace</LinkButton>}
      </nav>
    </main>
  )
}

export function SiteFooter({ onNavigate, isSignedIn = false, workspaceHome = 'home' }) {
  return (
    <footer className="professional-footer">
      <div className="footer-main">
        <nav className="footer-links" aria-label="Footer navigation">
          {[...navigationItems, { id: 'privacy', label: 'Privacy' }, { id: 'terms', label: 'Terms' }].map((item) => (
            <button type="button" key={item.id} onClick={() => onNavigate(item.id)}>{item.label}</button>
          ))}
          {isSignedIn && <button type="button" onClick={() => onNavigate(workspaceHome)}>Workspace</button>}
        </nav>
      </div>
      <div className="footer-bottom">
        <span>LexAI provides general information, not legal advice.</span>
        <span>AI analysis cannot verify document authenticity or legal validity.</span>
      </div>
    </footer>
  )
}
