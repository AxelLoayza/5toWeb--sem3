const http = require('http');
const fs = require('fs');
const { Transform } = require('stream');
const ExcelJS = require('exceljs');

const PORT = 3000;
const DATOS_FILE = 'datos-ventas.txt';


class CSVToExcelTransform extends Transform {
  constructor(workbook, worksheet) {
    super({ objectMode: true });
    this.workbook = workbook;
    this.worksheet = worksheet;
    this.isFirstLine = true;
    this.buffer = '';
  }

  _transform(chunk, encoding, callback) {
    this.buffer += chunk.toString();
    const lines = this.buffer.split('\n');
    
    this.buffer = lines.pop();
    
    lines.forEach(line => {
      if (line.trim()) {
        this.processLine(line.trim());
      }
    });
    
    callback();
  }

  _flush(callback) {
    if (this.buffer.trim()) {
      this.processLine(this.buffer.trim());
    }
    callback();
  }

  processLine(line) {
    const columns = line.split(',');
    
    if (this.isFirstLine) {
      this.worksheet.columns = [
        { header: columns[0], key: 'producto', width: 25 },
        { header: columns[1], key: 'cantidad', width: 12 },
        { header: columns[2], key: 'precio', width: 12 }
      ];
      
      this.worksheet.getRow(1).font = { bold: true };
      this.worksheet.getRow(1).alignment = { horizontal: 'center' };
      this.worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
      
      this.isFirstLine = false;
    } else {
      this.worksheet.addRow({
        producto: columns[0],
        cantidad: parseInt(columns[1]) || 0,
        precio: parseFloat(columns[2]) || 0
      });
    }
  }
}


function crearExcelDesdeArchivo(res) {
  if (!fs.existsSync(DATOS_FILE)) {
    res.statusCode = 400;
    res.end('Archivo de datos no encontrado');
    return;
  }

  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Ventas');

    const readStream = fs.createReadStream(DATOS_FILE, { encoding: 'utf8' });
    const csvTransform = new CSVToExcelTransform(workbook, worksheet);

    const filename = `ventas_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'no-cache');

    readStream
      .pipe(csvTransform)
      .on('finish', () => {
        worksheet.getColumn('precio').numFmt = '"$"#,##0.00';
        worksheet.getColumn('cantidad').alignment = { horizontal: 'center' };
        
        workbook.xlsx.write(res).then(() => {
          console.log('Archivo Excel generado y enviado desde archivo de texto');
          res.end();
        }).catch(() => {
          if (!res.headersSent) {
            res.statusCode = 500;
            res.end('Error interno del servidor');
          }
        });
      })
      .on('error', () => {
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end('Error interno del servidor');
        }
      });

    readStream.on('error', () => {
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end('Error interno del servidor');
      }
    });
  } catch (error) {
    res.statusCode = 500;
    res.end('Error interno del servidor');
  }
}

const server = http.createServer((req, res) => {
  if (req.url === '/reporte') {
    crearExcelDesdeArchivo(res);
  } else {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Visita /reporte para descargar el Excel');
  }
});

server.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);

});