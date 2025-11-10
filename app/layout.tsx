// app/layout.tsx
import type { Metadata } from "next";
import Script from "next/script";

export const metadata: Metadata = {
  title: "YVY AI – Conexión con la tierra",
  viewport: "width=device-width, initial-scale=1",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        {/* Bootstrap CSS */}
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
          rel="stylesheet"
        />
        {/* Bootstrap Icons */}
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css"
          rel="stylesheet"
        />
        <style>{`
          html, body { height: 100%; }
          body { display: flex; flex-direction: column; }
          main { height: calc(100vh - 56px); } /* navbar ~56px */
        `}</style>
      </head>
      <body>
        {/* NAVBAR global */}
        <nav className="navbar navbar-expand-lg bg-light border-bottom">
          <div className="container-fluid">
            <a className="navbar-brand d-flex align-items-center gap-2" href="#">
              <i className="bi bi-flower2" />
              <strong>YVY AI</strong>
            </a>
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navControls"
              aria-controls="navControls"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon" />
            </button>
            <div className="collapse navbar-collapse" id="navControls">
              <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                <li className="nav-item"><a className="nav-link active" aria-current="page" href="#">Inicio</a></li>
                <li className="nav-item"><a className="nav-link" href="#">Sensores</a></li>
                <li className="nav-item"><a className="nav-link" href="#">Reportes</a></li>
              </ul>
              <div className="d-flex gap-2">
                <button className="btn btn-outline-secondary">Advanced</button>
                <button className="btn btn-success">Usuario</button>
              </div>
            </div>
          </div>
        </nav>

        {/* Contenido de cada página */}
        <main className="container-fluid py-2">{children}</main>

        {/* Bootstrap JS */}
        <Script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" />
      </body>
    </html>
  );
}
