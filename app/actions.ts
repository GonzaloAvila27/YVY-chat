// app/actions.ts
'use server';

import fs from 'fs/promises';
import path from 'path';
import { Document, Settings, VectorStoreIndex } from 'llamaindex';
import { Ollama, OllamaEmbedding } from '@llamaindex/ollama';

const LLM_MODEL = 'phi3:latest';
const EMBED_MODEL = 'nomic-embed-text';

// --- Configuración avanzada ---
Settings.llm = new Ollama({
  model: LLM_MODEL,
  // ↓↓↓ Parámetros personalizables ↓↓↓
  temperature: 0.7,    // controla la creatividad (0 = precisa, 1 = más libre)
  top_p: 0.9,          // alternativa a temperature (probabilidad acumulada)
  repeat_penalty: 1.1, // evita repeticiones literales
  num_ctx: 4048,       // tamaño del contexto (tokens disponibles)
  num_predict: 512,    // límite de tokens generados
  stop: ["</s>"],      // opcional: tokens de parada
});

// embeddings (sin parámetros)
Settings.embedModel = new OllamaEmbedding({ model: EMBED_MODEL });

// ------- util: listar archivos de app/data -------
async function readLocalDocs(): Promise<Document[]> {
  const dataDir = path.join(process.cwd(), 'app', 'data');
  let files: string[] = [];
  try {
    await fs.access(dataDir);
    files = await fs.readdir(dataDir);
  } catch {
    // No existe app/data
    return [];
  }

  const supported = files.filter(f =>
    f.toLowerCase().endsWith('.txt') || f.toLowerCase().endsWith('.md')
  );

  const docs: Document[] = [];
  for (const file of supported) {
    const full = path.join(dataDir, file);
    const text = await fs.readFile(full, 'utf-8');
    docs.push(
      new Document({
        text,
        metadata: { file_path: full, file_name: file },
      }),
    );
  }
  return docs;
}

let indexPromise: Promise<VectorStoreIndex> | null = null;

async function buildIndex(): Promise<VectorStoreIndex> {
  const docs = await readLocalDocs();

  if (docs.length === 0) {
    // Sin docs error
    throw new Error(
      'No se encontraron documentos en app/data con extensión .txt o .md. ' +
      'Creá app/data/canario.txt con una frase única e intentá de nuevo.'
    );
  }

  
  console.log('[RAG] Construyendo índice con', docs.length, 'documentos:');
  console.log(
    docs.map(d => d.metadata?.file_name || '(sin nombre)')
  );

  return await VectorStoreIndex.fromDocuments(docs);
}

async function getIndex() {
  if (!indexPromise) indexPromise = buildIndex();
  return indexPromise;
}

// --- Acción principal: devuelve texto + fuentes (para saber si vino del RAG) ---
export async function chat(question: string) {
  const index = await getIndex();
  const qe = index.asQueryEngine({ similarityTopK: 4 });

  const res = await qe.query({ query: question });
  const text = typeof res === 'string' ? res : (res?.response ?? '');

  const sourceNodes = (res as any)?.sourceNodes ?? [];
  const sources = sourceNodes.map((sn: any) => ({
    score: sn.score,
    file:
      sn.node?.metadata?.file_path ||
      sn.node?.metadata?.file_name ||
      'desconocido',
    preview: String(sn.node?.text || '').slice(0, 220),
  }));

  return {
    response: text || 'No encontré nada relevante en tus archivos.',
    sources,
  };
}

// fuerza rebuild cuando agregás/actualizás archivos
export async function rebuildIndex() {
  indexPromise = null;
  try {
    await getIndex();
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || String(e) };
  }
}
