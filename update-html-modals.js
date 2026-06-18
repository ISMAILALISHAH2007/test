const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'Project ultron');
const files = ['index.html', 'biosphere.html', 'debris.html', 'mining.html', 'kinetic.html'];

files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Remove the old modal
        content = content.replace(/<div id="user-portal-modal"[\s\S]*?<\/div>\s*<\/div>\s*(<script src="https:\/\/cdnjs.cloudflare.com)/g, '$1');
        
        // Update nav-action-btn to link to control panel
        content = content.replace(/<button id="open-portal" class="nav-action-btn">System Access<\/button>/g, '<a href="control-panel.html" class="nav-action-btn" style="text-decoration: none;">System Access</a>');
        
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Cleaned UI in ${file}`);
    }
});