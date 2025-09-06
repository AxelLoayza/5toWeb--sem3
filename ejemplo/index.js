const fs = require('fs');
 const readable = fs.createReadStream('datos.txt', { encoding: 'utf-8' });

//  reable.on('data', (chunk) => {
//      console.log('fragmento recibido',chunk);
//  });
//  reable.on('end', () => {
//      console.log('lectura completa');
//  });
//  reable.on('error', err => {
//      console.error('error',err);
//  });

 const writable = fs.createWriteStream('salida.txt');

//  writable.write('Este es un mensaje de prueba. \n');

//  writable.end('Fin del mensaje.');

//  writable.on('finish', () => console.log('Escritura completada.'));

// const zlib = require('zlib');

// const readStream = fs.createReadStream('entrada.txt');

// const writeStream = fs.createWriteStream('entrada.txt.gz');

// const gzip = zlib.createGzip();

// readStream.pipe(gzip).pipe(writeStream);

// readable.on('data', (chunk) => {
//     if(!writable.write(chunk)){
//         console.log('pause');
//         readable.pause();
//     }
// });

// writable.on('drain', () => {
//     console.log('resume');
//     readable.resume();
// });


