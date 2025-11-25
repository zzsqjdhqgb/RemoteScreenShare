const sharp = require('sharp');
const pngToIco = require('png-to-ico').default; // Access the default export
const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, 'public', 'icon.svg');
const pngPath = path.join(__dirname, 'public', 'icon.png');
const icoPath = path.join(__dirname, 'public', 'icon.ico');

async function convert() {
    try {
        console.log('Generating PNGs...');
        const sizes = [16, 32, 48, 64, 128, 256];
        const pngPaths = [];

        for (const size of sizes) {
            const p = path.join(__dirname, 'public', `icon-${size}.png`);
            await sharp(svgPath).resize(size, size).png().toFile(p);
            pngPaths.push(p);
        }
        
        console.log('Converting PNGs to ICO...');
        const buf = await pngToIco(pngPaths);
        fs.writeFileSync(icoPath, buf);
        
        console.log('Success! Created public/icon.ico');
        
        // Cleanup
        for (const p of pngPaths) {
            fs.unlinkSync(p);
        }
    } catch (error) {
        console.error('Error converting icon:', error);
        process.exit(1);
    }
}

convert();