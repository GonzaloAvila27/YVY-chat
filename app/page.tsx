'use client';

import { useEffect, useRef, useState } from 'react';
import { chat } from './actions';            // <- tu acción actual
import {
  Chart,
  BarController, BarElement, CategoryScale, LinearScale,
  LineController, LineElement, PointElement, Title, Tooltip, Legend,
} from 'chart.js';
import './globals.css';

Chart.register(
  BarController, BarElement, CategoryScale, LinearScale,
  LineController, LineElement, PointElement, Title, Tooltip, Legend
);

type Msg = { role: 'human' | 'ai'; text: string };

// --- util CSV plano -> objetos ---
function parseCSV<T = any>(text: string): T[] {
  const [header, ...rows] = text.trim().split(/\r?\n/);
  const cols = header.split(',');
  return rows.map((r) => {
    const vals = r.split(',');
    const o: any = {};
    cols.forEach((c, i) => {
      const v = vals[i];
      const n = Number(v);
      o[c] = Number.isNaN(n) ? v : n;
    });
    return o as T;
  });
}

export default function Page() {
  // ----------------- CHAT-----------------
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    const q = input.trim();
    if (!q || busy) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'human', text: q }]);
    setBusy(true);
    try {
      const { response } = await chat(q);
      setMessages(prev => [...prev, { role: 'ai', text: response || '⚠️ Respuesta vacía.' }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: '❌ Error al conectar.' }]);
    } finally {
      setBusy(false);
    }
  };

  // ----------------- DASHBOARDS (Chart.js + CSV) -----------------
  type BarRow = { name: string; humedad: number; temp: number };
  type LineRow = { h: string; suelo: number; aire: number };

  const barRef = useRef<HTMLCanvasElement>(null);
  const lineRef = useRef<HTMLCanvasElement>(null);
  const barChart = useRef<Chart | null>(null);
  const lineChart = useRef<Chart | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/data/kpi_bar.csv').then(r => r.ok ? r.text() : Promise.reject()).catch(() => null),
      fetch('/data/kpi_line.csv').then(r => r.ok ? r.text() : Promise.reject()).catch(() => null),
    ]).then(([barCsv, lineCsv]) => {
      const barData: BarRow[] = barCsv ? parseCSV(barCsv) : [
        { name: 'Lote A', humedad: 62, temp: 27 },
        { name: 'Lote B', humedad: 55, temp: 25 },
      ];
      const lineData: LineRow[] = lineCsv ? parseCSV(lineCsv) : [
        { h: '00', suelo: 64, aire: 23 },
        { h: '04', suelo: 60, aire: 22 },
        { h: '08', suelo: 58, aire: 24 },
        { h: '12', suelo: 55, aire: 29 },
      ];
      drawBar(barData);
      drawLine(lineData);
    });

    return () => {
      barChart.current?.destroy();
      lineChart.current?.destroy();
    };
  }, []);

  function drawBar(rows: BarRow[]) {
    if (!barRef.current) return;
    barChart.current?.destroy();
    barChart.current = new Chart(barRef.current, {
      type: 'bar',
      data: {
        labels: rows.map(r => r.name),
        datasets: [
          { label: 'Humedad (%)', data: rows.map(r => r.humedad) },
          { label: 'Temp (°C)', data: rows.map(r => r.temp) },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }

  function drawLine(rows: LineRow[]) {
    if (!lineRef.current) return;
    lineChart.current?.destroy();
    lineChart.current = new Chart(lineRef.current, {
      type: 'line',
      data: {
        labels: rows.map(r => r.h),
        datasets: [
          { label: 'Suelo', data: rows.map(r => r.suelo) },
          { label: 'Aire', data: rows.map(r => r.aire) },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }

  // ----------------- UI Bootstrap: split 50/50 -----------------
  return (
    <div className="container-fluid py-2" style={{ height: 'calc(100vh - 56px)' }}>
      <div className="row h-100 g-2">
        {/* IZQUIERDA: CHAT */}
        <section className="col-12 col-lg-6 h-100 d-flex flex-column">
          <div className="card h-100">
            <div className="card-header d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-chat-dots" />
                <span className="fw-medium">YVY-IA</span>
              </div>
              <small className="text-muted">RAG powered</small>
            </div>
            <div className="card-body p-2 d-flex flex-column">
              <div
                className="pe-1"  id="chat-scroll"
                style={{ height: '100%', overflowY: 'auto' }}
              >
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={'msg ' + (m.role === 'human' ? 'user' : 'ai')}
                    style={{
                      maxWidth: '85%',
                      padding: '.5rem .75rem',
                      borderRadius: '.75rem',
                      marginBottom: '.5rem',
                      boxShadow: '0 1px 2px rgba(0,0,0,.06)',
                      marginLeft: m.role === 'human' ? 'auto' : undefined,
                      background: m.role === 'human' ? '#111827' : '#fff',
                      color: m.role === 'human' ? '#fff' : '#000',
                      border: m.role === 'human' ? 'none' : '1px solid #e5e7eb',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {m.text}
                  </div>
                ))}
                {busy && (
                  <div
                    className="msg ai"
                    style={{
                      maxWidth: '85%',
                      padding: '.5rem .75rem',
                      borderRadius: '.75rem',
                      marginBottom: '.5rem',
                      boxShadow: '0 1px 2px rgba(0,0,0,.06)',
                      border: '1px solid #fd9992ff',
                    }}
                  >
                    Pensando…
                  </div>
                )}
                <div ref={endRef} />
              </div>

              <div className="border-top p-2 bg-body" style={{ position: 'sticky', bottom: 0 }}>
                <div className="input-group">
                  <input
                    type="text"
                    placeholder="Escribí tu mensaje…"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); send(); } }}
                    disabled={busy}
                    className="form-control"
                  />
                  <button onClick={send} disabled={busy || !input.trim()} className="btn btn-primary">
                    {busy ? 'Enviando…' : 'Enviar'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DERECHA: DASHBOARDS */}
        <section className="col-12 col-lg-6 h-100 d-flex flex-column">
          <div className="card flex-fill mb-2">
            <div className="card-header d-flex align-items-center gap-2">
              <i className="bi bi-bar-chart" />
              <span>Humedad / Temperatura por Lote</span>
            </div>
            <div className="card-body" style={{ height: 280 }}>
              <canvas ref={barRef} />
            </div>
          </div>

          <div className="card flex-fill">
            <div className="card-header d-flex align-items-center gap-2">
              <i className="bi bi-graph-up" />
              <span>Tendencia 24 h – Suelo vs. Aire</span>
            </div>
            <div className="card-body" style={{ height: 280 }}>
              <canvas ref={lineRef} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
