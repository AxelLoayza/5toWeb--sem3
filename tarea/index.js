
const {Transform} = require('stream');
const fs = require('fs');



const TransformStream = new Transform({
    transform(chunk, encoding, callback){
        callback(null, chunk.toString().toUpperCase());
    }
});

const readStream = fs.createReadStream('texto.txt', { encoding: 'utf8' });
const writeStream = fs.createWriteStream('texto_mayusculas.txt');

readStream.pipe(TransformStream).pipe(writeStream);