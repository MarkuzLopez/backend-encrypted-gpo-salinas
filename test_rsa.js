const crypto = require('crypto');
const fs = require('fs');

// Cargar Claves
const publicKey = fs.readFileSync('public.pem', 'utf8');
const privateKey = fs.readFileSync('private.pem', 'utf8');

const plaintext = "Mensaje corto de prueba para RSA.";

try {
    // --- Encriptación ---
    const dataBuffer = Buffer.from(plaintext, 'utf8');
    const encryptedBuffer = crypto.publicEncrypt(
        {
            key: publicKey,
            padding: crypto.constants.RSA_PKCS1_PADDING,
        },
        dataBuffer
    );
    const base64EncryptedText = encryptedBuffer.toString('base64');
    console.log('Texto Original:', plaintext);
    console.log('Texto Encriptado (Base64):', base64EncryptedText);

    // --- Desencriptación ---
    const decryptedBuffer = crypto.privateDecrypt(
        {
            key: privateKey,
            padding: crypto.constants.RSA_PKCS1_PADDING,
        },
        Buffer.from(base64EncryptedText, 'base64')
    );
    const decryptedText = decryptedBuffer.toString('utf8');
    console.log('Texto Desencriptado:', decryptedText);

    if (plaintext === decryptedText) {
        console.log('¡ÉXITO! Encriptación y Desencriptación exitosas en el mismo script.');
    } else {
        console.error('ERROR: El texto original y desencriptado no coinciden.');
    }

} catch (error) {
    console.error('Error durante la prueba de encriptación/desencriptación:', error.message);
    // Este error probablemente dirá "bad decrypt" si la clave o el padding están mal.
}