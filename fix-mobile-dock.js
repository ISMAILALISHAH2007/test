const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'Project ultron');
const files = ['index.html', 'biosphere.html', 'debris.html', 'mining.html', 'kinetic.html'];

files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // 1. Fix the mobile dock "Sys" button to be an anchor tag linking to login.html
        content = content.replace(/<div class="dock-item" id="mobile-portal-btn">([\s\S]*?)<\/div>\s*<\/div>\s*<script/g, '<a href="login.html" class="dock-item" id="mobile-portal-btn">$1</a>\n    </div>\n\n    <script');

        // 2. Ensure auth guard handles the mobile dock as well
        if (content.includes('localStorage.getItem(\'earth2050_auth\')')) {
            const authGuardLogic = `
    const navSysAccess = document.getElementById('nav-system-access');
    const mobileSysAccess = document.getElementById('mobile-portal-btn');
    if (localStorage.getItem('earth2050_auth') === 'true') {
        if (navSysAccess) {
            navSysAccess.href = 'control-panel.html';
            navSysAccess.innerText = 'Control Panel';
        }
        if (mobileSysAccess) {
            mobileSysAccess.href = 'control-panel.html';
        }
    }
            `;
            // Replace the old auth guard in app.js (we'll do this via app.js replace tool later, but good to know)
        }
        
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Fixed mobile dock in ${file}`);
    }
});
