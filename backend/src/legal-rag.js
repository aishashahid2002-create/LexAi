import { readFileSync } from 'node:fs'

const knowledgeBase = JSON.parse(readFileSync(new URL('../data/legal-knowledge.json', import.meta.url), 'utf8'))
const stopWords = new Set([
  'a', 'about', 'after', 'all', 'also', 'an', 'and', 'any', 'are', 'as', 'at', 'be', 'been', 'before', 'between',
  'by', 'can', 'could', 'did', 'do', 'does', 'for', 'from', 'had', 'has', 'have', 'here', 'how', 'if', 'in',
  'into', 'is', 'it', 'its', 'may', 'more', 'must', 'not', 'of', 'on', 'or', 'other', 'our', 'out', 'over',
  'same', 'should', 'such', 'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they', 'this',
  'through', 'to', 'under', 'up', 'was', 'were', 'what', 'when', 'where', 'which', 'who', 'will', 'with', 'would',
])

function tokenize(value) {
  return (String(value).toLowerCase().match(/[a-z0-9]+/g) || []).map((token) => {
    if (token.length > 4 && token.endsWith('ies')) return `${token.slice(0, -3)}y`
    if (token.length > 5 && /(ches|shes|xes|zes|sses)$/.test(token)) return token.slice(0, -2)
    if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1)
    return token
  })
}

function searchableText(item) {
  return [
    item.title,
    item.content,
    item.term,
    item.definition,
    ...(item.reviewPrompts || []),
    ...(item.signals || []),
    ...(item.retrievalTerms || []),
  ].filter(Boolean).join(' ')
}

const records = [
  ...knowledgeBase.knowledge,
  ...knowledgeBase.glossary.map((item) => ({ ...item, title: item.term, content: item.definition, kind: 'glossary' })),
].map((item) => {
  const tokens = tokenize(searchableText(item)).filter((token) => !stopWords.has(token))
  const frequencies = new Map()
  for (const token of tokens) frequencies.set(token, (frequencies.get(token) || 0) + 1)
  return { ...item, frequencies, length: tokens.length }
})

const documentFrequency = new Map()
for (const record of records) {
  for (const token of record.frequencies.keys()) {
    documentFrequency.set(token, (documentFrequency.get(token) || 0) + 1)
  }
}

const averageDocumentLength = records.reduce((total, record) => total + record.length, 0) / records.length
const sourceById = new Map(knowledgeBase.sources.map((source) => [source.id, source]))
const retrievalContext = {
  scope: knowledgeBase.scope,
  analysisGuidance: knowledgeBase.analysisGuidance,
}

export function retrieveLegalKnowledge(text, limit = 8) {
  const queryTerms = new Set(tokenize(text).filter((token) => !stopWords.has(token)))
  if (!queryTerms.size) return { ...retrievalContext, entries: [], sources: [] }

  const k1 = 1.2
  const b = 0.75
  const ranked = records.map((record) => {
    let score = 0
    const matchedTerms = []
    for (const term of queryTerms) {
      const frequency = record.frequencies.get(term) || 0
      if (!frequency) continue
      matchedTerms.push(term)
      const totalWithTerm = documentFrequency.get(term) || 0
      const inverseDocumentFrequency = Math.log(1 + (records.length - totalWithTerm + 0.5) / (totalWithTerm + 0.5))
      const lengthNormalization = 1 - b + b * record.length / averageDocumentLength
      score += inverseDocumentFrequency * (frequency * (k1 + 1)) / (frequency + k1 * lengthNormalization)
    }
    return { record, score, matchedTerms }
  }).filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score || left.record.id.localeCompare(right.record.id))
    .slice(0, Math.max(0, limit))

  const entries = ranked.map(({ record, score, matchedTerms }) => ({
    id: record.id,
    kind: record.kind,
    title: record.title,
    content: record.content,
    reviewPrompts: record.reviewPrompts || [],
    matchedTerms: matchedTerms.slice(0, 12),
    score: Number(score.toFixed(3)),
    sourceIds: record.sourceIds || [],
    sources: (record.sourceIds || []).map((id) => sourceById.get(id)).filter(Boolean),
  }))
  const sourceIds = new Set(entries.flatMap((entry) => entry.sourceIds))
  const sources = [...sourceIds].map((id) => sourceById.get(id)).filter(Boolean)

  return { ...retrievalContext, entries, sources }
}

function findMatchedExcerpt(text, matchedTerms) {
  for (const term of matchedTerms.filter((value) => value.length >= 4)) {
    const match = new RegExp(`\\b${term}[a-z0-9]*\\b`, 'i').exec(text)
    if (!match) continue

    const start = Math.max(0, match.index - 70)
    const end = Math.min(text.length, match.index + match[0].length + 180)
    const excerpt = text.slice(start, end).replace(/\s+/g, ' ').trim()
    return `${start > 0 ? '…' : ''}${excerpt}${end < text.length ? '…' : ''}`
  }
  return ''
}

export function createGeneralTextReview(text) {
  const documentText = String(text).slice(0, 50000)
  const retrievedKnowledge = retrieveLegalKnowledge(documentText)
  const generalFeedback = retrievedKnowledge.entries
    .filter((entry) => entry.kind !== 'glossary' && entry.reviewPrompts.length)
    .map((entry) => ({
      topic: entry.title,
      excerpt: findMatchedExcerpt(documentText, entry.matchedTerms),
      feedback: entry.reviewPrompts.slice(0, 2).join(' '),
    }))
    .filter((entry) => entry.excerpt)
    .slice(0, 5)

  if (!generalFeedback.length) {
    const excerpt = documentText.slice(0, 300).replace(/\s+/g, ' ').trim()
    generalFeedback.push({
      topic: 'Document overview',
      excerpt: `${excerpt}${documentText.length > 300 ? '…' : ''}`,
      feedback: 'Check that the sender and recipient, document purpose, important dates, and any requested action are clear where relevant. Compare the extracted text with the original document to catch missing names, dates, or attachments.',
    })
  }

  const topicSummary = generalFeedback.map((entry) => entry.topic).join(', ')
  const summary = topicSummary
    ? `General text review found wording related to ${topicSummary}. Review the matching excerpts and questions below.`
    : 'General text review found no clear match in the common contract topics guide. The extracted text is available below.'

  const sentences = documentText.split(/(?:[.!?]\s+|\r?\n+)/).map((sentence) => sentence.trim()).filter(Boolean)
  const clausePatterns = [
    { category: 'Payment wording', pattern: /\b(payment|payments|fee|fees|price|compensation)\b/i },
    { category: 'Termination wording', pattern: /\b(terminat(?:e|ion)|cancel(?:lation)?|expir(?:e|ation))\b/i },
    { category: 'Confidentiality wording', pattern: /\b(confidential|confidentiality|non-disclosure)\b/i },
    { category: 'Liability wording', pattern: /\b(liability|liable|indemnif(?:y|ication))\b/i },
  ]
  const clauses = clausePatterns.flatMap(({ category, pattern }) => {
    const sentence = sentences.find((item) => pattern.test(item))
    if (!sentence) return []
    return [{
      category,
      text: sentence.slice(0, 400),
      explanation: 'Related wording was found. See General feedback for questions to consider about this section.',
    }]
  })

  const terms = retrievedKnowledge.entries
    .filter((entry) => entry.kind === 'glossary')
    .slice(0, 12)
    .map((entry) => ({ term: entry.title, definition: entry.content }))

  return {
    analysisMode: 'demo',
    summary,
    generalFeedback,
    clauses,
    risks: [],
    terms,
    knowledgeSources: retrievedKnowledge.sources,
  }
}
