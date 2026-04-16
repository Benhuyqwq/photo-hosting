const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000; // 端口号，可自行修改

// 自动创建存放图片的uploads文件夹
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR);
}

// 配置图片上传规则
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => {
        // 用时间戳+随机数生成唯一文件名，防止重名覆盖
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueName + path.extname(file.originalname));
    }
});

// 只允许上传图片文件
const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('仅支持上传JPG/PNG/GIF等图片格式'), false);
        }
    },
    limits: { fileSize: 10 * 1024 * 1024 } // 单张图片最大10MB
});

// 让uploads文件夹里的图片可以通过URL直接访问
app.use('/photos', express.static(UPLOAD_DIR));

// 图片上传接口
app.post('/upload', upload.single('photo'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: '请选择要上传的图片' });
    
    // 生成访问链接（部署后把localhost换成你的域名）
    const fileUrl = `http://localhost:${PORT}/photos/${req.file.filename}`;
    res.json({
        success: true,
        url: fileUrl,
        filename: req.file.filename,
        size: req.file.size
    });
});

// 首页显示上传页面
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`✅ 图床服务已启动！`);
    console.log(`📌 本地访问地址：http://localhost:${PORT}`);
    console.log(`📂 图片保存位置：${UPLOAD_DIR}`);
});