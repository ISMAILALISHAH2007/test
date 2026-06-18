const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'Project ultron');

// Map of content to inject right before the footer in each file
const contentMap = {
    'index.html': `
        <section id="global-infrastructure" style="border-top: 1px solid var(--nav-border); padding: 5rem 1.5rem;">
            <div class="section-header-panel" style="max-width: 800px; margin: 0 auto 4rem auto; text-align: center;">
                <div class="meta-label">Planetary Overview</div>
                <h2>Global Infrastructure Nodes</h2>
                <p>Real-time status of the primary megastructures keeping the planet viable. These nodes form the backbone of the Earth 2050 Restoration Act.</p>
            </div>
            <div class="staggered-directory-layout" style="max-width: 1400px; margin: 0 auto;">
                <div class="premium-glass-card liquid-blur">
                    <div class="node-meta"><span class="node-index">// NODE_01</span><span class="node-badge" style="color:#3b82f6;">ACTIVE</span></div>
                    <div class="node-content">
                        <h3>Sector 4: Atlantic Scrubber</h3>
                        <p>A massive ocean-tethered carbon sink. Currently processing 4.2 million tons of atmospheric CO2 per day using genetically modified algae blooms.</p>
                    </div>
                </div>
                <div class="premium-glass-card liquid-blur">
                    <div class="node-meta"><span class="node-index">// NODE_02</span><span class="node-badge" style="color:#10b981;">OPTIMAL</span></div>
                    <div class="node-content">
                        <h3>Sector 9: Siberian Vault</h3>
                        <p>Underground genetic repository and permafrost stabilizer. Maintaining global temperature baselines via autonomous cooling spires.</p>
                    </div>
                </div>
                <div class="premium-glass-card liquid-blur">
                    <div class="node-meta"><span class="node-index">// NODE_03</span><span class="node-badge" style="color:#f59e0b;">MAINTENANCE</span></div>
                    <div class="node-content">
                        <h3>Sector 12: Saharan Solar Grid</h3>
                        <p>The primary power source for the European kinetic distribution network. Currently operating at 82% efficiency due to recent dust storms.</p>
                    </div>
                </div>
            </div>
        </section>
    `,
    'mining.html': `
        <section id="thermal-dynamics" style="border-top: 1px solid var(--nav-border); padding: 5rem 1.5rem;">
            <div class="vitals-split-layout" style="max-width: 1400px; margin: 0 auto;">
                <div class="vitals-left-panel">
                    <div class="meta-label" style="color:#f59e0b;">Subterranean Diagnostics</div>
                    <h2>Material Processing Pipeline</h2>
                    <p>Once rare earth minerals are ablated from the asteroid core, they are transported via magnetic rails to the orbital smelters. This pipeline is fully automated and runs at 0 gravity to ensure perfect crystalline structures in the resulting alloys.</p>
                </div>
                <div class="vitals-right-panel">
                    <div class="hud-telemetry-box liquid-blur">
                        <div class="hud-row"><span>Smelter Array Alpha</span><span style="color:#10b981;">3200°C - OPTIMAL</span></div>
                        <div class="hud-row"><span>Magnetic Rail Tension</span><span style="color:#f59e0b;">8.4 G - FLUCTUATING</span></div>
                        <div class="hud-row"><span>Slag Ejection Rate</span><span>12.4 T/Hour</span></div>
                        <div class="hud-row"><span>Refined Output (Daily)</span><span style="color:#3b82f6;">420 Tons</span></div>
                    </div>
                </div>
            </div>
        </section>
    `,
    'biosphere.html': `
        <section id="synthetic-organisms" style="border-top: 1px solid var(--nav-border); padding: 5rem 1.5rem;">
            <div class="section-header-panel" style="max-width: 800px; margin: 0 auto 4rem auto; text-align: center;">
                <div class="meta-label" style="color:#10b981;">Genesis Catalog</div>
                <h2>Synthetic Organism Profiles</h2>
                <p>A deep dive into the engineered flora replacing Earth's extinct biomes. Each organism is designed with a specific environmental repair function.</p>
            </div>
            <div class="directory-grid" style="max-width: 1400px; margin: 0 auto;">
                <div class="dash-card liquid-blur">
                    <h4 style="color:#10b981;">Aero-Fern V6</h4>
                    <p>A floating, lighter-than-air fern that utilizes hydrogen bladders to stay airborne. Deployed in highly polluted urban centers to absorb particulate matter directly from the smog layer.</p>
                </div>
                <div class="dash-card liquid-blur">
                    <h4 style="color:#10b981;">Litho-Moss</h4>
                    <p>A genetically engineered lichen capable of breaking down concrete and asphalt in abandoned city zones, turning them back into nutrient-rich topsoil within months.</p>
                </div>
                <div class="dash-card liquid-blur">
                    <h4 style="color:#10b981;">Thermo-Vine</h4>
                    <p>Designed for the equator, these vines absorb extreme heat and convert it into a cooling chemical vapor, acting as a natural air conditioner for surrounding biomes.</p>
                </div>
                <div class="dash-card liquid-blur">
                    <h4 style="color:#10b981;">Bioluminescent Kelp</h4>
                    <p>Deployed in the oceans, this kelp glows brightly when it detects dangerous levels of acidity or toxins, serving as a live, visual warning system for ecological monitoring drones.</p>
                </div>
            </div>
        </section>
    `,
    'debris.html': `
        <section id="kessler-syndrome" style="border-top: 1px solid var(--nav-border); padding: 5rem 1.5rem;">
            <div class="chronology-split-grid" style="max-width: 1400px; margin: 0 auto;">
                <div class="chronology-left-sticky">
                    <div class="meta-label" style="color:#ef4444;">Threat Analysis</div>
                    <h2>Kessler Syndrome Projections</h2>
                    <p>If the current debris field density increases by 4.2%, we risk a cascading collision event. The orbital defense grid must maintain a strict ablation schedule to prevent total lockout from space.</p>
                </div>
                <div class="vitals-right-panel">
                    <div class="monitor-data-strip liquid-blur" style="border-color: rgba(239, 68, 68, 0.3);">
                        <div class="strip-meta">
                            <div class="strip-title">High-Risk Trajectories</div>
                            <div class="strip-metric" style="color:#ef4444;">844 Objects</div>
                        </div>
                        <div class="bar-track"><div class="bar-fill" data-progress="84%" style="background:#ef4444;"></div></div>
                    </div>
                    <div class="monitor-data-strip liquid-blur">
                        <div class="strip-meta">
                            <div class="strip-title">Ablation Laser Availability</div>
                            <div class="strip-metric">92%</div>
                        </div>
                        <div class="bar-track"><div class="bar-fill" data-progress="92%" style="background:#10b981;"></div></div>
                    </div>
                    <div class="hud-telemetry-box liquid-blur" style="margin-top: 2rem;">
                        <h4 style="font-family: monospace; font-size: 0.8rem; margin-bottom: 1rem; color: var(--text-secondary);">RECENT ELIMINATIONS</h4>
                        <div class="hud-row"><span>Sat-V4 Fragment</span><span style="color:#10b981;">VAPORIZED (04:12 UTC)</span></div>
                        <div class="hud-row"><span>Booster Stage 9</span><span style="color:#10b981;">VAPORIZED (08:44 UTC)</span></div>
                        <div class="hud-row"><span>Unknown Debris #882</span><span style="color:#f59e0b;">TRACKING</span></div>
                    </div>
                </div>
            </div>
        </section>
    `,
    'kinetic.html': `
        <section id="faultline-mapping" style="border-top: 1px solid var(--nav-border); padding: 5rem 1.5rem;">
            <div class="section-header-panel" style="max-width: 800px; margin: 0 auto 4rem auto; text-align: center;">
                <div class="meta-label" style="color:#3b82f6;">Energy Distribution</div>
                <h2>Global Faultline Grid</h2>
                <p>By placing shock-absorber megastructures directly onto active tectonic plates, we have neutralized earthquakes and created an infinite power source.</p>
            </div>
            <div class="staggered-directory-layout" style="max-width: 1400px; margin: 0 auto;">
                <div class="premium-glass-card liquid-blur">
                    <div class="node-meta"><span class="node-index">// GRID_ALPHA</span><span class="node-badge" style="color:#3b82f6;">MAX YIELD</span></div>
                    <div class="node-content">
                        <h3>Ring of Fire Tap</h3>
                        <p>The largest kinetic harvester on Earth. Placed along the Pacific Rim, this system generates 60% of the world's power by converting oceanic trench friction into electrical potential.</p>
                    </div>
                </div>
                <div class="premium-glass-card liquid-blur">
                    <div class="node-meta"><span class="node-index">// GRID_BETA</span><span class="node-badge" style="color:#10b981;">STABLE</span></div>
                    <div class="node-content">
                        <h3>Mid-Atlantic Ridge</h3>
                        <p>An underwater cable network that stretches across the Atlantic floor. It uses the slow divergence of tectonic plates to slowly wind massive subterranean flywheels.</p>
                    </div>
                </div>
            </div>
        </section>
    `
};

Object.keys(contentMap).forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Remove old nav button logic, change to login.html link
        content = content.replace(/<button id="open-portal" class="nav-action-btn">System Access<\/button>/g, '<a href="login.html" class="nav-action-btn" style="text-decoration: none;" id="nav-system-access">System Access</a>');

        // Insert new content right before </main>
        if (content.includes('</main>')) {
            content = content.replace('</main>', `${contentMap[file]}\n    </main>`);
        } else {
            // If no </main>, insert before footer
            content = content.replace('<footer', `${contentMap[file]}\n    <footer`);
        }

        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Injected massive content into ${file}`);
    }
});
