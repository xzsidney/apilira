"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const crypto_1 = require("crypto");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
// Usa a pasta persistente se existir na env, senão usa a pasta local
const uploadDir = process.env.PERSISTENT_UPLOAD_DIR || path_1.default.join(__dirname, '../../public/uploads');
const defaultSubfolders = ['characters', 'stories', 'arenas', 'sprites'];
const allowedMimeToExt = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};
const allowedOriginalExts = new Set(['.jpg', '.jpeg', '.png', '.webp']);
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir, { recursive: true });
}
for (const sub of defaultSubfolders) {
    const dir = path_1.default.join(uploadDir, sub);
    if (!fs_1.default.existsSync(dir)) {
        fs_1.default.mkdirSync(dir, { recursive: true });
    }
}
function hasValidImageMagicBytes(filePath, mimeType) {
    try {
        const fd = fs_1.default.openSync(filePath, 'r');
        const buf = Buffer.alloc(12);
        const bytesRead = fs_1.default.readSync(fd, buf, 0, 12, 0);
        fs_1.default.closeSync(fd);
        if (bytesRead < 4)
            return false;
        if (mimeType === 'image/jpeg') {
            return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
        }
        if (mimeType === 'image/png') {
            return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
        }
        if (mimeType === 'image/webp') {
            return (bytesRead >= 12 &&
                buf.toString('ascii', 0, 4) === 'RIFF' &&
                buf.toString('ascii', 8, 12) === 'WEBP');
        }
        return false;
    }
    catch {
        return false;
    }
}
const storage = multer_1.default.diskStorage({
    destination: (req, _file, cb) => {
        const rawFolder = (typeof req.body?.folder === 'string' && req.body.folder.trim()) ||
            (typeof req.query?.folder === 'string' && req.query.folder.trim()) ||
            'characters';
        // Restringe estritamente às subpastas permitidas (evita criação arbitrária no disco)
        const safeFolder = defaultSubfolders.includes(rawFolder)
            ? rawFolder
            : 'characters';
        cb(null, path_1.default.join(uploadDir, safeFolder));
    },
    filename: (_req, file, cb) => {
        const ext = allowedMimeToExt[file.mimetype] || '.png';
        const filename = `${(0, crypto_1.randomUUID)()}${ext}`;
        cb(null, filename);
    },
});
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (_req, file, cb) => {
        const origExt = path_1.default.extname(file.originalname).toLowerCase();
        if (allowedMimeToExt[file.mimetype] && allowedOriginalExts.has(origExt)) {
            cb(null, true);
        }
        else {
            cb(new Error('Formato de arquivo inválido. Apenas JPEG, PNG e WEBP são permitidos.'));
        }
    },
});
// Endpoint de Upload (autenticado)
router.post('/', authMiddleware_1.authMiddleware, upload.single('avatar'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
        }
        if (!hasValidImageMagicBytes(req.file.path, req.file.mimetype)) {
            try {
                fs_1.default.unlinkSync(req.file.path);
            }
            catch {
                // ignore cleanup failure
            }
            return res.status(400).json({ error: 'Conteúdo do arquivo inválido ou corrompido.' });
        }
        // Pega o diretório real onde o multer salvou o arquivo no disco
        const relativeDir = path_1.default.relative(uploadDir, req.file.destination).replace(/\\/g, '/');
        const safeFolder = relativeDir || 'characters';
        // Constrói a URL para acessar a imagem estaticamente
        const avatarUrl = `/uploads/${safeFolder}/${req.file.filename}`;
        return res.status(200).json({ url: avatarUrl });
    }
    catch (error) {
        console.error('Erro no upload físico:', error);
        return res.status(500).json({ error: 'Erro ao processar o upload da imagem.' });
    }
});
exports.default = router;
