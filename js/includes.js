// js/includes.js

// Función genérica para inyectar un partial en el DOM
function includeHTML(id, file) {
  return fetch(file)
    .then(res => {
      if (!res.ok) throw new Error(`No se pudo cargar ${file}`);
      return res.text();
    })
    .then(html => {
      document.getElementById(id).innerHTML = html;
    });
}

// ① Inicializa el navbar leyendo content/settings/navbar.yml
function initNavbar() {
  return fetch('/content/settings/navbar.yml')
    .then(res => {
      if (!res.ok) throw new Error('navbar.yml no encontrado');
      return res.text();
    })
    .then(txt => {
      const data = jsyaml.load(txt);
      const logoEl = document.getElementById('navbar-logo');
      if (data.logo) {
        logoEl.innerHTML = `<img src="${data.logo}" alt="${data.logo_text||''}" width="200" height="50">`;
      } else {
        logoEl.textContent = data.logo_text || 'Huellas Comunes';
      }
      document.querySelectorAll('#navbar-socials li[data-key]').forEach(li => {
        const key = li.getAttribute('data-key');
        const url = data[key];
        if (url) {
          li.querySelector('a').href = url;
        } else {
          li.remove();
        }
      });
    })
    .catch(console.error);
}

// Marca automáticamente la pestaña activa en el navbar según la URL
document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
  // Borra todas las clases 'active' primero
  link.classList.remove('active');
  // Si la URL termina igual que el href, pon 'active'
  if (window.location.pathname.endsWith(link.getAttribute('href'))) {
    link.classList.add('active');
  }
});



// ② Inicializa el footer leyendo content/settings/footer.yml
function initFooter() {
  return fetch('/content/settings/footer.yml')
    .then(res => {
      if (!res.ok) throw new Error('footer.yml no encontrado');
      return res.text();
    })
    .then(txt => {
      const data = jsyaml.load(txt);
      const img   = document.getElementById('footer-logo');
      const txtEl = document.getElementById('footer-logo-text');
      if (data.logo) {
        img.src = data.logo;
        img.style.display    = 'inline-block';
        txtEl.style.display  = 'none';
      } else {
        txtEl.textContent    = data.logo_text || txtEl.textContent;
        img.style.display    = 'none';
      }
      document.getElementById('footer-address').textContent = data.address || '';
      document.getElementById('footer-phone').textContent   = data.phone   || '';
      document.getElementById('footer-email').textContent   = data.email   || '';
      document.getElementById('footer-copy').textContent    = data.copyright || '';
      document.querySelectorAll('#footer-socials li[data-key]').forEach(li => {
        const key = li.getAttribute('data-key');
        const url = data[key];
        if (url) {
          li.querySelector('a').href = url;
        } else {
          li.remove();
        }
      });
    })
    .catch(console.error);
}

// ③ Hero editable: fija background, título y subtítulo
function initSection1() {
  return fetch('/content/home/section1.yml')
    .then(res => {
      if (!res.ok) throw new Error('section1.yml no encontrado');
      return res.text();
    })
    .then(txt => {
      const d   = jsyaml.load(txt);
      const sec = document.getElementById('section1');
      sec.style.backgroundImage                   = `url('${d.image}')`;
      document.getElementById('section1-title').textContent    = d.title;
      document.getElementById('section1-subtitle').textContent = d.subtitle || '';
    })
    .catch(console.error);
}

// ④ Novedades dinámicas: hasta 3 cards
function initNovedades() {
  return fetch('/content/home/novedades.yml')
    .then(res => {
      if (!res.ok) throw new Error('novedades.yml no encontrado');
      return res.text();
    })
    .then(txt => {
      const { items } = jsyaml.load(txt);
      const cont      = document.getElementById('novedades-container');
      items.forEach(item => {
        const col = document.createElement('div');
        col.className = 'col-md-4 mb-4';
        col.innerHTML = `
          <div class="card h-100 hover-effect">
            <img src="${item.image}" class="card-img-top" loading="lazy" alt="${item.title}">
            <div class="card-body">
              <h5 class="card-title">${item.title}</h5>
              <p class="card-text">${item.excerpt}</p>
              <a href="${item.link}" class="btn btn-primary">Ver más</a>
            </div>
          </div>`;
        cont.appendChild(col);
      });
    })
    .catch(console.error);
}

