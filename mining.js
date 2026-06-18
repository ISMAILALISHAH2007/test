document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);

    // --- THEME TOGGLE LOGIC ---
    const themeToggle = document.getElementById("theme-toggle");
    const rootElement = document.documentElement;

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const nextTheme = rootElement.getAttribute("data-theme") === "light" ? "dark" : "light";
            rootElement.setAttribute("data-theme", nextTheme);
            scene.fog.color.setHex(nextTheme === "light" ? 0xf6f8fa : 0x060709);
        });
    }

    // --- 1. CORE THREE.JS SETUP ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060709, 0.04); 

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 9);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    const webglContainer = document.getElementById('webgl-container');
    if(webglContainer) webglContainer.appendChild(renderer.domElement);

    // --- 2. LIGHTING ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.3));
    
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
    sunLight.position.set(5, 3, 5);
    scene.add(sunLight);

    const thermalLight = new THREE.DirectionalLight(0xf59e0b, 1.2);
    thermalLight.position.set(-5, -2, -5);
    scene.add(thermalLight);

    // --- 3. THE ASTEROID ---
    const miningGroup = new THREE.Group();
    const rockGeo = new THREE.DodecahedronGeometry(2.2, 1);
    
    const positions = rockGeo.attributes.position;
    for (let i = 0; i < positions.count; i++) {
        positions.setXYZ(
            i,
            positions.getX(i) + (Math.random() - 0.5) * 0.4,
            positions.getY(i) + (Math.random() - 0.5) * 0.4,
            positions.getZ(i) + (Math.random() - 0.5) * 0.4
        );
    }
    rockGeo.computeVertexNormals();

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.9, metalness: 0.2, flatShading: true });
    const asteroid = new THREE.Mesh(rockGeo, rockMat);
    miningGroup.add(asteroid);

    // --- 4. EXTRACTION DRONES & LASERS ---
    const droneGroup = new THREE.Group();
    for (let i = 0; i < 3; i++) {
        const pivot = new THREE.Group(); 
        
        const droneMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.3), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.8 }));
        droneMesh.position.set(3.5, 0, 0); 
        pivot.add(droneMesh);

        const laserGeo = new THREE.CylinderGeometry(0.01, 0.02, 3.5, 8);
        laserGeo.translate(0, -1.75, 0); 
        const laserMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending });
        const laser = new THREE.Mesh(laserGeo, laserMat);
        
        laser.position.copy(droneMesh.position);
        laser.rotation.z = Math.PI / 2; 
        pivot.add(laser);

        pivot.rotation.set(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, 0);
        pivot.userData = { speedX: (Math.random() - 0.5) * 0.01, speedY: (Math.random() - 0.5) * 0.01 };
        droneGroup.add(pivot);
    }
    miningGroup.add(droneGroup);
    miningGroup.position.set(-2, 0, 0); 
    scene.add(miningGroup);

    // --- 5. ANIMATION ENGINE ---
    function animate() {
        requestAnimationFrame(animate);
        asteroid.rotation.x += 0.001;
        asteroid.rotation.y += 0.002;

        droneGroup.children.forEach(pivot => {
            pivot.rotation.x += pivot.userData.speedX;
            pivot.rotation.y += pivot.userData.speedY;
            pivot.children[1].material.opacity = 0.5 + Math.sin(Date.now() * 0.01) * 0.3;
        });
        renderer.render(scene, camera);
    }
    animate();

    // --- 6. GSAP SCROLL ANIMATIONS ---
    const scrollTimeline = gsap.timeline({
        scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.5 }
    });

    const extData = document.getElementById("extraction-data");
    if(extData) {
        scrollTimeline.to(miningGroup.position, {
            scrollTrigger: { trigger: "#extraction-data", start: "top bottom", end: "center center", scrub: 1.5 },
            x: 3.5, y: -1, z: 2, ease: "power2.out"
        });
    }

    gsap.from(".data-item", {
        scrollTrigger: { trigger: ".data-grid", start: "top 80%", toggleActions: "play none none none" },
        opacity: 0, x: -30, stagger: 0.2, duration: 1, ease: "power3.out"
    });

    // --- 7. FOOTER TERMINAL LOGIC ---
    const uptimeElement = document.getElementById('uptime-counter');
    const systemStartTime = Date.now() - 30000;
    setInterval(() => {
        const delta = Date.now() - systemStartTime;
        const days = Math.floor(delta / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
        const hours = Math.floor((delta % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)).toString().padStart(2, '0');
        const mins = Math.floor((delta % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
        const secs = Math.floor((delta % (1000 * 60)) / 1000).toString().padStart(2, '0');
        if (uptimeElement) uptimeElement.innerText = `${days}:${hours}:${mins}:${secs}`;
    }, 1000);

    const returnTrigger = document.getElementById("orbital-return-trigger");
    if (returnTrigger) {
        returnTrigger.addEventListener("click", () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // --- 8. RESIZE HANDLER ---
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // --- 9. ERROR-FREE LIQUID GLASS MODAL CONTROLS ---
    const userPortalModal = document.getElementById('user-portal-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const openPortalBtns = [document.getElementById('open-portal'), document.getElementById('mobile-portal-btn')];

    if (userPortalModal) {
        openPortalBtns.forEach(btn => {
            if(btn) btn.addEventListener('click', () => userPortalModal.classList.remove('hidden'));
        });

        if(closeModalBtn) {
            closeModalBtn.addEventListener('click', () => userPortalModal.classList.add('hidden'));
        }

        userPortalModal.addEventListener('click', (e) => {
            if (e.target === userPortalModal) {
                userPortalModal.classList.add('hidden');
            }
        });
    }

    // Control Center (Alerts) Toggle Logic
    const toggleAlertsBtn = document.getElementById('toggle-alerts');
    const controlCenterPanel = document.getElementById('control-center');

    if(toggleAlertsBtn && controlCenterPanel) {
        toggleAlertsBtn.addEventListener('click', () => {
            controlCenterPanel.classList.toggle('hidden-panel');
        });
    }
});