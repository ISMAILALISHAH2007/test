const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'Project ultron');
const htmlFiles = ['index.html', 'biosphere.html', 'debris.html', 'mining.html', 'kinetic.html', 'control-panel.html', 'login.html'];

htmlFiles.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // 1. Forcefully remove any stray theme buttons in the mobile dock, AGAIN.
        content = content.replace(/<button class="dock-item theme-switch"[\s\S]*?<\/button>/g, '');
        content = content.replace(/<button class="dock-item mobile-theme-toggle"[\s\S]*?<\/button>/g, '');
        
        // Ensure the top nav button uses a rock-solid ID and class
        content = content.replace(/id="theme-toggle-btn" class="theme-switch"/g, 'id="global-theme-toggle" class="global-theme-toggle"');

        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Cleaned HTML structure in ${file}`);
    }
});
