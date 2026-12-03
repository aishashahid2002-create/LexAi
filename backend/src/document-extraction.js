import { createWorker } from 'tesseract.js'
import englishOcr from '@tesseract.js-data/eng'
import mammoth from 'mammoth'
import { parseOffice } from 'officeparser'
import pdfParse from 'pdf-parse'
import PPT from 'ppt-to-text'
import WordExtractor from 'word-extractor'
import { readXls, sheetToCsv } from 'xls-reader'

const officeOcrConfig = {
  language: 'eng',
  langPath: englishOcr.langPath,
  cacheMethod: 'none',
}

function getContentText(nodes = []) {
  return nodes.map((node) => {
    if (typeof node.text === 'string' && node.text.trim()) return node.text
    return getContentText(node.children || [])
  }).filter(Boolean).join('\n')
}

async function extractOfficeText(buffer, fileType, ocr = false) {
  const document = await parseOffice(buffer, {
    fileType,
    extractAttachments: ocr,
    ocr,
    ocrConfig: officeOcrConfig,
    allowRemoteAssets: false,
  })
  const result = await document.to('text', { includeImages: false })
  return result.value || getContentText(document.content)
}

async function extractImageText(buffer) {
  const worker = await createWorker('eng', 1, {
    langPath: englishOcr.langPath,
    gzip: englishOcr.gzip,
    cacheMethod: 'none',
  })
  try {
    const result = await worker.recognize(buffer)
    return result.data.text
  } finally {
    await worker.terminate()
  }
}

async function extractPdfText(buffer) {
  let selectableText = ''
  let pageCount
  try {
    const parsed = await pdfParse(buffer)
    selectableText = parsed.text || ''
    pageCount = parsed.numpages
  } catch {
    // Let the OCR-capable parser try PDFs that pdf-parse cannot read.
  }

  if (selectableText.trim().length >= 80) return selectableText
  if (pageCount > 30) {
    const error = new Error('Scanned PDFs over 30 pages must be split into smaller files before OCR.')
    error.status = 422
    throw error
  }

  try {
    const ocrText = await extractOfficeText(buffer, 'pdf', true)
    return ocrText.trim() ? ocrText : selectableText
  } catch (error) {
    if (selectableText.trim()) return selectableText
    throw error
  }
}

function extractTextFile(buffer) {
  if (buffer.subarray(0, 2).equals(Buffer.from([0xff, 0xfe]))) {
    return new TextDecoder('utf-16le').decode(buffer.subarray(2))
  }
  if (buffer.subarray(0, 2).equals(Buffer.from([0xfe, 0xff]))) {
    return new TextDecoder('utf-16be').decode(buffer.subarray(2))
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
}

export async function extractDocumentText(extension, buffer) {
  if (extension === 'pdf') return extractPdfText(buffer)
  if (extension === 'jpg' || extension === 'jpeg' || extension === 'png') return extractImageText(buffer)
  if (extension === 'docx') return (await mammoth.extractRawText({ buffer })).value
  if (extension === 'doc') return (await new WordExtractor().extract(buffer)).getBody()
  if (extension === 'txt') return extractTextFile(buffer)
  if (extension === 'xls') {
    return readXls(buffer).sheets
      .map((sheet) => `Sheet: ${sheet.name}\n${sheetToCsv(sheet)}`)
      .join('\n\n')
  }
  if (extension === 'ppt') return PPT.extractText(buffer)
  if (extension === 'xlsx' || extension === 'pptx') return extractOfficeText(buffer, extension, true)
  throw new Error('Unsupported document format.')
}
