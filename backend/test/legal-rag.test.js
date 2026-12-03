import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createGeneralTextReview, retrieveLegalKnowledge } from '../src/legal-rag.js'

test('retrieves payment guidance for invoice and payment text', () => {
  const result = retrieveLegalKnowledge('Invoices are payable within 30 days. The price is stated in USD.', 3)

  assert.equal(result.entries[0].id, 'price-payment-and-tax')
  assert.ok(result.entries[0].matchedTerms.includes('invoice'))
  assert.ok(result.sources.some((source) => source.id === 'unidroit-picc-2016'))
  assert.ok(result.entries[0].sources.some((source) => source.url.startsWith('https://')))
})

test('retrieves electronic communications context for electronic signing', () => {
  const result = retrieveLegalKnowledge('Both parties may sign this agreement using electronic signatures.', 3)

  assert.equal(result.entries[0].id, 'electronic-records-and-signatures')
  assert.ok(result.sources.some((source) => source.id === 'uncitral-mlec'))
})

test('retrieves restrictive-covenant guidance for non-compete text', () => {
  const result = retrieveLegalKnowledge('The contractor shall not compete with the customer for two years after termination.', 3)

  assert.equal(result.entries[0].id, 'exclusivity-and-restrictive-covenants')
  assert.equal(result.entries[0].sourceIds.length, 0)
})

test('creates evidence-based general feedback without presenting AI risk scores', () => {
  const review = createGeneralTextReview('The contractor shall not compete with the customer for two years. The customer shall pay invoices within 30 days.')

  assert.equal(review.analysisMode, 'demo')
  assert.match(review.summary, /^General text review/)
  assert.ok(review.generalFeedback.some((item) => item.topic === 'Exclusivity, non-solicitation, and restrictive covenants'))
  assert.ok(review.generalFeedback.every((item) => item.excerpt && item.feedback))
  assert.deepEqual(review.risks, [])
  assert.ok(review.terms.length > 0)
})

test('gives general feedback for a letter even without contract clauses', () => {
  const review = createGeneralTextReview('Dear Internship Coordinator, I am applying for the placement. Please reply by 15 June. Sincerely, Aisha.')

  assert.ok(review.generalFeedback.some((item) => item.topic === 'Letters, requests, and formal notices'))
  assert.ok(review.generalFeedback.some((item) => item.excerpt.includes('Internship Coordinator')))
})

test('returns no citations for text with no knowledge-base matches', () => {
  const result = retrieveLegalKnowledge('qzxv jklm 9472', 8)

  assert.deepEqual(result.entries, [])
  assert.deepEqual(result.sources, [])
  assert.ok(result.analysisGuidance.evidenceRules.length > 0)
})

test('respects the result limit', () => {
  const result = retrieveLegalKnowledge('The buyer shall pay the seller after delivery of goods under this agreement.', 2)

  assert.equal(result.entries.length, 2)
})

test('every knowledge record references an existing source', () => {
  const knowledgeBase = JSON.parse(readFileSync(new URL('../data/legal-knowledge.json', import.meta.url), 'utf8'))
  const sourceIds = new Set(knowledgeBase.sources.map((source) => source.id))
  const records = [...knowledgeBase.knowledge, ...knowledgeBase.glossary]

  for (const record of records) {
    for (const sourceId of record.sourceIds) {
      assert.ok(sourceIds.has(sourceId), `${record.id} references unknown source ${sourceId}`)
    }
  }
})
