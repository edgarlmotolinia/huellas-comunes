document.addEventListener('DOMContentLoaded', cargarEdicionesYMostrar);

// js/articulos.js
let ediciones = [];

function cargarEdicionesYMostrar() {
  fetch('/content/articulos/listado-ediciones.json')
    .then(res => res.json())
    .then(list => {
      ediciones = list;
      showPage(1); // O lo que tengas para renderizar
    });
}


// js/número de tarjetas
let currentPage = 1;
const itemsPerPage = 9;



// Muestra los números/ediciones por página
function showPage(page) {
  currentPage = page;
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const archivosPagina = ediciones.slice(start, end);

  Promise.all(archivosPagina.map(url =>
    fetch(url)
      .then(res => res.text())
      .then(txt => {
        if (txt.trim().startsWith('---')) {
          txt = txt.replace(/^---[\r\n]+/, '').replace(/[\r\n]+---[\r\n]*$/, '');
        }
        return jsyaml.load(txt)
      })
  )).then(numeros => {
    renderIndiceNumeros(numeros, start);
    numerosGlobal = numeros;
    renderPagination();
    document.getElementById('visor-pdf-edicion').innerHTML = '';
    document.getElementById('lista-articulos').innerHTML = '';
  });
}

function renderIndiceNumeros(numeros, offset=0) {
  const el = document.getElementById('indice-edicion');
  let html = '<div class="container my-4"><div class="row">';
  // MOSTRAR SOLO LOS ÚLTIMOS 5 NÚMEROS
  numeros.forEach((num, i) => {


    // Editores
    const editores = Array.isArray(num.editors) ? num.editors.join(', ') : (num.editors || '');
    // Año | Volumen | Número
    const ficha = [
      num.year ? `Año: ${num.year}` : '',
      num.volume ? `Volumen: ${num.volume}` : '',
      num.number ? `Número: ${num.number}` : ''
    ].filter(Boolean).join(' | ');

    // Índice de artículos (primeros 3 o 10 títulos)
    let indiceArticulos = '';
    if (num.articles && Array.isArray(num.articles)) {
      indiceArticulos = '<ul class="small ps-3 mb-2">';
      num.articles.forEach((a, idx) => {
        indiceArticulos += `<li>${idx + 1}. ${a.title || 'Sin título'}</li>`;
      });
      indiceArticulos += '</ul>';
    }



    // Botón PDF
    const pdfBtn = (num.file || num.issuePdf)
      ? `<a href="${num.file || num.issuePdf}" class="btn btn-outline-danger btn-sm me-2" target="_blank">
           <i class="fa fa-file-pdf"></i> Descargar PDF
         </a>`
      : '';

    // Botón Más
    const btnMas = `<button class="btn btn-primary btn-sm" onclick="verIndiceNumero('${ediciones[offset + i]}')">
                      Más
                    </button>`;

    html += `
      <div class="col-md-6 col-lg-4 mb-4">
        <div class="card shadow-sm h-100 bg-dark text-light border-0">
          <div class="card-body">
            <h5 class="card-title mb-2">${num.title || 'Sin título'}</h5>
            <p class="mb-1"><strong>Editores:</strong> ${editores}</p>
            <p class="mb-2 text-muted small">${ficha}</p>
            ${indiceArticulos}
          </div>
          <div class="card-footer bg-transparent border-0">
            ${pdfBtn}${btnMas}
          </div>
        </div>
      </div>
    `;
  });

  html += '</div></div>';

  

  el.innerHTML = html;
}

// ver índice