// ⑤ Patrocinadores dinámicos
function initSponsors() {
  return fetch('/content/home/sponsors.yml')
    .then(res => {
      if (!res.ok) throw new Error('sponsors.yml no encontrado');
      return res.text();
    })
    .then(txt => {
      const { items } = jsyaml.load(txt);
      const cont      = document.getElementById('sponsors-container');
      items.forEach(i => {
        const col = document.createElement('div');
        col.className = 'col-auto';
        col.innerHTML = `
          <a href="${i.link}" target="_blank" rel="noopener">
            <img src="${i.logo}" loading="lazy" class="img-fluid" style="max-height:80px; object-fit:contain;">
          </a>`;
        cont.appendChild(col);
      });
    })
    .catch(console.error);
}

// ⑥ Comité dinámico
function initComite() {
  return fetch('/content/settings/comite.yml')
    .then(res => {
      if (!res.ok) throw new Error('comite.yml no encontrado');
      return res.text();
    })
    .then(txt => {
      const { members } = jsyaml.load(txt);
      const cont = document.getElementById('comite-container');
      members.forEach(m => {
        const col = document.createElement('div');
        col.className = 'col-md-4 mb-4';
        col.innerHTML = `
          <div class="card bg-secondary text-white h-100 hover-effect">
            <img src="${m.photo}" class="card-img-top" alt="${m.name}">
            <div class="card-body">
              <h5 class="card-title">${m.name}</h5>
              <p class="card-text">${m.role}</p>
              <p class="card-text mb-0">
                <a href="mailto:${m.email}" class="text-white">${m.email}</a>
              </p>
              ${m.social
                ? `<p class="mt-2">
                     <a href="${m.social}" target="_blank" class="text-white">Red social</a>
                   </p>`
                : ''
              }
            </div>
          </div>`;
        cont.appendChild(col);
      });
    })
    .catch(console.error);
}

// Sobre Nosotros dinámico
function initAbout() {
  return fetch('/content/settings/about.yml')
    .then(res => {
      if (!res.ok) throw new Error('about.yml no encontrado');
      return res.text();
    })
    .then(txt => {
      const data = jsyaml.load(txt);
      document.getElementById('about-title').textContent = data.title;
      document.getElementById('about-container').innerHTML = marked.parse(data.body);
    })
    .catch(console.error);
}




// ⑦ Convocatoria dinámica
function initConvocatoria() {
  return fetch('/content/settings/convocatoria.yml')
    .then(res => {
      if (!res.ok) throw new Error('convocatoria.yml no encontrado');
      return res.text();
    })
    .then(txt => {
      const data = jsyaml.load(txt);
      document.getElementById('convocatoria-title').textContent = data.title;
      document.getElementById('convocatoria-container').innerHTML = marked.parse(data.body);
    })
    .catch(console.error);
}







const partialLoads = [
    includeHTML("navbar",            "partials/navbar.html").then(initNavbar),
    includeHTML("footer",            "partials/footer.html").then(initFooter), 
    includeHTML("section1",          "partials/section1.html").then(initSection1),
    includeHTML("novedades",         "partials/novedades.html").then(initNovedades),
    includeHTML("dynamic-sponsors",  "partials/sponsors.html").then(initSponsors),
    includeHTML("comite",            "partials/comite.html").then(initComite),
    includeHTML("about",             "partials/about.html").then(initAbout),
    includeHTML("convocatoria",      "partials/convocatoria.html").then(initConvocatoria),
    includeHTML("articulos-wrapper", "partials/articulos.html")
  ];

  Promise.all(partialLoads)
    .then(() => {
      console.log('[includes.js] Todos los partials inyectados');
      document.dispatchEvent(new Event('partials-injected'));
    })
    .catch(err => {
      console.error('[includes.js] Error al inyectar algún partial:', err);
    });




