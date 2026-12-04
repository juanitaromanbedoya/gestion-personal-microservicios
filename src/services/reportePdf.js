// Dibuja el PDF con el paquete pdfkit (npm install pdfkit).
// El PDF se arma completo en memoria: si algo falla, nunca se envia un archivo a medias.
const PDFDocument = require('pdfkit');

const COLOR_TITULO = '#1f3a5f';
const COLOR_TEXTO = '#222222';
const COLOR_SECUNDARIO = '#666666';
const MARGEN = 50;

// Helvetica (fuente estandar de PDF) cubre tildes y enies; lo demas se reemplaza por '?'
const limpiar = valor => String(valor ?? '').replace(/[^\u0020-\u00FF]/g, '?');

// Parte textos largos sin espacios (como las direcciones web) para que no se salgan de la pagina
function partir(texto, largo = 80) {
  const limpio = limpiar(texto);
  const trozos = [];
  for (let i = 0; i < limpio.length; i += largo) {
    trozos.push(limpio.slice(i, i + largo));
  }
  return trozos.join('\n');
}

function formatearFecha(valor) {
  const partes = typeof valor === 'string' ? /^(\d{4})-(\d{2})-(\d{2})/.exec(valor) : null;
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : limpiar(valor);
}

class ReportePdf {
  generar({ personas, correo, generadoEn }) {
    return new Promise((resolver, rechazar) => {
      const doc = new PDFDocument({
        size: 'A4',
        margin: MARGEN,
        bufferPages: true,
        info: { Title: 'Reporte de personal' }
      });
      const partes = [];
      doc.on('data', parte => partes.push(parte));
      doc.on('end', () => resolver(Buffer.concat(partes)));
      doc.on('error', rechazar);

      try {
        this.#encabezado(doc, personas.length, correo, generadoEn);

        if (personas.length === 0) {
          doc.font('Helvetica').fontSize(11).fillColor(COLOR_TEXTO).text('No hay personas activas registradas.');
        }
        personas.forEach((persona, indice) => this.#persona(doc, persona, indice + 1));

        this.#paginacion(doc);
        doc.end();
      } catch (error) {
        rechazar(error);
      }
    });
  }

  #encabezado(doc, total, correo, generadoEn) {
    doc.fillColor(COLOR_TITULO).font('Helvetica-Bold').fontSize(20).text('Reporte de personal registrado');
    doc.moveDown(0.5);
    doc.fillColor(COLOR_TEXTO).font('Helvetica').fontSize(10);
    doc.text(`Generado el: ${limpiar(generadoEn)}`);
    doc.text(`Solicitado por: ${limpiar(correo)}`);
    doc.text(`Total de personas: ${total}`);
    doc.moveDown(0.5);
    this.#linea(doc);
    doc.moveDown();
  }

  #persona(doc, persona, numero) {
    this.#asegurarEspacio(doc, 130);

    doc.font('Helvetica-Bold').fontSize(12).fillColor(COLOR_TITULO).text(`${numero}. ${limpiar(persona.nombreCompleto)}`);
    doc.font('Helvetica').fontSize(10).fillColor(COLOR_TEXTO);
    doc.text(`Fecha de nacimiento: ${formatearFecha(persona.fechaNacimiento)}      Edad: ${persona.edad ?? '-'} años`);
    doc.text(`Ciudad: ${limpiar(persona.ciudadDomicilio)}`);
    doc.moveDown(0.3);

    doc.font('Helvetica-Bold').text('Teléfonos');
    doc.font('Helvetica');
    const telefonos = persona.telefonos ?? [];
    if (telefonos.length === 0) {
      this.#sinRegistros(doc);
    }
    telefonos.forEach(telefono => {
      const estado = telefono.activo === 1 ? 'Activo' : 'Inactivo';
      doc.text(`- ${limpiar(telefono.numeroTelefono)}  |  ${limpiar(telefono.tipoTelefono)}  |  ${estado}`, { indent: 10 });
    });
    doc.moveDown(0.3);

    doc.font('Helvetica-Bold').text('Perfiles sociales');
    doc.font('Helvetica');
    const perfiles = persona.perfilesSociales ?? [];
    if (perfiles.length === 0) {
      this.#sinRegistros(doc);
    }
    perfiles.forEach(perfil => {
      doc.text(`- ${limpiar(perfil.redSocial?.nombre ?? 'Red social')}: ${partir(perfil.urlPerfil)}`, { indent: 10 });
    });

    doc.moveDown(0.6);
    this.#linea(doc);
    doc.moveDown(0.8);
  }

  #sinRegistros(doc) {
    doc.fillColor(COLOR_SECUNDARIO).text('Sin registros', { indent: 10 }).fillColor(COLOR_TEXTO);
  }

  #linea(doc) {
    const y = doc.y;
    doc.moveTo(MARGEN, y).lineTo(doc.page.width - MARGEN, y).strokeColor('#cccccc').stroke();
  }

  // Si no cabe el bloque completo de una persona, pasa a la pagina siguiente
  #asegurarEspacio(doc, necesario) {
    if (doc.y + necesario > doc.page.height - doc.page.margins.bottom) {
      doc.addPage();
    }
  }

  // "Pagina X de Y" en cada pagina. Se escribe al final, cuando ya se sabe el total.
  #paginacion(doc) {
    const rango = doc.bufferedPageRange();
    for (let i = rango.start; i < rango.start + rango.count; i++) {
      doc.switchToPage(i);
      const margenInferior = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor(COLOR_SECUNDARIO)
        .text(`Página ${i + 1} de ${rango.count}`, 0, doc.page.height - 30, {
          width: doc.page.width,
          align: 'center',
          lineBreak: false
        });
      doc.page.margins.bottom = margenInferior;
    }
  }
}

module.exports = ReportePdf;