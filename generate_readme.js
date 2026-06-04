const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  LevelFormat, PageNumber, Header, Footer, ExternalHyperlink
} = require('docx');
const fs = require('fs');

const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const borders = { top: border, bottom: border, left: border, right: border };
const headerBorder = { style: BorderStyle.SINGLE, size: 1, color: "2E4057" };
const headerBorders = { top: headerBorder, bottom: headerBorder, left: headerBorder, right: headerBorder };

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    children: [new TextRun({ text, bold: true, size: 36, color: "2E4057", font: "Arial" })]
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 150 },
    children: [new TextRun({ text, bold: true, size: 28, color: "2E4057", font: "Arial" })]
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 100 },
    children: [new TextRun({ text, bold: true, size: 24, color: "3A7CA5", font: "Arial" })]
  });
}

function p(text, opts = {}) {
  return new Paragraph({
    spacing: { before: 80, after: 80 },
    children: [new TextRun({ text, size: 22, font: "Arial", ...opts })]
  });
}

function bullet(text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size: 22, font: "Arial" })]
  });
}

function code(text) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    indent: { left: 720 },
    children: [new TextRun({ text, size: 20, font: "Courier New", color: "C7254E" })]
  });
}

function separator() {
  return new Paragraph({
    spacing: { before: 200, after: 200 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC", space: 1 } },
    children: []
  });
}

function tableRow(cells, isHeader = false) {
  return new TableRow({
    children: cells.map((text, i) => new TableCell({
      borders,
      width: { size: i === 0 ? 2500 : 6860, type: WidthType.DXA },
      shading: isHeader
        ? { fill: "2E4057", type: ShadingType.CLEAR }
        : { fill: i % 2 === 0 ? "F8F9FA" : "FFFFFF", type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({
        children: [new TextRun({
          text,
          size: 20,
          font: "Arial",
          bold: isHeader,
          color: isHeader ? "FFFFFF" : "333333"
        })]
      })]
    }))
  });
}

function twoColRow(col1, col2, isHeader = false) {
  return new TableRow({
    children: [col1, col2].map((text, i) => new TableCell({
      borders,
      width: { size: i === 0 ? 2500 : 6860, type: WidthType.DXA },
      shading: isHeader
        ? { fill: "2E4057", type: ShadingType.CLEAR }
        : { fill: "F8F9FA", type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({
        children: [new TextRun({ text, size: 20, font: "Arial", bold: isHeader, color: isHeader ? "FFFFFF" : "333333" })]
      })]
    }))
  });
}

const doc = new Document({
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      }
    ]
  },
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 36, bold: true, font: "Arial", color: "2E4057" },
        paragraph: { spacing: { before: 400, after: 200 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial", color: "2E4057" },
        paragraph: { spacing: { before: 300, after: 150 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: "3A7CA5" },
        paragraph: { spacing: { before: 200, after: 100 }, outlineLevel: 2 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "2E4057", space: 1 } },
          children: [new TextRun({ text: "ScraperB2B — Documentacion tecnica", size: 18, font: "Arial", color: "666666" })]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC", space: 1 } },
          children: [
            new TextRun({ text: "Aurea Innovacion  |  Pagina ", size: 18, font: "Arial", color: "999999" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, font: "Arial", color: "999999" }),
          ]
        })]
      })
    },
    children: [
      // PORTADA
      new Paragraph({ spacing: { before: 1440 }, children: [] }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 200 },
        children: [new TextRun({ text: "ScraperB2B", bold: true, size: 64, font: "Arial", color: "2E4057" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 400 },
        children: [new TextRun({ text: "Documentacion tecnica y manual de uso", size: 28, font: "Arial", color: "666666" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 800 },
        children: [new TextRun({ text: "Aurea Innovacion  |  Junio 2026", size: 22, font: "Arial", color: "999999" })]
      }),
      separator(),

      // 1. DESCRIPCION
      h1("1. Descripcion del proyecto"),
      p("ScraperB2B es una herramienta de prospeccion B2B que automatiza la busqueda, enriquecimiento y cualificacion de empresas extremenas con fondos publicos. El sistema obtiene leads desde Google Places API y los enriquece con datos como email, NIF, administrador, subvenciones BDNS y una puntuacion de relevancia extremena de 0 a 10."),
      separator(),

      // 2. STACK
      h1("2. Stack tecnologico"),
      h2("2.1 Backend"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2500, 6526],
        rows: [
          twoColRow("Componente", "Detalle", true),
          twoColRow("Lenguaje", "Python 3.9+"),
          twoColRow("Framework", "FastAPI + Uvicorn"),
          twoColRow("Base de datos", "SQLite (leads.db)"),
          twoColRow("Scraping", "httpx + BeautifulSoup + Playwright (webs JS-heavy)"),
          twoColRow("Puerto", "127.0.0.1:8001"),
          twoColRow("Archivo principal", "main.py"),
        ]
      }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      h2("2.2 Frontend"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2500, 6526],
        rows: [
          twoColRow("Componente", "Detalle", true),
          twoColRow("Framework", "Next.js 14 + TypeScript + Tailwind CSS"),
          twoColRow("Modo", "Export estatico (carpeta frontend/out/)"),
          twoColRow("Servidor", "Node.js puro (server.js, puerto 3002)"),
          twoColRow("Proxy API", "server.js redirige /api/* y /buscar* a localhost:8001"),
        ]
      }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      h2("2.3 Infraestructura VPS"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2500, 6526],
        rows: [
          twoColRow("Parametro", "Valor", true),
          twoColRow("Proveedor", "Dinahosting"),
          twoColRow("Hostname", "vl27495.dinaserver.com"),
          twoColRow("IP", "82.98.172.153"),
          twoColRow("Usuario SSH", "aureainnovacion0"),
          twoColRow("Ruta del proyecto", "~/www/scraper/"),
          twoColRow("Gestor de procesos", "PM2 (~/npm-packages/bin/pm2)"),
          twoColRow("Tunel", "Cloudflare Tunnel -> scraper.aureainnovacion.com"),
          twoColRow("Repositorio", "https://github.com/jgarciaaurea/scraperB2B"),
        ]
      }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      separator(),

      // 3. PIPELINE
      h1("3. Pipeline de fases"),
      p("El sistema procesa cada lead en 5 fases secuenciales de forma automatica:"),
      new Paragraph({ spacing: { before: 120, after: 60 }, children: [new TextRun({ text: "F1 -> PENDIENTE_F2 -> PENDIENTE_F3 -> PENDIENTE_F4 -> COMPLETADO_F4", size: 20, font: "Courier New", color: "C7254E" })] }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [900, 2200, 5926],
        rows: [
          new TableRow({ children: ["Fase", "Archivo", "Descripcion"].map((text, i) => new TableCell({
            borders,
            width: { size: [900, 2200, 5926][i], type: WidthType.DXA },
            shading: { fill: "2E4057", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial", bold: true, color: "FFFFFF" })] })]
          })) }),
          new TableRow({ children: ["F1", "fase1_prospeccion.py", "Google Places API: busqueda de empresas, rating, Maps URL"].map((text, i) => new TableCell({
            borders, width: { size: [900, 2200, 5926][i], type: WidthType.DXA },
            shading: { fill: "F8F9FA", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial" })] })]
          })) }),
          new TableRow({ children: ["F2", "fase2_enriquecimiento.py", "Scraping web: email, NIF, LinkedIn, Facebook, Trustpilot. Fallback NIF via DuckDuckGo HTML"].map((text, i) => new TableCell({
            borders, width: { size: [900, 2200, 5926][i], type: WidthType.DXA },
            shading: { fill: "FFFFFF", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial" })] })]
          })) }),
          new TableRow({ children: ["F3", "fase3_borme.py", "Administrador via LibreBORME -> InfoEmpresa -> Einforma"].map((text, i) => new TableCell({
            borders, width: { size: [900, 2200, 5926][i], type: WidthType.DXA },
            shading: { fill: "F8F9FA", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial" })] })]
          })) }),
          new TableRow({ children: ["F4", "fase4_subvenciones.py", "Subvenciones BDNS via API oficial (/api/concesiones/busqueda?nifCif=)"].map((text, i) => new TableCell({
            borders, width: { size: [900, 2200, 5926][i], type: WidthType.DXA },
            shading: { fill: "FFFFFF", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial" })] })]
          })) }),
          new TableRow({ children: ["F5", "fase5_cualificacion.py", "Puntuacion de relevancia extremena 0-10 (puntuacion + puntuacion_detalle)"].map((text, i) => new TableCell({
            borders, width: { size: [900, 2200, 5926][i], type: WidthType.DXA },
            shading: { fill: "F8F9FA", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial" })] })]
          })) }),
        ]
      }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      separator(),

      // 4. ESTRUCTURA
      h1("4. Estructura de archivos en el VPS"),
      p("Ruta base: ~/www/scraper/"),
      new Paragraph({ spacing: { before: 120, after: 60 }, indent: { left: 360 }, children: [new TextRun({ text:
`~/www/scraper/
  main.py                  <- Backend FastAPI principal
  fase1_prospeccion.py     <- F1: Google Places
  fase2_enriquecimiento.py <- F2: Scraping web
  fase3_borme.py           <- F3: Administrador BORME
  fase4_subvenciones.py    <- F4: Subvenciones BDNS
  fase5_cualificacion.py   <- F5: Puntuacion
  requirements.txt         <- Dependencias Python
  server.js                <- Servidor Node.js (puerto 3002)
  leads.db                 <- Base de datos SQLite
  .env                     <- GOOGLE_PLACES_API_KEY
  frontend/
    out/                   <- Build estatico de Next.js`, size: 18, font: "Courier New", color: "333333" })] }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      separator(),

      // 5. PROCESOS PM2
      h1("5. Procesos en PM2"),
      p("Los 3 procesos del scraper estan gestionados por PM2 y arrancan automaticamente al reiniciar el servidor:"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2200, 2200, 4626],
        rows: [
          new TableRow({ children: ["Nombre PM2", "Puerto", "Descripcion"].map((text, i) => new TableCell({
            borders, width: { size: [2200, 2200, 4626][i], type: WidthType.DXA },
            shading: { fill: "2E4057", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial", bold: true, color: "FFFFFF" })] })]
          })) }),
          new TableRow({ children: ["scraper-backend", "8001", "FastAPI + Uvicorn (Python)"].map((text, i) => new TableCell({
            borders, width: { size: [2200, 2200, 4626][i], type: WidthType.DXA },
            shading: { fill: "F8F9FA", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial" })] })]
          })) }),
          new TableRow({ children: ["scraper-app", "3002", "Node.js server.js (sirve frontend + proxy a backend)"].map((text, i) => new TableCell({
            borders, width: { size: [2200, 2200, 4626][i], type: WidthType.DXA },
            shading: { fill: "FFFFFF", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial" })] })]
          })) }),
          new TableRow({ children: ["scraper-tunnel", "-", "Cloudflare Tunnel -> scraper.aureainnovacion.com -> localhost:3002"].map((text, i) => new TableCell({
            borders, width: { size: [2200, 2200, 4626][i], type: WidthType.DXA },
            shading: { fill: "F8F9FA", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial" })] })]
          })) }),
        ]
      }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      separator(),

      // 6. COMANDOS
      h1("6. Comandos utiles"),
      h2("6.1 Conexion SSH"),
      code("ssh aureainnovacion0@82.98.172.153"),

      h2("6.2 Ver estado de los procesos"),
      code("~/npm-packages/bin/pm2 list"),

      h2("6.3 Ver logs"),
      code("~/npm-packages/bin/pm2 logs scraper-backend"),
      code("~/npm-packages/bin/pm2 logs scraper-app"),
      code("~/npm-packages/bin/pm2 logs scraper-tunnel"),

      h2("6.4 Reiniciar un proceso"),
      code("~/npm-packages/bin/pm2 restart scraper-backend"),
      code("~/npm-packages/bin/pm2 restart scraper-app"),
      code("~/npm-packages/bin/pm2 restart scraper-tunnel"),

      h2("6.5 Subir archivos actualizados al VPS (desde local)"),
      code("scp main.py fase2_enriquecimiento.py fase3_borme.py fase4_subvenciones.py aureainnovacion0@82.98.172.153:~/www/scraper/"),

      h2("6.6 Build del frontend (desde local)"),
      code("cd C:\\scraperB2B-main\\frontend && npm run build"),
      code("scp -r C:\\scraperB2B-main\\frontend\\out\\* aureainnovacion0@82.98.172.153:~/www/scraper/frontend/out/"),

      h2("6.7 Guardar estado PM2 (para que sobreviva reinicios)"),
      code("~/npm-packages/bin/pm2 save"),

      new Paragraph({ spacing: { before: 200 }, children: [] }),
      separator(),

      // 7. CLOUDFLARE
      h1("7. Cloudflare Tunnel"),
      p("El acceso publico a la aplicacion se realiza mediante un tunel de Cloudflare, sin necesidad de Nginx ni abrir puertos en el servidor."),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2500, 6526],
        rows: [
          twoColRow("Parametro", "Valor", true),
          twoColRow("Nombre del tunel", "scrape_server"),
          twoColRow("ID del tunel", "05af3e59-f9bc-4135-835e-431e7a5342af"),
          twoColRow("Dominio publico", "scraper.aureainnovacion.com"),
          twoColRow("Destino", "http://localhost:3002"),
          twoColRow("DNS", "CNAME automatico en Cloudflare"),
          twoColRow("Binario", "~/bin/cloudflared"),
          twoColRow("Config HOME", "/tmp/cf-scraper (aislado del tunel de Pepe)"),
        ]
      }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      p("El token del tunel se guarda en el proceso PM2 (scraper-tunnel). Si hay que regenerarlo, ir a Cloudflare Dashboard -> Zero Trust -> Tunnels -> scrape_server -> Edit."),
      separator(),

      // 8. VARIABLES DE ENTORNO
      h1("8. Variables de entorno"),
      p("Archivo .env en ~/www/scraper/ (no subir al repositorio):"),
      code("GOOGLE_PLACES_API_KEY=tu_clave_aqui"),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      separator(),

      // 9. BASE DE DATOS
      h1("9. Base de datos SQLite"),
      p("Archivo: ~/www/scraper/leads.db"),
      p("Tabla principal: b2b_leads"),
      new Paragraph({ spacing: { before: 120, after: 60 }, indent: { left: 360 }, children: [new TextRun({ text: "id, nombre_empresa, direccion, telefono, sitio_web, email,\nlinkedin_empresa, nif, administrador, estado_proceso,\nactualizado_en, subvenciones_count, subvenciones_importe,\nsubvenciones_resumen, facebook_url, google_maps_url,\ngoogle_rating, google_reviews_count, trustpilot_url,\npuntuacion, puntuacion_detalle, estado_contacto, notas", size: 18, font: "Courier New", color: "333333" })] }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      p("Tabla de historial: b2b_busquedas"),
      new Paragraph({ spacing: { before: 120, after: 60 }, indent: { left: 360 }, children: [new TextRun({ text: "id, sector, ubicacion, leads_encontrados, buscado_en", size: 18, font: "Courier New", color: "333333" })] }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      separator(),

      // 10. RUTAS API
      h1("10. Rutas principales de la API"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [1800, 900, 6326],
        rows: [
          new TableRow({ children: ["Ruta", "Metodo", "Descripcion"].map((text, i) => new TableCell({
            borders, width: { size: [1800, 900, 6326][i], type: WidthType.DXA },
            shading: { fill: "2E4057", type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial", bold: true, color: "FFFFFF" })] })]
          })) }),
          ...[
            ["/api/leads", "GET", "Lista paginada de leads con filtros y estadisticas"],
            ["/buscar", "POST", "Nueva busqueda (sector + ubicacion)"],
            ["/buscar-rapido", "GET", "Repetir busqueda del historial"],
            ["/estado", "GET", "JSON con conteo de pendientes/completados"],
            ["/lead/{id}/contacto", "POST", "Actualizar estado CRM y notas"],
            ["/exportar", "GET", "CSV con todos los campos incluyendo CRM"],
            ["/eliminar/{id}", "GET", "Eliminar un lead"],
            ["/eliminar_todo", "GET", "Vaciar base de datos"],
          ].map(([ruta, metodo, desc], idx) => new TableRow({
            children: [ruta, metodo, desc].map((text, i) => new TableCell({
              borders, width: { size: [1800, 900, 6326][i], type: WidthType.DXA },
              shading: { fill: idx % 2 === 0 ? "F8F9FA" : "FFFFFF", type: ShadingType.CLEAR },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [new Paragraph({ children: [new TextRun({ text, size: 20, font: "Arial" })] })]
            }))
          }))
        ]
      }),
      new Paragraph({ spacing: { before: 200 }, children: [] }),
      separator(),

      // 11. NOTAS
      h1("11. Notas importantes"),
      bullet("El backend de Pepe (leads-backend) ocupa el puerto 8000. El scraper usa el 8001 para no interferir."),
      bullet("El cloudflared del scraper usa HOME=/tmp/cf-scraper para aislarse del tunel de Pepe."),
      bullet("No usar SELECT * en SQLite — siempre nombrar columnas explicita mente."),
      bullet("Las clases responsivas md: y lg: de Tailwind CSS v4 CDN no funcionan — usar media queries en <style>."),
      bullet("El worker de enriquecimiento se relanza automaticamente al arrancar si hay leads pendientes."),
      bullet("La GOOGLE_PLACES_API_KEY nunca debe subirse al repositorio de GitHub."),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("C:\\scraperB2B-main\\ScraperB2B_Documentacion.docx", buffer);
  console.log("Documento creado: ScraperB2B_Documentacion.docx");
});
