const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(express.json());
app.use(cors())

// --- Configuration  RSA ---
// 1. Load the Public Key (PEM)
const publicKey = fs.readFileSync('public.pem', 'utf8');

/**
 * Encrypts a string using RSA with PKCS#1 v1.5 padding.
 * @param {string} plaintext - the string to encrypt. UTF-8
 * @returns {string} The encrypted string in Base64 format.
 */
function encryptRSA_PKCS1(plaintext) {
    // Convert the plaintext string to a binary Buffer
    const dataBuffer = Buffer.from(plaintext, 'utf8');    

    // Encrypt the Buffer using the public key and PKCS1 Padding
    const encryptedBuffer = crypto.publicEncrypt(
        {
            key: publicKey,
            padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: 'sha256',
        },
        dataBuffer
    );
    // 3. Return the result as a Base64-encoded string    
    return encryptedBuffer.toString('base64');
}

// route of service of encryption
app.post('/encrypt', (req, res) => {
    const { text } = req.body;

    if (!text) {
        return res.status(400).send({ error: 'Falta el campo "text" en el cuerpo de la solicitud.' });
    }

    try {
        const encryptedText = encryptRSA_PKCS1(text);

        res.json({
            original: text,
            encrypted: encryptedText,
            algorithm: 'RSA/ECB/PKCS1Padding (Node.js equivalent: RSA_PKCS1_PADDING, UTF-8 encoded input, Base64 output)'
        });
    } catch (error) {
        console.error('Error durante la encriptación:', error.message);
        res.status(500).send({ error: 'Error al encriptar la cadena.', detail: error.message });
    }
});
// Start the server
app.listen(port, () => {
    console.log(`Servicio de encriptación escuchando en http://localhost:${port}`);
    console.log('Asegúrate de tener el archivo "public.pem" con tu clave pública.');
});