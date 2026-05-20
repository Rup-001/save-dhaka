const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const tf = require('@tensorflow/tfjs');
const cocoSsd = require('@tensorflow-models/coco-ssd');
const sharp = require('sharp');
const { createCanvas, Image } = require('canvas');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database Setup
let db;
(async () => {
    db = await open({
        filename: './data/database.sqlite',
        driver: sqlite3.Database
    });
    await db.exec(`
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            imageUrl TEXT,
            traffic_count INTEGER,
            person_count INTEGER,
            violations TEXT
        )
    `);
    console.log('[DB] SQLite Database Ready.');
})();

// Storage for Kerberos Webhooks/Images
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, 'frame-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// AI Model State
let model = null;
const CONFIG = {
    CONFIDENCE_THRESHOLD: 0.55
};

async function loadModel() {
    console.log('[AI] Loading Model...');
    model = await cocoSsd.load();
    console.log('[AI] Model Ready.');
}
loadModel();

async function processImage(imagePath) {
    const imageBuffer = await sharp(imagePath).toFormat('png').toBuffer();
    const img = new Image();
    img.src = imageBuffer;
    const canvas = createCanvas(img.width, img.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const predictions = await model.detect(canvas);
    
    const report = {
        timestamp: new Date().toISOString(),
        imageUrl: `http://localhost:5000/uploads/${path.basename(imagePath)}`,
        traffic: [],
        security: [],
        violations: [],
        crowdCount: 0
    };

    predictions.forEach(p => {
        if (p.score >= CONFIG.CONFIDENCE_THRESHOLD) {
            const item = { type: p.class, conf: Math.round(p.score * 100) };
            if (['car', 'bus', 'truck', 'motorcycle'].includes(p.class)) {
                report.traffic.push(item);
                if (p.class === 'motorcycle') {
                    report.violations.push({ type: 'NO_HELMET', vehicle: 'Motorcycle' });
                }
            } else if (p.class === 'person') {
                report.security.push(item);
                report.crowdCount++;
            }
        }
    });

    // Save to Database
    await db.run(
        'INSERT INTO reports (timestamp, imageUrl, traffic_count, person_count, violations) VALUES (?, ?, ?, ?, ?)',
        [report.timestamp, report.imageUrl, report.traffic.length, report.crowdCount, JSON.stringify(report.violations)]
    );

    return report;
}

// Routes
app.post('/webhook', upload.single('image'), async (req, res) => {
    if (!req.file) return res.status(400).send('No image uploaded');
    try {
        const report = await processImage(req.file.path);
        io.emit('new-detection', report);
        res.json({ status: 'success', report });
    } catch (err) {
        console.error(err);
        res.status(500).send('AI Processing Error');
    }
});

app.get('/reports', async (req, res) => {
    const reports = await db.all('SELECT * FROM reports ORDER BY id DESC LIMIT 50');
    res.json(reports);
});

const PORT = 5000;
server.listen(PORT, () => {
    console.log(`\n🚀 AI Backend running at http://localhost:${PORT}`);
});
