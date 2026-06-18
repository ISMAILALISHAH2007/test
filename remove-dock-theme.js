const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'Project ultron');
const htmlFiles = ['index.html', 'biosphere.html', 'debris.html', 'mining.html', 'kinetic.html', 'control-panel.html', 'login.html'];

htmlFiles.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Remove the mobile theme toggle button from the dock
        content = content.replace(/<button class="dock-item mobile-theme-toggle"[\s\S]*?<\/button>\s*/, '');

        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Removed theme from dock in ${file}`);
    }
});