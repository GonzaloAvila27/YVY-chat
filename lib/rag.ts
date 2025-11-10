import fs from "fs";
import path from "path";
import { ollamaEmbed } from "./ollama";

const RAG_DIR = path.join(process.cwd(), "rag_docs");
const RAG_INDEX = path.join(process.cwd(), "rag_index.json");

type Chunk = { id: string; text: string; embedding: number[] };

function chunkText(text: string, maxLen = 800) {
  const words = text.split(/\s+/);
  const chunks: string[] = [];
  let buf: string[] = [];
  for (const w of words) {
    if ((buf.join(" ") + " " + w).length > maxLen) {
      chunks.push(buf.join(" "));
      buf = [w];
    } else buf.push(w);
  }
  if (buf.length) chunks.push(buf.join(" "));
  return chunks.filter(Boolean);
}

function cosine(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-9);
}

export async function buildIndexIfMissing() {
  if (fs.existsSync(RAG_INDEX)) return;
  if (!fs.existsSync(RAG_DIR)) return;

  const files = fs.readdirSync(RAG_DIR).filter(f => /\.(txt|md)$/i.test(f));
  const allChunks: { id: string; text: string }[] = [];

  for (const file of files) {
    const text = fs.readFileSync(path.join(RAG_DIR, file), "utf8");
    const chs = chunkText(text).map((t, i) => ({ id: `${file}#${i}`, text: t }));
    allChunks.push(...chs);
  }

  if (allChunks.length === 0) return;
  const embeddings = await ollamaEmbed(allChunks.map(c => c.text));
  const index: Chunk[] = allChunks.map((c, i) => ({ ...c, embedding: embeddings[i] }));
  fs.writeFileSync(RAG_INDEX, JSON.stringify(index), "utf8");
}

let cachedIndex: Chunk[] | null = null;

function ensureIndexLoaded() {
  if (!cachedIndex && fs.existsSync(RAG_INDEX)) {
    cachedIndex = JSON.parse(fs.readFileSync(RAG_INDEX, "utf8"));
  }
}

export async function retrieveContext(query: string, k = 4) {
  await buildIndexIfMissing();
  ensureIndexLoaded();
  if (!cachedIndex || cachedIndex.length === 0) return [];

  const [qEmb] = await ollamaEmbed([query]);
  const scored = cachedIndex.map(c => ({ c, score: cosine(qEmb, c.embedding) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k).map(s => s.c.text);
}
