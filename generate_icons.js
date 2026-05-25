const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SRC_ASSETS = path.join(__dirname, 'src', 'assets', 'logo.png');

const SIZES = {
    mdpi: 48,
    hdpi: 72,
    xhdpi: 96,
    xxhdpi: 144,
    xxxhdpi: 192
};

function createSvg(size, isRound) {
    const bg = isRound ? `<circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="#D4AF37" />` 
                       : `<rect width="${size}" height="${size}" rx="${size/8}" fill="#D4AF37" />`;
    
    return Buffer.from(`
        <svg width="${size}" height="${size}">
            ${bg}
            <text x="50%" y="55%" font-family="sans-serif" font-weight="bold" font-size="${size * 0.6}px" fill="#1E1E1E" text-anchor="middle" dominant-baseline="middle">T</text>
        </svg>
    `);
}

async function generate() {
    try {
        const assetsDir = path.dirname(SRC_ASSETS);
        if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

        // Guardar logo.png para el splash screen (256x256)
        await sharp(createSvg(256, false)).png().toFile(SRC_ASSETS);
        console.log('✅ Creado src/assets/logo.png');

        for (const [res, size] of Object.entries(SIZES)) {
            const dirPath = path.join(__dirname, 'android', 'app', 'src', 'main', 'res', `mipmap-${res}`);
            if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });

            await sharp(createSvg(size, false)).png().toFile(path.join(dirPath, 'ic_launcher.png'));
            await sharp(createSvg(size, true)).png().toFile(path.join(dirPath, 'ic_launcher_round.png'));
            console.log(`✅ Creados iconos para mipmap-${res} (${size}x${size})`);
        }
        
        console.log('Proceso completado.');
    } catch (err) {
        console.error('Error generando iconos:', err);
    }
}

generate();