function verIndiceNumero(url) {
  fetch(url)
    .then(res => res.text())
    .then(txt => {
      if (txt.trim().startsWith('---')) {
        txt = txt.replace(/^---[\r\n]+/, '').replace(/[\r\n]+---[\r\n]*$/, '');
      }
      const data = jsyaml.load(txt);

      // Ficha de la edición
      let fichaHTML = `
        <div class="mb-3">
          <h4>${data.title || 'Sin título'}</h4>
          <dl class="row">
            <dt class="col-sm-3">Año</dt><dd class="col-sm-9">${data.year || ''}</dd>
            <dt class="col-sm-3">Volumen</dt><dd class="col-sm-9">${data.volume || ''}</dd>
            <dt class="col-sm-3">Número</dt><dd class="col-sm-9">${data.number || ''}</dd>
            <dt class="col-sm-3">Fecha de publicación</dt><dd class="col-sm-9">${data.date || ''}</dd>
            <dt class="col-sm-3">PDF edición</dt>
              <dd class="col-sm-9">${data.issuePdf ? `<a href="${data.issuePdf}" target="_blank">${data.issuePdf}</a>` : ''}</dd>
            <dt class="col-sm-3">Editores</dt><dd class="col-sm-9">${Array.isArray(data.editors) ? data.editors.join(', ') : (data.editors || '')}</dd>
            <dt class="col-sm-3">ISSN</dt><dd class="col-sm-9">${data.issn || ''}</dd>
            <dt class="col-sm-3">Editorial / Publisher</dt><dd class="col-sm-9">${data.publisher || ''}</dd>
            <dt class="col-sm-3">Idioma</dt><dd class="col-sm-9">${data.language || ''}</dd>
            <dt class="col-sm-3">DOI de la edición</dt><dd class="col-sm-9">${data.doi || ''}</dd>
            <dt class="col-sm-3">Páginas totales</dt><dd class="col-sm-9">${data.pages || ''}</dd>
            <dt class="col-sm-3">Resumen general</dt><dd class="col-sm-9">${data.summary || ''}</dd>
            <dt class="col-sm-3">Orden</dt><dd class="col-sm-9">${data.order || ''}</dd>
          </dl>
        </div>
      `;

      // Índice de artículos
      let indiceArticulosHTML = '';
      if (data.articles && Array.isArray(data.articles) && data.articles.length > 0) {
        indiceArticulosHTML = `
          <div class="mb-3">
            <strong>Índice de artículos:</strong>
            <ol class="ps-3">
              ${data.articles.map((a, idx) => `
                <li class="mb-3">
                  <span class="fw-bold">${a.title || 'Sin título'}</span>
                  ${a.author && a.author.name ? `<br><span><strong>Autor:</strong> ${a.author.name}</span>` : ''}
                  ${a.author && a.author.email ? `<br><span><strong>Email:</strong> <a href="mailto:${a.author.email}">${a.author.email}</a></span>` : ''}
                  ${a.author && a.author.social ? `<br><a href="${a.author.social}" target="_blank" class="link-info small"><i class="fa fa-link"></i> Red social</a>` : ''}
                  <br>
                  <button class="btn btn-outline-primary btn-sm mt-1" onclick="verArticuloHTML('${url}', ${idx})">Leer artículo en HTML</button>
                </li>
              `).join('')}
            </ol>
          </div>
        `;
      }




      // Cuerpo largo
      let bodyHTML = data.body
        ? `<div style="white-space:pre-line;">${data.body}</div>`
        : '<div class="text-muted">Sin cuerpo de texto</div>';

      // Bibliografía
      let biblioHTML = data.bibliografia
        ? `<hr><div><strong>Bibliografía:</strong><br>${data.bibliografia}</div>`
        : '';

      let html = `
        ${fichaHTML}
        ${indiceArticulosHTML}
        ${bodyHTML}
        ${biblioHTML}
      `;

      document.getElementById('modalDetalleNumeroBody').innerHTML = html;
      let myModal = new bootstrap.Modal(document.getElementById('modalDetalleNumero'));
      myModal.show();
    });
}



// render siguiente

function renderPagination() {
  const el = document.getElementById('paginacion-edicion');
  if (!el) return;
  const totalPages = Math.ceil(ediciones.length / itemsPerPage);
  let html = `<div class="d-flex justify-content-center my-3">`;
  if (currentPage > 1) {
    html += `<button class="btn btn-outline-light me-2" onclick="showPage(${currentPage - 1})">Anterior</button>`;
  }
  html += `<span class="align-self-center mx-2">Página ${currentPage} de ${totalPages}</span>`;
  if (currentPage < totalPages) {
    html += `<button class="btn btn-outline-light ms-2" onclick="showPage(${currentPage + 1})">Siguiente</button>`;
  }
  html += `</div>`;
  el.innerHTML = html;
}

// leer artículo

