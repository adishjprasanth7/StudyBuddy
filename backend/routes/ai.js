import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import FlashcardDeck from '../models/FlashcardDeck.js';
import { protect } from '../middleware/auth.js';

const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');

dotenv.config();

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/summarize', protect, async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Content is required for summarization.' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    const prompt = `Summarize the following study notes concisely, highlighting the key points:\n\n${content}`;

    const result = await model.generateContent(prompt);
    const summary = result.response.text();
    
    res.json({ summary });
  } catch (err) {
    console.error('Gemini Summarize Error:', err);
    res.status(500).json({ error: 'Failed to generate summary' });
  }
});

router.post('/chat', protect, async (req, res) => {
  try {
    const { message, context } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    let prompt = `You are a helpful StudyBuddy AI Assistant. Answer the user's question.`;
    if (context) {
      prompt += `\nHere is some context from their notes/materials:\n${context}`;
    }
    prompt += `\n\nUser Question: ${message}`;

    const result = await model.generateContent(prompt);
    const reply = result.response.text();
    
    res.json({ reply });
  } catch (err) {
    console.error('Gemini Chat Error:', err);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

router.post('/quiz', protect, async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Content is required for quiz generation.' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    const prompt = `Based on the following notes, generate a 3-question multiple-choice quiz. Return ONLY a valid JSON array of objects, with no markdown formatting. Each object should have 'question', 'options' (an array of 4 strings), and 'answer' (the correct string from options). Notes:\n\n${content}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const quiz = JSON.parse(cleanJson);
    
    res.json(quiz);
  } catch (err) {
    console.error('Gemini Quiz Error:', err);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
});

router.post('/context-summarize', protect, async (req, res) => {
  try {
    const { selectedText, pageContext } = req.body;
    
    if (!pageContext) {
      return res.status(400).json({ error: 'Page context is required for contextual summarization.' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    let prompt = '';
    
    if (selectedText) {
      prompt = `You are an AI study assistant. The user has selected a specific excerpt from a PDF page and wants it summarized or explained in detail.\n\nHere is the full text of the page for context:\n"""\n${pageContext}\n"""\n\nHere is the specific text the user selected:\n"""\n${selectedText}\n"""\n\nPlease provide a clear, concise summary and explanation of the selected text, utilizing the page context to make your explanation accurate.`;
    } else {
      prompt = `You are an AI study assistant. The user wants a summary of the current PDF page they are viewing.\n\nHere is the text of the page:\n"""\n${pageContext}\n"""\n\nPlease provide a concise, well-structured summary of the key points on this page.`;
    }

    const result = await model.generateContent(prompt);
    const summary = result.response.text();
    
    res.json({ summary });
  } catch (err) {
    console.error('Gemini Context Summarize Error:', err);
    res.status(500).json({ error: 'Failed to generate summary' });
  }
});

router.post('/summarize-document', protect, async (req, res) => {
  try {
    const { filename } = req.body;
    if (!filename) {
      return res.status(400).json({ error: 'Filename is required' });
    }

    const filePath = path.join(process.cwd(), 'uploads', filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }

    const dataBuffer = await fs.promises.readFile(filePath);
    const pdfData = await pdf(dataBuffer);
    const extractedText = pdfData.text;

    if (!extractedText || extractedText.trim() === '') {
      return res.status(400).json({ error: 'No readable text found in this PDF' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    const prompt = `You are a helpful AI Study Assistant. Please provide a comprehensive and well-structured summary of the following document. Highlight the main concepts, key arguments, and any important conclusions.\n\nDocument Text:\n"""\n${extractedText}\n"""`;

    const result = await model.generateContent(prompt);
    const summary = result.response.text();
    
    res.json({ summary });
  } catch (err) {
    console.error('Gemini Document Summarize Error:', err);
    res.status(500).json({ error: 'Failed to summarize document' });
  }
});

router.post('/generate-flashcards', protect, async (req, res) => {
  try {
    const { title, content } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Content is required to generate flashcards.' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    const prompt = `Generate a set of high-quality flashcards from the following notes. 
    Return ONLY a valid JSON array of objects, with no markdown formatting. 
    Each object MUST have exactly two string properties: 'front' (the question or term) and 'back' (the answer or definition).
    Make 5 to 15 cards depending on the length of the notes.
    
    Notes:\n\n${content}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const cards = JSON.parse(cleanJson);
    
    const deck = new FlashcardDeck({
      user: req.user.id,
      title: title || 'Generated Flashcards',
      source: 'Note AI',
      cards: cards
    });
    const savedDeck = await deck.save();
    
    res.json(savedDeck);
  } catch (err) {
    console.error('Gemini Flashcard Error:', err);
    res.status(500).json({ error: 'Failed to generate flashcards' });
  }
});

router.post('/generate-document-flashcards', protect, async (req, res) => {
  try {
    const { filename, title } = req.body;
    if (!filename) {
      return res.status(400).json({ error: 'Filename is required' });
    }

    const filePath = path.join(process.cwd(), 'uploads', filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }

    const dataBuffer = await fs.promises.readFile(filePath);
    const pdfData = await pdf(dataBuffer);
    const extractedText = pdfData.text;

    if (!extractedText || extractedText.trim() === '') {
      return res.status(400).json({ error: 'No readable text found in this PDF' });
    }

    // To prevent exceeding context limits, we truncate extremely large documents.
    // 3.5 Flash supports very large contexts, but 100k chars is safe for flashcards.
    const safeText = extractedText.substring(0, 100000);

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    const prompt = `Generate a set of high-quality flashcards from the following document excerpt. 
    Return ONLY a valid JSON array of objects, with no markdown formatting. 
    Each object MUST have exactly two string properties: 'front' (the question or term) and 'back' (the answer or definition).
    Make 10 to 20 important cards summarizing the core concepts.
    
    Document Text:\n\n${safeText}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const cards = JSON.parse(cleanJson);
    
    const deck = new FlashcardDeck({
      user: req.user.id,
      title: title || filename,
      source: 'PDF AI',
      cards: cards
    });
    const savedDeck = await deck.save();
    
    res.json(savedDeck);
  } catch (err) {
    console.error('Gemini Document Flashcard Error:', err);
    res.status(500).json({ error: 'Failed to generate flashcards from document' });
  }
});

export default router;
