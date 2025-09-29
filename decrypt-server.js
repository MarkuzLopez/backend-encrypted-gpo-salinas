const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const cors = require('cors');

const app = express();
// port different conflict with the encryption service
const port = 3001; 

app.use(express.json());
app.use(cors());

// --- Configuración de RSA ---

// 1. Load the Private Key (PEM)
const privateKey = fs.readFileSync('private.pem', 'utf8');

/**
 * Descrypts a Base64-encoded string using RSA with PKCS#1 v1.5 padding.
 * @param {string} base64EncryptedText - the Base64-encoded string to decrypt.
 * @returns {string} The decrypted string in UTF-8 format.
 */
function decryptRSA_PKCS1(base64EncryptedText) {
    // Convert the Base64-encoded string to a binary Buffer
    const encryptedBuffer = Buffer.from(base64EncryptedText, 'base64');
    
    // Decrypt the Buffer using the private key and PKCS1 Padding
    const decryptedBuffer = crypto.privateDecrypt(
        {
            key: privateKey,
            padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: 'sha256', 
        },
        encryptedBuffer
    );    
    return decryptedBuffer.toString('utf8');
}

// route of service of decryption
app.post('/decrypt', (req, res) => {
    const { encryptedText } = req.body;

    if (!encryptedText) {
        return res.status(400).send({ error: 'Falta el campo "encryptedText" en el cuerpo de la solicitud.' });
    }

    try {
        const decryptedText = decryptRSA_PKCS1(encryptedText);

        res.json({
            encrypted_input: encryptedText,
            decrypted_output: decryptedText
        });
    } catch (error) {        
        console.error('Error durante la desencriptación:', error.message);
        res.status(500).send({ 
            error: 'Error al desencriptar la cadena. Verifica la clave privada y el padding.', 
            detail: error.message 
        });
    }
});

app.listen(port, () => {
    console.log(`Servicio de desencriptación escuchando en http://localhost:${port}`);
    console.log('Asegúrate de tener el archivo "private.pem" con tu clave privada.');
});