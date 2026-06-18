const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'Project ultron');
const htmlFiles = ['index.html', 'biosphere.html', 'debris.html', 'mining.html', 'kinetic.html', 'control-panel.html', 'login.html'];
const cacheBustStr = `styles.css?v=${Date.now()}`;

htmlFiles.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Force browser to load the newest CSS
        content = content.replace(/href="styles\.css[^"]*"/g, `href="${cacheBustStr}"`);

        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Cache busted CSS in ${file}`);
    }
});