const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'Project ultron');
const htmlFiles = ['index.html', 'biosphere.html', 'debris.html', 'mining.html', 'kinetic.html', 'control-panel.html', 'login.html'];

const mobileDockHTML = `
    <div class="mobile-app-dock liquid-blur">
        <a href="index.html" class="dock-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
            <span class="dock-label">Hub</span>
        </a>
        <a href="debris.html" class="dock-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
            <span class="dock-label">Orb</span>
        </a>
        <button class="dock-item mobile-theme-toggle" style="background:none;border:none;cursor:pointer;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
            <span class="dock-label">Theme</span>
        </button>
        <a href="login.html" class="dock-item" id="mobile-portal-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            <span class="dock-label">Sys</span>
        </a>
    </div>
`;

htmlFiles.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // 1. If mobile-app-dock exists, replace it entirely with the cleaned up version
        if (content.includes('mobile-app-dock')) {
            content = content.replace(/<div class="mobile-app-dock[\s\S]*?<\/div>\s*<\/div>/, mobileDockHTML);
        } else {
            // If it doesn't exist (like in control-panel.html), inject it before scripts
            content = content.replace(/(<script src="https:\/\/cdnjs\.cloudflare\.com)/, mobileDockHTML + '\n    $1');
        }

        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Cleaned up mobile dock in ${file}`);
    }
});