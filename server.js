const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// 自动创建图片文件夹
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR);
}

// 存储配置
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueName + path.extname(file.originalname));
    }
});

// 限制：图片+10MB
const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('仅支持图片'), false);
    },
    limits: { fileSize: 10 * 1024 * 1024 }
});

// 静态访问 + 跨域
app.use('/photos', express.static(UPLOAD_DIR));
app.use(express.json());

// 上传接口（自动生成线上正确URL！）
app.post('/upload', upload.single('photo'), (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, error: '请选择图片' });
    const protocol = req.protocol;
    const host = req.get('host');
    const fileUrl = `${protocol}://${host}/photos/${req.file.filename}`;
    res.json({ success: true, url: fileUrl });
});

// 首页
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 启动服务
app.listen(PORT, () => {
    console.log('服务启动成功！');
});
