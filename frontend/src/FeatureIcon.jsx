const iconPaths = {
  upload: (
    <>
      <path d="M7 3.75h7l4 4v5.5" />
      <path d="M14 3.75v4h4" />
      <path d="M7 3.75a2 2 0 0 0-2 2v12.5a2 2 0 0 0 2 2h5" />
      <path d="M15.5 20.25v-7m0 0-3 3m3-3 3 3" />
    </>
  ),
  extract: (
    <>
      <path d="M7 3.75h7l4 4v3" />
      <path d="M14 3.75v4h4" />
      <path d="M7 3.75a2 2 0 0 0-2 2v12.5a2 2 0 0 0 2 2h4" />
      <path d="M8.5 11h5m-5 3h3" />
      <circle cx="16.5" cy="16.5" r="3.25" />
      <path d="m19 19 2 2" />
    </>
  ),
  review: (
    <>
      <path d="M12 3.5 19 6v5c0 4.5-2.8 7.7-7 9.5-4.2-1.8-7-5-7-9.5V6l7-2.5Z" />
      <path d="m9 11.5 2 2 4-4" />
    </>
  ),
  chat: (
    <>
      <path d="M4.25 5.75A2.5 2.5 0 0 1 6.75 3.25h10.5a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-6l-4.5 4v-4h0a2.5 2.5 0 0 1-2.5-2.5v-7Z" />
      <path d="M8 8.75h8m-8 3h5" />
    </>
  ),
  question: (
    <>
      <path d="M12 3.25a8.75 8.75 0 1 0 0 17.5 8.75 8.75 0 0 0 0-17.5Z" />
      <path d="M9.75 9a2.35 2.35 0 1 1 3.7 1.9c-.9.65-1.45 1.05-1.45 2.35" />
      <path d="M12 16.75h.01" />
    </>
  ),
}

export default function FeatureIcon({ name, className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {iconPaths[name]}
    </svg>
  )
}
