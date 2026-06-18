// Script to universally update the Navbar across all files to a Next-Level Professional design
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'Project ultron');
const files = ['index.html', 'biosphere.html', 'debris.html', 'mining.html', 'kinetic.html', 'control-panel.html', 'login.html'];

const navUpdateRegex = /<nav>[\s\S]*?<\/nav>/;

const getNewNav = (activePage) => `
    <nav class="premium-nav">
        <a href="index.html" class="nav-logo">
            <div class="nav-logo-icon"></div>
            EARTH<span class="nav-logo-dim">/2050</span>
        </a>
        
        ${activePage !== 'login' ? `
        <div class="nav-center-links">
            <a href="index.html" class="nav-link ${activePage === 'index' ? 'active' : ''}">Overview</a>
            <a href="debris.html" class="nav-link ${activePage === 'debris' ? 'active' : ''}">Orbit</a>
            <a href="mining.html" class="nav-link ${activePage === 'mining' ? 'active' : ''}">Core</a>
            <a href="kinetic.html" class="nav-link ${activePage === 'kinetic' ? 'active' : ''}">Kinetic</a>
            <a href="biosphere.html" class="nav-link ${activePage === 'biosphere' ? 'active' : ''}">Biosphere</a>
        </div>
        ` : '<div class="nav-center-links"><span style="font-family: monospace; letter-spacing: 2px; color: var(--text-secondary); font-size: 0.8rem;">SECURE AUTHENTICATION PORTAL</span></div>'}

        <div class="nav-right-actions">
            <button id="theme-toggle-btn" class="theme-switch" aria-label="Toggle Theme">
                <svg class="sun-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
                <svg class="moon-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            </button>
            ${activePage !== 'login' ? `<a href="login.html" class="nav-portal-btn" id="nav-system-access">System Access</a>` : `<a href="index.html" class="nav-portal-btn">Return</a>`}
        </div>
    </nav>
`;

files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        const pageName = file.replace('.html', '');
        content = content.replace(navUpdateRegex, getNewNav(pageName));
        
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Upgraded Navbar in ${file}`);
    }
});
