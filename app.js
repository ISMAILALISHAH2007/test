// =========================================================================
// EARTH 2050 - GENESIS PROTOCOL ENGINE V2.0
// Ultra-Premium WebGL 3D Application
// =========================================================================

document.addEventListener("DOMContentLoaded", () => {
    // 0. VERIFY GSAP & INITIALIZE
    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);
    } 

    window.globalSpinSpeed = 1.0;
    const isMobile = window.innerWidth <= 768;
    const rootElement = document.documentElement;

    // =========================================================================
    // 1. STATE MANAGER (localStorage Persistence)
    // =========================================================================
    const SystemState = {
        color: localStorage.getItem('e2050_color') || '#3b82f6',
        speed: parseFloat(localStorage.getItem('e2050_speed')) || 1.0,
        theme: localStorage.getItem('e2050_theme') || 'dark',
        haptics: localStorage.getItem('e2050_haptics') !== 'false',
        audio: localStorage.getItem('e2050_audio') === 'true',

        save() {
            localStorage.setItem('e2050_color', this.color);
            localStorage.setItem('e2050_speed', this.speed);
            localStorage.setItem('e2050_theme', this.theme);
            localStorage.setItem('e2050_haptics', this.haptics);
            localStorage.setItem('e2050_audio', this.audio);
        },

        apply() {
            rootElement.style.setProperty('--accent-color', this.color);
            rootElement.setAttribute("data-theme", this.theme);
            document.body.setAttribute("data-theme", this.theme);
            window.globalSpinSpeed = this.speed;

            const hToggle = document.getElementById('haptic-toggle');
            if (hToggle) hToggle.checked = this.haptics;
            
            const aToggle = document.getElementById('audio-toggle');
            if (aToggle) aToggle.checked = this.audio;
            
            const sSlider = document.getElementById('sys-speed-slider');
            const sDisplay = document.getElementById('speed-val-display');
            if (sSlider) {
                sSlider.value = this.speed;
                if (sDisplay) sDisplay.innerText = this.speed.toFixed(1) + "x";
            }

            if (window.kineticCoreMat) window.kineticCoreMat.color.set(this.color);
            if (window.outerRingMaterial) window.outerRingMaterial.color.set(this.color);
            
            if (window.globalScene) {
                window.globalScene.background = null; 
                if (window.globalScene.fog) {
                    window.globalScene.fog.color.set(this.theme === "light" ? "#f4f4f5" : "#060709");
                }
            }
            if (window.globalBloomPass) {
                window.globalBloomPass.strength = this.theme === "light" ? 0.2 : 1.2;
            }
        }
    };

    // =========================================================================
    // 2. SENSORY ENGINE (Haptics & Audio)
    // =========================================================================
    const Sensory = {
        audioCtx: null,
        osc: null,
        gainNode: null,

        init: function() {
            const hapticToggle = document.getElementById('haptic-toggle');
            const audioToggle = document.getElementById('audio-toggle');
            
            if (hapticToggle) {
                hapticToggle.addEventListener('change', (e) => { 
                    SystemState.haptics = e.target.checked; 
                    SystemState.save();
                });
            }
            if (audioToggle) {
                audioToggle.addEventListener('change', (e) => {
                    SystemState.audio = e.target.checked;
                    SystemState.save();
                    if (SystemState.audio) this.startAudio();
                    else this.stopAudio();
                });
            }
            document.body.addEventListener('click', () => {
                if (SystemState.audio && !this.audioCtx) this.startAudio();
            }, { once: true });
        },

        pulse: function() {
            if (SystemState.haptics && navigator.vibrate) navigator.vibrate(15);
        },

        heavyPulse: function() {
            if (SystemState.haptics && navigator.vibrate) navigator.vibrate([30, 50, 30]);
        },

        startAudio: function() {
            if (!this.audioCtx) {
                this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                this.osc = this.audioCtx.createOscillator();
                this.gainNode = this.audioCtx.createGain();
                this.osc.type = 'sine';
                this.osc.frequency.setValueAtTime(45, this.audioCtx.currentTime); 
                this.gainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
                this.gainNode.gain.linearRampToValueAtTime(0.05, this.audioCtx.currentTime + 2); 
                this.osc.connect(this.gainNode);
                this.gainNode.connect(this.audioCtx.destination);
                this.osc.start();
            } else if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
        },

        stopAudio: function() {
            if (this.audioCtx && this.audioCtx.state === 'running') {
                this.gainNode.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 1);
                setTimeout(() => this.audioCtx.suspend(), 1000);
            }
        }
    };
    Sensory.init();

    document.querySelectorAll('button, a, .dock-item, .sidebar-item').forEach(el => {
        el.addEventListener('click', () => Sensory.pulse());
    });

    // =========================================================================
    // 3. UI & TRANSITIONS
    // =========================================================================
    const sweepLayer = document.getElementById("page-transition-layer");
    if (sweepLayer) {
        gsap.to(sweepLayer, { yPercent: -100, duration: 0.9, ease: "power3.inOut", delay: 0.1 });
        
        document.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function(e) {
                const targetUrl = this.getAttribute('href');
                if (!targetUrl || targetUrl.startsWith('#') || this.target === '_blank') return;
                e.preventDefault();
                gsap.fromTo(sweepLayer, { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: "power3.inOut", onComplete: () => { window.location.href = targetUrl; }});
            });
        });
    }

    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            SystemState.color = this.getAttribute('data-color');
            SystemState.save();
            SystemState.apply();
            Sensory.pulse();
        });
    });

    const speedSlider = document.getElementById('sys-speed-slider');
    if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
            SystemState.speed = parseFloat(e.target.value);
            SystemState.save();
            SystemState.apply();
        });
    }

    const themeToggle = document.getElementById("global-theme-toggle");
    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            SystemState.theme = SystemState.theme === "light" ? "dark" : "light";
            SystemState.save();
            SystemState.apply();
            Sensory.pulse();
        });
    }

    const navSysAccess = document.getElementById('nav-system-access');
    const mobileSysAccess = document.getElementById('mobile-portal-btn');
    if (localStorage.getItem('earth2050_auth') === 'true') {
        if (navSysAccess) { navSysAccess.href = 'control-panel.html'; navSysAccess.innerText = 'Control Panel'; }
        if (mobileSysAccess) { mobileSysAccess.href = 'control-panel.html'; }
    }

    // =========================================================================
    // 4. CORE 3D ENGINE
    // =========================================================================
    const isBiospherePage = document.getElementById("biosphere-page") !== null;
    const isMiningPage = document.getElementById("mining-page") !== null;
    const isDebrisPage = document.getElementById("debris-page") !== null;
    const isKineticPage = document.getElementById("kinetic-page") !== null;
    const isControlPage = document.getElementById("control-page") !== null;
    const isLoginPage = document.getElementById("login-page") !== null;
    const isIndexPage = !isMiningPage && !isBiospherePage && !isDebrisPage && !isKineticPage && !isControlPage && !isLoginPage;

    const scene = new THREE.Scene();
    window.globalScene = scene;
    const initBgHex = SystemState.theme === "light" ? 0xf4f4f5 : 0x060709;
    scene.fog = new THREE.FogExp2(initBgHex, 0.08);
    scene.background = null; 

    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ReinhardToneMapping;
    renderer.toneMappingExposure = 1.2;
    
    const webglContainer = document.getElementById('webgl-container');
    if(webglContainer) webglContainer.appendChild(renderer.domElement);

    let composer;
    if (typeof THREE.EffectComposer !== 'undefined') {
        const renderScene = new THREE.RenderPass(scene, camera);
        const bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
        bloomPass.threshold = 0.2;
        bloomPass.strength = SystemState.theme === 'light' ? 0.2 : 1.2; 
        bloomPass.radius = 0.5;
        window.globalBloomPass = bloomPass;
        composer = new THREE.EffectComposer(renderer);
        composer.addPass(renderScene);
        composer.addPass(bloomPass);
    }

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        if (composer) composer.setSize(window.innerWidth, window.innerHeight);
    });

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(10, 10, 10);
    scene.add(mainLight);

    const fillLight = new THREE.PointLight(SystemState.color, 0.6);
    fillLight.position.set(-5, 2, 5);
    scene.add(fillLight);

    const scrollGroup = new THREE.Group();
    scene.add(scrollGroup);
    const primary3DGroup = new THREE.Group();
    scrollGroup.add(primary3DGroup);

    let targetMouseX = 0, targetMouseY = 0, actualMouseX = 0, actualMouseY = 0;
    window.addEventListener("mousemove", (event) => {
        targetMouseX = (event.clientX / window.innerWidth - 0.5) * 0.12;
        targetMouseY = (event.clientY / window.innerHeight - 0.5) * 0.12;
    });

    const loader = new THREE.TextureLoader();
    const earthTex = loader.load('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg');

    if (isKineticPage) {
        camera.position.set(0, 0, 10);
        const coreGeo = new THREE.IcosahedronGeometry(1.8, 4);
        const coreMat = new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.1, metalness: 0.9, reflectivity: 1, clearcoat: 1 });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        primary3DGroup.add(coreMesh);
        const wireGeo = new THREE.IcosahedronGeometry(2.1, 3);
        window.kineticCoreMat = new THREE.MeshStandardMaterial({ color: 0xef4444, wireframe: true, transparent: true, opacity: 0.3, emissive: 0xef4444, emissiveIntensity: 0.6 });
        const wireMesh = new THREE.Mesh(wireGeo, window.kineticCoreMat);
        primary3DGroup.add(wireMesh);
        const partGeo = new THREE.BufferGeometry();
        const partCount = 1500;
        const partPos = new Float32Array(partCount * 3);
        for(let i=0; i<partCount * 3; i+=3) {
            const u = Math.random(), v = Math.random();
            const theta = u * 2.0 * Math.PI, phi = Math.acos(2.0 * v - 1.0);
            const r = 2.4 + Math.pow(Math.random(), 3) * 4;
            partPos[i] = r * Math.sin(phi) * Math.cos(theta);
            partPos[i+1] = r * Math.sin(phi) * Math.sin(theta);
            partPos[i+2] = r * Math.cos(phi);
        }
        partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
        const particles = new THREE.Points(partGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.015, transparent: true, opacity: 0.4 }));
        primary3DGroup.add(particles);
        scrollGroup.position.set(3, 0, 0);
        function animateKinetic() {
            requestAnimationFrame(animateKinetic);
            coreMesh.rotation.y += 0.0003 * window.globalSpinSpeed;
            wireMesh.rotation.y -= 0.0008 * window.globalSpinSpeed;
            wireMesh.rotation.z += 0.0004 * window.globalSpinSpeed;
            particles.rotation.y += 0.0005 * window.globalSpinSpeed;
            const pulse = 1 + Math.sin(Date.now() * 0.003) * 0.03;
            wireMesh.scale.set(pulse, pulse, pulse);
            actualMouseX += (targetMouseX - actualMouseX) * 0.04; actualMouseY += (targetMouseY - actualMouseY) * 0.04;
            primary3DGroup.rotation.y = actualMouseX; primary3DGroup.rotation.x = actualMouseY;
            if(composer) composer.render(); else renderer.render(scene, camera);
        }
        animateKinetic();
        const gridData = document.getElementById("grid-data");
        const magmaFlow = document.getElementById("magma-flow-routing");
        if(gridData) {
            gsap.to(scrollGroup.position, { scrollTrigger: { trigger: gridData, start: "top bottom", end: "center center", scrub: 2, onUpdate: () => Sensory.pulse() }, x: -2.8, y: -1, z: 2, ease: "power2.inOut" });
            gsap.to(camera.position, { scrollTrigger: { trigger: gridData, start: "top bottom", end: "center center", scrub: 2 }, z: 12, ease: "power2.inOut" });
        }
        if(magmaFlow) {
            gsap.to(scrollGroup.position, { scrollTrigger: { trigger: magmaFlow, start: "top bottom", end: "center center", scrub: 2 }, x: 3.5, y: -2, z: 4, ease: "power2.inOut" });
            gsap.to(camera.position, { scrollTrigger: { trigger: magmaFlow, start: "top bottom", end: "center center", scrub: 2 }, z: 14, ease: "power2.inOut" });
        }
    }
    else if (isBiospherePage) {
        camera.position.set(0, 0, 11);
        const earthMat = new THREE.MeshStandardMaterial({ map: earthTex, color: 0x10b981, roughness: 0.8, metalness: 0.1, emissive: 0x06b6d4, emissiveIntensity: 0.1 });
        const earth = new THREE.Mesh(new THREE.SphereGeometry(2.4, 64, 64), earthMat);
        primary3DGroup.add(earth);
        const clouds = new THREE.Mesh(new THREE.SphereGeometry(2.45, 64, 64), new THREE.MeshStandardMaterial({ map: loader.load('https://unpkg.com/three-globe/example/img/earth-water.png'), transparent: true, opacity: 0.4, color: 0xffffff }));
        primary3DGroup.add(clouds);
        const atmo = new THREE.Mesh(new THREE.SphereGeometry(2.6, 64, 64), new THREE.MeshPhysicalMaterial({ color: 0x10b981, transparent: true, opacity: 0.15, roughness: 0, transmission: 0.9, thickness: 1 }));
        primary3DGroup.add(atmo);
        const helixGroup = new THREE.Group();
        const baseColor1 = 0x10b981; const baseColor2 = 0x06b6d4;
        const sphereGeo = new THREE.SphereGeometry(0.04, 16, 16);
        const linkGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.8, 8);
        linkGeo.rotateZ(Math.PI / 2);
        for (let i = 0; i < 40; i++) {
            const t = i * 0.3; const y = (i - 20) * 0.15;
            const x1 = Math.cos(t) * 0.8; const z1 = Math.sin(t) * 0.8;
            const x2 = Math.cos(t + Math.PI) * 0.8; const z2 = Math.sin(t + Math.PI) * 0.8;
            const m1 = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({color: baseColor1, emissive: baseColor1, emissiveIntensity: 0.5}));
            m1.position.set(x1, y, z1); helixGroup.add(m1);
            const m2 = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({color: baseColor2, emissive: baseColor2, emissiveIntensity: 0.5}));
            m2.position.set(x2, y, z2); helixGroup.add(m2);
            const link = new THREE.Mesh(linkGeo, new THREE.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.2}));
            link.position.set(0, y, 0); link.rotation.y = -t; helixGroup.add(link);
        }
        helixGroup.position.set(-3.5, 0, 0); scrollGroup.add(helixGroup);
        scrollGroup.position.set(4, 0, 0); scrollGroup.rotation.z = Math.PI / 10;
        function animateBio() {
            requestAnimationFrame(animateBio);
            earth.rotation.y += 0.0005 * window.globalSpinSpeed;
            clouds.rotation.y += 0.0007 * window.globalSpinSpeed;
            helixGroup.rotation.y -= 0.002 * window.globalSpinSpeed;
            helixGroup.rotation.x += 0.0005 * window.globalSpinSpeed;
            actualMouseY += (targetMouseY - actualMouseY) * 0.05;
            primary3DGroup.rotation.x = actualMouseY * 0.2;
            if(composer) composer.render(); else renderer.render(scene, camera);
        }
        animateBio();
        const dirNode = document.getElementById("directory-node");
        const geneDB = document.getElementById("genetic-database");
        const synthOrg = document.getElementById("synthetic-organisms");
        if(dirNode) {
            gsap.to(camera.position, { scrollTrigger: { trigger: dirNode, start: "top bottom", end: "bottom top", scrub: 2, onUpdate: () => Sensory.pulse() }, x: -2, y: -4, z: 10, ease: "power2.inOut" });
            gsap.to(scrollGroup.position, { scrollTrigger: { trigger: dirNode, start: "top bottom", end: "bottom top", scrub: 2 }, x: -3.5, ease: "power2.inOut" });
            gsap.to(scrollGroup.rotation, { scrollTrigger: { trigger: dirNode, start: "top bottom", end: "bottom top", scrub: 2 }, z: Math.PI/4, ease: "power2.inOut" });
        }
        if(geneDB) {
            gsap.to(primary3DGroup.position, { scrollTrigger: { trigger: geneDB, start: "top bottom", end: "bottom top", scrub: 2 }, x: 6, ease: "power2.inOut" });
            gsap.to(helixGroup.position, { scrollTrigger: { trigger: geneDB, start: "top bottom", end: "bottom top", scrub: 2 }, x: 2, scaleX: 1.5, scaleY: 1.5, scaleZ: 1.5, ease: "power2.inOut" });
            gsap.to(scrollGroup.rotation, { scrollTrigger: { trigger: geneDB, start: "top bottom", end: "bottom top", scrub: 2 }, z: 0, ease: "power2.inOut" });
        }
        if(synthOrg) {
            gsap.to(helixGroup.position, { scrollTrigger: { trigger: synthOrg, start: "top bottom", end: "bottom top", scrub: 2 }, y: -8, ease: "power2.inOut" });
            gsap.to(camera.position, { scrollTrigger: { trigger: synthOrg, start: "top bottom", end: "bottom top", scrub: 2 }, z: 14, ease: "power2.inOut" });
        }
    }
    else if (isMiningPage) {
        camera.position.set(0, 0, 11);
        const upperHalf = new THREE.Mesh(new THREE.SphereGeometry(2.5, 64, 64, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.9, metalness: 0.1, side: THREE.DoubleSide }));
        const lowerHalf = new THREE.Mesh(new THREE.SphereGeometry(2.5, 64, 64, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.9, metalness: 0.1, side: THREE.DoubleSide }));
        const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 5), new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.5, roughness: 0.2, metalness: 1.0, clearcoat: 1.0 }));
        primary3DGroup.add(upperHalf); primary3DGroup.add(lowerHalf); primary3DGroup.add(core);
        core.add(new THREE.PointLight(0xf59e0b, 3, 15));
        const droneGroup = new THREE.Group();
        const sparksGeo = new THREE.BufferGeometry(); const sparksCount = 400; const sparksPos = new Float32Array(sparksCount * 3); const sparksVel = [];
        for(let i=0; i<sparksCount; i++) { sparksPos[i*3] = 0; sparksPos[i*3+1] = 0; sparksPos[i*3+2] = 0; sparksVel.push(new THREE.Vector3()); }
        sparksGeo.setAttribute('position', new THREE.BufferAttribute(sparksPos, 3));
        const sparks = new THREE.Points(sparksGeo, new THREE.PointsMaterial({ color: 0xf59e0b, size: 0.04, transparent: true, opacity: 0.9 }));
        primary3DGroup.add(sparks);
        for (let i = 0; i < 6; i++) {
            const pivot = new THREE.Group(); 
            const droneMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.2), new THREE.MeshPhysicalMaterial({ color: 0x111111, metalness: 1.0, roughness: 0.1, clearcoat: 1 }));
            droneMesh.position.set(2.8, 0, 0); pivot.add(droneMesh);
            const laser = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.02, 2.8, 8), new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.8 }));
            laser.geometry.translate(0, -1.4, 0); laser.position.copy(droneMesh.position); laser.rotation.z = Math.PI / 2; pivot.add(laser);
            pivot.rotation.set(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2);
            pivot.userData = { speedX: (Math.random() - 0.5) * 0.01, speedY: (Math.random() - 0.5) * 0.01, speedZ: (Math.random() - 0.5) * 0.01 };
            droneGroup.add(pivot);
        }
        primary3DGroup.add(droneGroup); scrollGroup.position.set(-3, 0, 0); 
        function animateMine() {
            requestAnimationFrame(animateMine);
            const spin = 0.001 * window.globalSpinSpeed;
            upperHalf.rotation.y += spin; lowerHalf.rotation.y += spin; core.rotation.x -= spin * 2; core.rotation.y -= spin * 3;
            droneGroup.children.forEach(pivot => { pivot.rotation.x += pivot.userData.speedX * window.globalSpinSpeed; pivot.rotation.y += pivot.userData.speedY * window.globalSpinSpeed; pivot.rotation.z += pivot.userData.speedZ * window.globalSpinSpeed; pivot.children[1].material.opacity = 0.4 + Math.sin(Date.now() * 0.05) * 0.5; });
            const pos = sparks.geometry.attributes.position.array;
            for(let i=0; i<sparksCount; i++) {
                if (Math.random() < 0.03) {
                    const pivot = droneGroup.children[Math.floor(Math.random() * droneGroup.children.length)];
                    const impactDir = new THREE.Vector3(1,0,0).applyEuler(pivot.rotation).normalize();
                    const impactPt = impactDir.multiplyScalar(1.6); 
                    pos[i*3] = impactPt.x; pos[i*3+1] = impactPt.y; pos[i*3+2] = impactPt.z;
                    sparksVel[i].set((Math.random()-0.5)*0.15, (Math.random()-0.5)*0.15, (Math.random()-0.5)*0.15).add(impactDir.clone().multiplyScalar(0.08));
                } else { pos[i*3] += sparksVel[i].x; pos[i*3+1] += sparksVel[i].y; pos[i*3+2] += sparksVel[i].z; }
            }
            sparks.geometry.attributes.position.needsUpdate = true;
            actualMouseX += (targetMouseX - actualMouseX) * 0.05; actualMouseY += (targetMouseY - actualMouseY) * 0.05;
            primary3DGroup.rotation.y = actualMouseX * -0.3; primary3DGroup.rotation.x = actualMouseY * 0.3;
            if(composer) composer.render(); else renderer.render(scene, camera);
        }
        animateMine();
        const extData = document.getElementById("extraction-data");
        if(extData) {
            gsap.to(upperHalf.position, { scrollTrigger: { trigger: extData, start: "top bottom", end: "center center", scrub: 2, onUpdate: () => Sensory.heavyPulse() }, y: 2.5, ease: "power2.inOut" });
            gsap.to(lowerHalf.position, { scrollTrigger: { trigger: extData, start: "top bottom", end: "center center", scrub: 2 }, y: -2.5, ease: "power2.inOut" });
            gsap.to(scrollGroup.position, { scrollTrigger: { trigger: extData, start: "top bottom", end: "center center", scrub: 2 }, x: 3.5, y: -1, z: 2, ease: "power2.inOut" });
            gsap.to(camera.position, { scrollTrigger: { trigger: extData, start: "top bottom", end: "center center", scrub: 2 }, z: 14, ease: "power2.inOut" });
        }
    }
    else if (isDebrisPage) {
        camera.position.z = 10;
        const earth = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4, 6), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.7, metalness: 0.1 }));
        primary3DGroup.add(earth);
        const debrisCount = 3000; const debrisGeo = new THREE.BoxGeometry(0.015, 0.015, 0.025); const debrisInstanced = new THREE.InstancedMesh(debrisGeo, new THREE.MeshPhysicalMaterial({ color: 0x999999, metalness: 1.0, roughness: 0.1, clearcoat: 1 }), debrisCount);
        const dummy = new THREE.Object3D(); const spinData = new Float32Array(debrisCount * 3);
        for(let i=0; i<debrisCount; i++) {
            const a = Math.random() * Math.PI*2; const r = 2.8 + Math.pow(Math.random(), 2)*5; const v = (Math.random()-0.5)*1.0*(1+(r-2.8));
            dummy.position.set(Math.cos(a)*r, v, Math.sin(a)*r); dummy.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI); dummy.updateMatrix(); debrisInstanced.setMatrixAt(i, dummy.matrix);
            spinData[i*3] = (Math.random()-0.5)*0.05; spinData[i*3+1] = (Math.random()-0.5)*0.05; spinData[i*3+2] = (Math.random()-0.5)*0.05;
        }
        primary3DGroup.add(debrisInstanced);
        function animateDebris() {
            requestAnimationFrame(animateDebris);
            earth.rotation.y += 0.0003 * window.globalSpinSpeed;
            debrisInstanced.rotation.y += 0.0006 * window.globalSpinSpeed;
            for(let i=0; i<debrisCount; i++) { debrisInstanced.getMatrixAt(i, dummy.matrix); dummy.rotation.x += spinData[i*3] * window.globalSpinSpeed; dummy.rotation.y += spinData[i*3+1] * window.globalSpinSpeed; dummy.updateMatrix(); debrisInstanced.setMatrixAt(i, dummy.matrix); }
            debrisInstanced.instanceMatrix.needsUpdate = true;
            if(composer) composer.render(); else renderer.render(scene, camera);
        }
        animateDebris();
        gsap.to(scrollGroup.position, { scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 2 }, x: 3, y: 0.8 });
        gsap.to(scrollGroup.position, { scrollTrigger: { trigger: "#orbital-catalog", start: "top bottom", end: "bottom top", scrub: 2, onUpdate: () => Sensory.pulse() }, x: -3.5, y: -0.8, z: 2.5 });
        gsap.to(camera.position, { scrollTrigger: { trigger: "#strategic-impact", start: "top bottom", end: "bottom top", scrub: 2 }, z: 14, ease: "power2.inOut" });
    } 
    else if (isControlPage) {
        camera.position.z = 8;
        const group = new THREE.Group(); primary3DGroup.add(group);
        const torus = new THREE.Mesh(new THREE.TorusGeometry(2, 0.4, 32, 100), new THREE.MeshPhysicalMaterial({ color: SystemState.color, transmission: 0.9, opacity: 1, metalness: 0, roughness: 0.1, ior: 1.5, thickness: 0.5, clearcoat: 1 }));
        group.add(torus);
        const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 2), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.2 }));
        group.add(sphere);
        scrollGroup.position.set(-3, 0, 0);
        function animateControl() {
            requestAnimationFrame(animateControl);
            torus.rotation.x += 0.001 * window.globalSpinSpeed; torus.rotation.y += 0.002 * window.globalSpinSpeed; sphere.rotation.y -= 0.003 * window.globalSpinSpeed;
            actualMouseX += (targetMouseX - actualMouseX) * 0.05; actualMouseY += (targetMouseY - actualMouseY) * 0.05;
            primary3DGroup.rotation.y = actualMouseX * -0.5; primary3DGroup.rotation.x = actualMouseY * 0.5;
            if(composer) composer.render(); else renderer.render(scene, camera);
        }
        animateControl();
    }
    else if (isLoginPage) {
        camera.position.z = 10;
        function animateLogin() { requestAnimationFrame(animateLogin); if(composer) composer.render(); else renderer.render(scene, camera); }
        animateLogin();
    }
    else {
        camera.position.z = 10;
        const pts = new Float32Array(5000*3);
        for (let i=0; i<15000; i+=3) { const u=Math.random(), v=Math.random(), t=u*Math.PI*2, p=Math.acos(2*v-1), d=2.4+(Math.pow(Math.random(),5)*0.2); pts[i]=d*Math.sin(p)*Math.cos(t); pts[i+1]=d*Math.sin(p)*Math.sin(t); pts[i+2]=d*Math.cos(p); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
        const globe = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.008, transparent: true, opacity: 0.25 }));
        primary3DGroup.add(globe);
        const r1 = new THREE.Mesh(new THREE.RingGeometry(2.7, 2.708, 128), new THREE.MeshPhysicalMaterial({ color: SystemState.color, side: THREE.DoubleSide, transparent: true, opacity: 0.06, roughness: 0, metalness: 1 }));
        r1.rotation.x = Math.PI/2; primary3DGroup.add(r1);
        scrollGroup.position.set(3, -0.8, 1);
        function animateIndex() {
            requestAnimationFrame(animateIndex);
            globe.rotation.y += 0.0002 * window.globalSpinSpeed; r1.rotation.z -= 0.0003 * window.globalSpinSpeed;
            actualMouseX += (targetMouseX - actualMouseX) * 0.04; actualMouseY += (targetMouseY - actualMouseY) * 0.04;
            primary3DGroup.rotation.y = actualMouseX; primary3DGroup.rotation.x = actualMouseY;
            if(composer) composer.render(); else renderer.render(scene, camera);
        }
        animateIndex();
        gsap.to(scrollGroup.position, { scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 2 }, x: -4.5, y: 2, z: -2 });
        gsap.to(scrollGroup.position, { scrollTrigger: { trigger: "#vitals-terminal", start: "top bottom", end: "bottom top", scrub: 2, onUpdate: () => Sensory.pulse() }, x: 0, y: -4, z: 3 });
        gsap.to(camera.position, { scrollTrigger: { trigger: "#chronology-node", start: "top bottom", end: "bottom top", scrub: 2 }, z: 15, ease: "power2.inOut" });
    }

    const revealTargets = [ ".display-title", ".hero-lead", ".ios-widget", ".hud-telemetry-box", ".section-header-panel", ".premium-glass-card", ".data-table-wrapper", ".timeline-event-card", ".footer-giant-title", ".terminal-console-module", ".sidebar-item", ".ios-list-group" ];
    revealTargets.forEach(target => {
        gsap.utils.toArray(target).forEach(el => {
            gsap.from(el, { scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none none" }, y: 50, opacity: 0, duration: 1.2, ease: "power3.out", clearProps: "all" });
        });
    });

    gsap.utils.toArray(".dashboard-bar-row, .monitor-data-strip").forEach(row => {
        const fill = row.querySelector(".bar-fill");
        if(fill) ScrollTrigger.create({ trigger: row, start: "top 80%", onEnter: () => { gsap.to(fill, { width: fill.getAttribute("data-progress"), duration: 1.6, ease: "power2.out" }); Sensory.pulse(); } });
    });

    const progLine = document.getElementById("active-progress-line"), chron = document.querySelector(".chronology-timeline-stream");
    if (progLine && chron) ScrollTrigger.create({ trigger: chron, start: "top center", end: "bottom center", scrub: true, onUpdate: (s) => progLine.setAttribute("y2", s.progress * chron.clientHeight) });

    const frontWavePath = document.querySelector(".front-wave"), backWavePath = document.querySelector(".back-wave");
    let waveTracker = 0;
    function renderWave() {
        if(!frontWavePath) return;
        waveTracker += 0.06; let fp = "", bp = "";
        for (let x=0; x<=400; x+=4) {
            fp += `${x===0?'M':'L'} ${x} ${50 + (Math.sin(x*0.03 + waveTracker)*15)*Math.cos(x*0.015 + waveTracker*0.7)} `;
            bp += `${x===0?'M':'L'} ${x} ${50 + (Math.sin(x*0.025 + waveTracker*1.2)*10)} `;
        }
        if(frontWavePath) frontWavePath.setAttribute("d", fp); if(backWavePath) backWavePath.setAttribute("d", bp);
        requestAnimationFrame(renderWave);
    }
    renderWave();

    const uptimeElement = document.getElementById('uptime-counter');
    const startT = Date.now() - 30000;
    setInterval(() => {
        if(!uptimeElement) return;
        const d = Date.now() - startT;
        uptimeElement.innerText = `${Math.floor(d/86400000).toString().padStart(2,'0')}:${Math.floor((d%86400000)/3600000).toString().padStart(2,'0')}:${Math.floor((d%3600000)/60000).toString().padStart(2,'0')}:${Math.floor((d%60000)/1000).toString().padStart(2,'0')}`;
    }, 1000);

    const returnBtn = document.getElementById("orbital-return-trigger");
    if (returnBtn) returnBtn.addEventListener("click", () => { Sensory.pulse(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

    window.addEventListener('scroll', () => {
        const ring = document.getElementById("ring-progress-indicator");
        if (!ring) return;
        const h = document.documentElement.scrollHeight - window.innerHeight;
        ring.style.strokeDashoffset = 100.53 - ((window.scrollY/h)*100.53);
    });

    window.runBiosphereCalculation = () => {
        const s1 = document.getElementById("slider-moisture"), s2 = document.getElementById("slider-spores");
        if(!s1 || !s2) return;
        document.getElementById("b1-val").innerText = s1.value + "%"; document.getElementById("b2-val").innerText = s2.value + " KG/H";
        const v1 = parseInt(s1.value), v2 = parseInt(s2.value);
        let carbonScrub = Math.min((v1 * 0.6) + (v2 * 0.1) + 40, 99.9).toFixed(1);
        let oceanAlkalinity = Math.min((v2 * 0.4) + (v1 * 0.2) + 50, 100).toFixed(1);
        document.getElementById("co2-val-display").innerText = carbonScrub + "% Purified";
        document.getElementById("alk-val-display").innerText = oceanAlkalinity + "% Stabilized";
        const co2Bar = document.getElementById("co2-bar-fill"); if (co2Bar) { co2Bar.style.width = carbonScrub + "%"; co2Bar.setAttribute("data-progress", carbonScrub + "%"); }
        const alkBar = document.getElementById("alk-bar-fill"); if (alkBar) { alkBar.style.width = oceanAlkalinity + "%"; alkBar.setAttribute("data-progress", oceanAlkalinity + "%"); }
        Sensory.pulse();
    };

    // FINAL BOOT
    SystemState.apply();
});