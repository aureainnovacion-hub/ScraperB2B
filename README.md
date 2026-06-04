# ScraperB2B — Prospección B2B automatizada

Herramienta de prospección B2B que automatiza la búsqueda, enriquecimiento y cualificación de empresas con fondos públicos. Obtiene leads desde Google Places API y los enriquece con email, NIF, administrador, subvenciones BDNS y una puntuación de relevancia 0–10.

---

## Qué hace

Dado un sector y una ciudad, el sistema:

1. **Busca empresas** en Google Places y las guarda en la base de datos
2. **Enriquece cada empresa** visitando su web para extraer email, NIF/CIF, LinkedIn, Facebook y Trustpilot
3. **Busca el administrador** en el Registro Mercantil (LibreBORME, InfoEmpresa, Einforma)
4. **Consulta subvenciones** recibidas en la Base de Datos Nacional de Subvenciones (BDNS)
5. **Puntúa cada lead** con una relevancia de 0 a 10

Todo el proceso corre en segundo plano de forma automática. Los resultados aparecen en tiempo real en el panel.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Backend | Python 3.9+ · FastAPI · Uvicorn · SQLite |
| Scraping | httpx · BeautifulSoup · Playwright (webs JS-heavy) |
| Frontend | Next.js 14 · TypeScript · Tailwind CSS (export estático) |
| Servidor | Node.js (sirve frontend + proxy al backend) |
| Túnel | Cloudflare Tunnel (sin necesidad de Nginx) |

---

## Pipeline de fases

```
Google Places → F2 (scraping web) → F3 (admin BORME) → F4 (subvenciones BDNS) → F5 (puntuación)
```

| Fase | Archivo | Qué hace |
|------|---------|----------|
| F1 | `fase1_prospeccion.py` | Google Places API → leads básicos + rating + Maps URL |
| F2 | `fase2_enriquecimiento.py` | Email, NIF, LinkedIn, Facebook, Trustpilot. Fallback NIF via DuckDuckGo |
| F3 | `fase3_borme.py` | Administrador via LibreBORME → InfoEmpresa → Einforma |
| F4 | `fase4_subvenciones.py` | Subvenciones BDNS via API oficial |
| F5 | `fase5_cualificacion.py` | Puntuación de relevancia 0–10 |

---

## Requisitos

- Python 3.9+
- Node.js 18+
- Cuenta Google Cloud con Places API habilitada

---

## Instalación local

```bash
# 1. Clonar el repositorio
git clone https://github.com/jgarciaaurea/scraperB2B
cd scraperB2B

# 2. Instalar dependencias Python
pip install -r requirements.txt
playwright install chromium

# 3. Crear archivo .env
echo "GOOGLE_PLACES_API_KEY=tu_clave_aqui" > .env

# 4. Arrancar el backend
python3 -m uvicorn main:app --host 127.0.0.1 --port 8001

# 5. Build y arranque del frontend (en otra terminal)
cd frontend
npm install
npm run build
cd ..
node server.js
```

Abre `http://localhost:3002`

---

## Estructura de archivos

```
scraperB2B/
├── main.py                    # Backend FastAPI principal
├── fase1_prospeccion.py       # F1: Google Places
├── fase2_enriquecimiento.py   # F2: Scraping web
├── fase3_borme.py             # F3: Administrador BORME
├── fase4_subvenciones.py      # F4: Subvenciones BDNS
├── fase5_cualificacion.py     # F5: Puntuación
├── requirements.txt
├── server.js                  # Servidor Node.js (puerto 3002)
├── .env                       # GOOGLE_PLACES_API_KEY (no subir)
└── frontend/
    ├── app/
    │   └── page.tsx           # UI principal
    └── out/                   # Build estático (generado)
```

---

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `GOOGLE_PLACES_API_KEY` | Clave de Google Cloud Places API |

---

## Rutas principales de la API

| Ruta | Método | Descripción |
|------|--------|-------------|
| `/api/leads` | GET | Lista paginada con filtros y estadísticas |
| `/buscar` | POST | Nueva búsqueda (sector + ubicación) |
| `/buscar-rapido` | GET | Repetir búsqueda del historial |
| `/estado` | GET | Conteo de leads pendientes/completados |
| `/lead/{id}/contacto` | POST | Actualizar estado CRM y notas |
| `/exportar` | GET | Descargar CSV completo |
| `/eliminar/{id}` | GET | Eliminar un lead |
| `/eliminar_todo` | GET | Vaciar la base de datos |

---

## Fuentes de datos

| Dato | Fuente |
|------|--------|
| Empresas y teléfono | Google Places API |
| Email, NIF, redes sociales | Web scraping + DuckDuckGo |
| Administrador | LibreBORME → InfoEmpresa → Einforma |
| Subvenciones | API oficial BDNS (infosubvenciones.es) |

---

## Notas

- El archivo `.env` nunca debe subirse al repositorio.
- La base de datos SQLite (`leads.db`) se crea automáticamente al arrancar.
- Si se para el servidor y se reinicia, los leads existentes se mantienen y el procesamiento continúa donde lo dejó.
- El worker de enriquecimiento se relanza automáticamente al arrancar si hay leads pendientes.
