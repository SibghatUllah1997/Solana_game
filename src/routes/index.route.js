const express = require('express');
const router = express.Router();
const multer = require("multer");
const fs = require('fs');
const path = require('path');
const common = require('../controllers/index.controller')

// Ensure public directory exists
const publicDir = path.join(__dirname, '../../public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Ensure directory exists
        if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
        }
        cb(null, publicDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const extension = file.originalname ? file.originalname.split('.').pop() : 'png';
        cb(null, `${uniqueSuffix}.${extension}`);
    },
});

const upload = multer({ storage: storage });


router.get("/list-images", common.getListOfImages);
router.get("/list-metadata", common.getListOfMetadata);

router.post("/generate-image", common.generateImage);
router.post("/save-image-from-url", common.saveImageFromUrl);
router.post("/generate-image-with-tokenId", common.generateImageWithTokenId);
router.post("/generate-cards", upload.single("image"), common.generateCards);
router.post("/generate-character-with-tokenId", common.generateCharacterWithTokenId);
router.post("/pinata/upload-asset", upload.single("image"), common.uploadAssetToPinata);

module.exports = router;