window.verArticuloHTML = function (url, idx) {
  fetch(url)
    .then(res => res.text())
    .then(txt => {
      if (txt.trim().startsWith('---')) {
        txt = txt.replace(/^---[\r\n]+/, '').replace(/[\r\n]+---[\r\n]*$/, '');
      }
      const data = jsyaml.load(txt);
      const a = data.articles[idx];

      // INFO PREVIA: autor, correo, orcid, resumen
      let infoHTML = `
        <h4>${a.title || 'Sin título'}</h4>
        <dl class="row">
          <dt class="col-sm-4">Autor</dt>
          <dd class="col-sm-8">${a.author?.name || a.nombre || ''}</dd>
          <dt class="col-sm-4">Correo</dt>
          <dd class="col-sm-8">${a.author?.email ? `<a href="mailto:${a.author.email}">${a.author.email}</a>` : (a.email || '')}</dd>
          <dt class="col-sm-4">Red social</dt>
          <dd class="col-sm-8">${a.author?.social ? `<a href="${a.author.social}" target="_blank">${a.author.social}</a>` : (a.social ? `<a href="${a.social}" target="_blank">${a.social}</a>` : '')}</dd>
          <dt class="col-sm-4">ORCID</dt>
          <dd class="col-sm-8">${a.author?.orcid || a.orcid || ''}</dd>
          <dt class="col-sm-4">Resumen</dt>
          <dd class="col-sm-8">${a.abstract || ''}</dd>
          <dt class="col-sm-4">Páginas</dt>
          <dd class="col-sm-8">${a.pages || ''}</dd>
          <dt class="col-sm-4">Media</dt>
          <dd class="col-sm-8">
            ${(a.media && Array.isArray(a.media)) ? a.media.map(m =>
              `<span>${m.type ? `<b>${m.type}</b>: ` : ''}${m.url ? `<a href="${m.url}" target="_blank">${m.url}</a>` : ''}</span><br>`
            ).join('') : ''}
          </dd>
          <dt class="col-sm-4">Palabras clave</dt>
          <dd class="col-sm-8">${a.keywords ? a.keywords.join(', ') : ''}</dd>
          <dt class="col-sm-4">Orden</dt>
          <dd class="col-sm-8">${a.order || ''}</dd>
          <dt class="col-sm-4">DOI Artículo</dt>
          <dd class="col-sm-8">${a.doiArticle || ''}</dd>
        </dl>
      `;

      // CUERPO EN ESCALA DE GRISES USANDO MARKED
      let bodyHTML = a.body
        ? `<div class="grayscale-reader">${marked.parse(a.body)}</div>`
        : '<div class="grayscale-reader text-muted">Sin cuerpo</div>';

      let html = `
        ${infoHTML}
        <hr>
        ${bodyHTML}
        <hr>
        <button class="btn btn-secondary btn-sm" onclick="verIndiceNumero('${url}')">← Volver al índice</button>
      `;

      document.getElementById('modalDetalleNumeroBody').innerHTML = html;
    });
};




// IMPORTANTE: agrega esto para que el botón "Ver todas las ediciones" funcione
let numerosGlobal = [];

window.verIndiceNumero = verIndiceNumero;

// Búsqueda rápida en campos visibles de las tarjetas (título, editores, año, número, volumen, palabras clave, títulos de artículos)
function filtrarEdiciones() {
  const q = document.getElementById('buscador-ediciones').value.trim().toLowerCase();
  if (q === '') {
    // Si no hay término, muestra la página 1 (paginada)
    showPage(1);
    return;
  }

  // Busca en todos los elementos de ediciones (¡NO paginados!)
  Promise.all(ediciones.map(url =>
    fetch(url)
      .then(res => res.text())
      .then(txt => {
        if (txt.trim().startsWith('---')) {
          txt = txt.replace(/^---[\r\n]+/, '').replace(/[\r\n]+---[\r\n]*$/, '');
        }
        return jsyaml.load(txt);
      })
  )).then(numeros => {
    // Filtrar ediciones por término
    const filtradas = numeros.filter(num => {
      // Recolecta campos de edición
      const camposEdicion = [
        num.title,
        num.editors ? (Array.isArray(num.editors) ? num.editors.join(' ') : num.editors) : '',
        num.year,
        num.volume,
        num.number,
      ].join(' ').toLowerCase();

      // Busca en títulos de artículos (hasta 5 por tarjeta)
      let titulosArticulos = '';
      if (num.articles && Array.isArray(num.articles)) {
        titulosArticulos = num.articles.map(a => a.title || '').join(' ').toLowerCase();
      }


      // Condición: ¿El término está en algún campo?
      return camposEdicion.includes(q) || titulosArticulos.includes(q);
    });

    // Renderiza resultados (¡sin paginar!)
    renderIndiceNumeros(filtradas);

    // Oculta la paginación si está visible
    const paginacion = document.getElementById('paginacion-edicion');
    if (paginacion) paginacion.innerHTML = '';

    // Muestra mensaje si no hay resultados
    if (filtradas.length === 0) {
      const el = document.getElementById('indice-edicion');
      el.innerHTML = `
        <div class="alert alert-warning text-center">
          No se encontraron resultados para: <strong>${q}</strong>
        </div>
      `;
    }
  });
}
