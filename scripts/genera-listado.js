// scripts/genera-listado.js

const fs = require('fs');
const path = require('path');

const articulosDir = path.join(__dirname, '../content/articulos');
console.log('Carpeta de artículos:', articulosDir);

const archivos = fs.readdirSync(articulosDir);
console.log('Archivos encontrados:', archivos);

const lista = archivos
  .filter(filename => /\.(md|yml)$/i.test(filename))
  .map(filename => `/content/articulos/${filename}`);

fs.writeFileSync(
  path.join(articulosDir, 'listado-ediciones.json'),
  JSON.stringify(lista, null, 2)
);

console.log('✅ listado-ediciones.json generado correctamente en', articulosDir);
