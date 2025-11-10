# Next Chat (Phi-3 + RAG + FAQ)

## Requisitos
- Node 18+
- Ollama en ejecución: `ollama serve`
- Modelos:
  - `ollama pull phi3:mini`
  - `ollama pull nomic-embed-text`

## Correr
```bash
npm install
npm run dev
# abrir http://localhost:3000/
```

## Cómo agregar conocimiento (RAG)
- Agrega archivos `.md` o `.txt` a la carpeta `data/` (bullets y secciones cortas).
- El índice se construye automáticamente al levantar el server.

## FAQ (respuestas seteadas)
- Edita `faq.json` con patrones `pattern` (regex) y `answer`.
- Si la pregunta coincide con un patrón, se responde al instante sin consultar el modelo.

