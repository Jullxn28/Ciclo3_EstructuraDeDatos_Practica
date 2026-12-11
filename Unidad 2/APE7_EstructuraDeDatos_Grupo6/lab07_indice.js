node -e '
const fs = require("fs");

const codigo = `const fs = require(\x27fs\x27);

const LONGITUD_REGISTRO = 64; // bytes por registro, longitud fija
const INTERVALO_INDICE = 100; // un ancla cada 100 registros: indice disperso

function formatearRegistro(id, destino, pesoKg) {
  const linea =
    String(id).padStart(10, \x270\x27) +
    \x27 \x27 +
    destino.padEnd(30, \x27 \x27) +
    \x27 \x27 +
    pesoKg.toFixed(2).padStart(10, \x27 \x27);
  return Buffer.from(linea.padEnd(LONGITUD_REGISTRO - 1, \x27 \x27) + \x27\\n\x27, \x27utf8\x27);
}

function construirCatalogo(ruta, cantidad) {
  const fd = fs.openSync(ruta, \x27w\x27);
  const indiceDisperso = [];

  for (let i = 0; i < cantidad; i++) {
    const id = i + 1;
    if (i % INTERVALO_INDICE === 0) {
      indiceDisperso.push({ id: id, desplazamiento: i * LONGITUD_REGISTRO });
    }
    fs.writeSync(fd, formatearRegistro(id, \x27ruta_\x27 + (i % 500), (i % 950) + 0.5));
  }

  fs.closeSync(fd);
  fs.writeFileSync(ruta + \x27.idx\x27, JSON.stringify(indiceDisperso));
  return indiceDisperso.length;
}

const anclas = construirCatalogo(\x27catalogo.dat\x27, 200000);
console.log(\`Catalogo escrito: 200000 registros de \${LONGITUD_REGISTRO} bytes.\`);
console.log(\`Anclas en el indice disperso: \${anclas} (1 de cada \${INTERVALO_INDICE}).\`);
`;

fs.writeFileSync("Unidad 2/APE7_EstructuraDeDatos_Grupo6/lab07_indice.js", codigo, "utf8");
console.log("Creado: Unidad 2/APE7_EstructuraDeDatos_Grupo6/lab07_indice.js");
'