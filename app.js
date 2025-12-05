const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const _ = require('lodash');
const moment = require('moment');

const app = express();
const PORT = 3000;

app.use(express.static('public'));

const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        const uniqueName = `${moment().format('YYYYMMDD-HHmmss')}-${file.originalname}`;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

let processedImages = [];

app.post('/api/process', upload.single('image'), async(req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: '没有上传图片' });
    }

    try {
        const inputPath = req.file.path;
        const outputPath = `./processed/${req.file.filename}`;

        await sharp(inputPath)
            .resize(800, 600, { fit: 'inside' })
            .toFile(outputPath);

        const imageInfo = {
            id: _.uniqueId('img_'),
            original: req.file.filename,
            processed: req.file.filename,
            timestamp: moment().format()
        };

        processedImages.push(imageInfo);
        res.json(imageInfo);
    } catch (error) {
        res.status(500).json({ error: '图片处理失败' });
    }
});

app.get('/api/images', (req, res) => {
    res.json(processedImages);
});

app.listen(PORT, () => {
    console.log(`图片处理应用运行在 http://localhost:${PORT}`);
});