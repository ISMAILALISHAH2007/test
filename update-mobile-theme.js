const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'Project ultron');
const files = ['index.html', 'biosphere.html', 'debris.html', 'mining.html', 'kinetic.html'];

files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Ensure mobile dock has the theme toggle class
        content = content.replace(/<div class="dock-item">([\s\S]*?)<span class="dock-label">Theme<\/span>([\s\S]*?)<\/div>/g, '<button class="dock-item theme-switch" style="background:none;border:none;">$1<span class="dock-label">Theme</span>$2</button>');
        
        // If there isn't a theme button in the dock, we add one
        if (!content.includes('<span class="dock-label">Theme</span>')) {
             content = content.replace(/<div class="mobile-app-dock liquid-blur">/g, 
                '<div class="mobile-app-dock liquid-blur">\n        <button class="dock-item theme-switch" style="background:none;border:none;cursor:pointer;"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg><span class="dock-label">Theme</span></button>'
             );
        }

        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated mobile dock in ${file}`);
    }
});