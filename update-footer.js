const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'Project ultron');
const files = ['index.html', 'biosphere.html', 'debris.html', 'mining.html', 'kinetic.html'];

const newFooter = `
    <footer id="operations-terminal" style="border-top: 1px solid rgba(255,255,255,0.05); padding-top: 4rem; background: linear-gradient(180deg, transparent, rgba(0,0,0,0.4));">
        <div class="footer-layout-matrix" style="display: grid; grid-template-columns: 1fr 2fr 1fr; gap: 4rem; max-width: 1400px; margin: 0 auto 4rem auto; padding: 0 2rem;">
            
            <div class="footer-brand-column">
                <div class="logo" style="margin-bottom: 1.5rem; font-size: 1.2rem;">
                    <div class="logo-dot" style="background:var(--accent-color); box-shadow:0 0 10px var(--accent-color);"></div>
                    EARTH<span>/2050</span>
                </div>
                <p style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.6;">Global infrastructure directory and planetary telemetry mesh. Unified under the 2050 Earth Restoration Act.</p>
            </div>

            <div class="footer-links-grid" style="display: flex; justify-content: space-around; font-family: monospace; font-size: 0.8rem;">
                <div>
                    <h5 style="color: var(--text-primary); margin-bottom: 1rem; letter-spacing: 1px;">SYSTEMS</h5>
                    <ul style="list-style: none; padding: 0; display: flex; flex-direction: column; gap: 0.8rem;">
                        <li><a href="debris.html" style="color: var(--text-secondary); text-decoration: none; transition: color 0.3s;">Orbital Defense</a></li>
                        <li><a href="mining.html" style="color: var(--text-secondary); text-decoration: none; transition: color 0.3s;">Deep Core Mining</a></li>
                        <li><a href="kinetic.html" style="color: var(--text-secondary); text-decoration: none; transition: color 0.3s;">Kinetic Grid</a></li>
                        <li><a href="biosphere.html" style="color: var(--text-secondary); text-decoration: none; transition: color 0.3s;">Biosphere</a></li>
                    </ul>
                </div>
                <div>
                    <h5 style="color: var(--text-primary); margin-bottom: 1rem; letter-spacing: 1px;">TELEMETRY</h5>
                    <ul style="list-style: none; padding: 0; display: flex; flex-direction: column; gap: 0.8rem;">
                        <li><a href="#" style="color: var(--text-secondary); text-decoration: none;">Live Metrics</a></li>
                        <li><a href="#" style="color: var(--text-secondary); text-decoration: none;">System Logs</a></li>
                        <li><a href="#" style="color: var(--text-secondary); text-decoration: none;">API Access</a></li>
                    </ul>
                </div>
            </div>

            <div class="footer-status-column" style="text-align: right;">
                <div class="status-indicator-pill" style="display: inline-flex; border: 1px solid var(--accent-color); background: rgba(0,0,0,0.2); padding: 0.5rem 1rem; border-radius: 50px; margin-bottom: 1.5rem;">
                    <span class="pulse-beacon" style="background:var(--accent-color); box-shadow:0 0 10px var(--accent-color); width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 10px;"></span>
                    <span style="font-family: monospace; font-size: 0.7rem; color: var(--text-primary);">ALL SYSTEMS NOMINAL</span>
                </div>
                <div style="font-family: monospace; font-size: 0.7rem; color: var(--text-secondary); margin-bottom: 0.5rem;">LATEST_SYNC: <span style="color:var(--text-primary);">LIVE</span></div>
                <div style="font-family: monospace; font-size: 0.7rem; color: var(--text-secondary);">NODE: <span style="color:var(--text-primary);">GCS-09</span></div>
            </div>

        </div>

        <div class="footer-base-clearance-bar" style="border-top: 1px solid rgba(255,255,255,0.05); padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center; font-family: monospace; font-size: 0.7rem; color: var(--text-muted); max-width: 1400px; margin: 0 auto;">
            <div>© 2050 GLOBAL PROTOCOL LABS</div>
            
            <button id="orbital-return-trigger" style="background: none; border: 1px solid var(--glass-border); padding: 0.5rem 1.5rem; border-radius: 50px; color: var(--text-primary); cursor: pointer; display: flex; align-items: center; gap: 8px; font-family: monospace; font-size: 0.7rem; transition: all 0.3s;">
                <span>RETURN TO TOP</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
            </button>

            <div>SECURE_HASH: 0x9928AF1102EC3B</div>
        </div>
    </footer>
`;

const navUpdateRegex = /<nav>[\s\S]*?<\/nav>/;
const getNewNav = (activePage) => `
    <nav>
        <a href="index.html" class="logo">
            <div class="logo-dot" style="background:var(--accent-color); box-shadow:0 0 10px var(--accent-color);"></div>EARTH<span>/2050</span>
        </a>
        <div class="nav-links">
            <a href="index.html" ${activePage === 'index' ? 'class="active-link" style="color:var(--accent-color);"' : ''}>Overview</a>
            <a href="debris.html" ${activePage === 'debris' ? 'class="active-link" style="color:var(--accent-color);"' : ''}>Orbital Debris</a>
            <a href="mining.html" ${activePage === 'mining' ? 'class="active-link" style="color:var(--accent-color);"' : ''}>Core Mining</a>
            <a href="kinetic.html" ${activePage === 'kinetic' ? 'class="active-link" style="color:var(--accent-color);"' : ''}>Kinetic Grid</a>
            <a href="biosphere.html" ${activePage === 'biosphere' ? 'class="active-link" style="color:var(--accent-color);"' : ''}>Biosphere</a>
        </div>
        <div class="nav-actions-right">
            <button id="open-portal" class="nav-action-btn">System Access</button>
            <button id="theme-toggle"><span class="mode-icon"></span></button>
        </div>
    </nav>
`;

files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Update Footer
        content = content.replace(/<footer id="operations-terminal"[\s\S]*?<\/footer>/, newFooter);
        
        // Update Nav
        const pageName = file.replace('.html', '');
        content = content.replace(navUpdateRegex, getNewNav(pageName));
        
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated footer and nav in ${file}`);
    }
});
