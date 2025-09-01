// js/text.js

document.addEventListener('DOMContentLoaded', () => {
  // Incluye navbar y footer si usas partials/dinámicos (puedes omitir si no aplica)
  if (window.includeHTML) {
    includeHTML('navbar', 'partials/navbar.html');
    includeHTML('footer', 'partials/footer.html');
  }

  // Lee los parámetros de la URL
  const params = new URLSearchParams(window.location.search);
  const edicion = params.get('edicion');
  const index = parseInt(params.get('index'), 10);

  if (!edicion || isNaN(index)) {
    document.getElementById('articulo-wrapper').innerHTML = `
      <div class="alert alert-danger">No se encontró el artículo solicitado.</div>`;
    return;
  }

  // Descarga y procesa el archivo YAML/MD de la edición
  fetch(decodeURIComponent(edicion))
    .then(res => res.text())
    .then(txt => {
      // Quita front matter si es necesario
      if (txt.trim().startsWith('---')) {
        txt = txt.replace(/^---[\r\n]+/, '').replace(/[\r\n]+---[\r\n]*$/, '');
      }
      const data = jsyaml.load(txt);
      const articulo = data.articles[index];
      if (!articulo) {
        document.getElementById('articulo-wrapper').innerHTML = `
          <div class="alert alert-danger">No se encontró el artículo.</div>`;
        return;
      }

      // Si el contenido del artículo está en articulo.body (en markdown)
      // Si es un array (línea por línea), únelas; si es string, úsala directo
      let body = articulo.body;
      if (Array.isArray(body)) {
        body = body.join('\n');
      }

      // Renderiza usando marked.js
      let html = `
        <div class="bg-secondary p-4 rounded shadow">
          <h1>${articulo.title || 'Sin título'}</h1>
          <div><b>Autor:</b> ${articulo.author?.name || ''}</div>
          <div><b>DOI:</b> ${articulo.doiArticle || ''}</div>
          <div><b>Páginas:</b> ${articulo.pages || ''}</div>
          <div><b>Palabras clave:</b> ${(articulo.keywords || []).map(k => k.keyword || k).join(', ')}</div>
          <div class="mt-4" id="contenido-articulo"></div>
        </div>
      `;
      document.getElementById('articulo-wrapper').innerHTML = html;

      // Renderiza el contenido markdown como HTML en el div destino
      document.getElementById('contenido-articulo').innerHTML = marked.parse(body || '');
    });
});
