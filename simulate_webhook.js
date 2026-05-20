const FormData = require('form-data');
const fs = require('fs');
const axios = require('axios');
const path = require('path');

async function sendTestFrame(imageName) {
    const imagePath = path.join(__dirname, imageName);
    
    if (!fs.existsSync(imagePath)) {
        console.error(`Error: File ${imageName} not found in root.`);
        return;
    }

    const form = new FormData();
    form.append('image', fs.createReadStream(imagePath));

    try {
        console.log(`[TEST] Sending ${imageName} to AI Backend...`);
        const response = await axios.post('http://localhost:5000/webhook', form, {
            headers: form.getHeaders(),
        });
        console.log('[TEST] Success! AI Response:', JSON.stringify(response.data.report, null, 2));
    } catch (error) {
        console.error('[TEST] Failed:', error.message);
    }
}

// Use an existing image from root
const testImage = process.argv[2] || 'sample.jpg';
sendTestFrame(testImage);
