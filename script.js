document.addEventListener('DOMContentLoaded', () => {
    // Register ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // 1. Lock scrolling initially (Ogaki Style)
    document.body.style.overflowY = "hidden";

    // --- Elements ---
    const siteContent = document.getElementById('site-content');
    const lettersNodeList = document.querySelectorAll('.letter');
    const heroContent = document.querySelector('.hero-content');
    const revealElements = document.querySelectorAll('.reveal-text, .eyebrow, .headline');
    const nav = document.querySelector('nav');

    // Natural "Reading Order" for RAGU as requested:
    // R -> A -> G -> U
    const letters = Array.from(lettersNodeList);

    // --- Initial States ---
    // Hide ONLY text elements initially. GSAP fromTo handles letters completely.
    gsap.set(revealElements, { y: 80, opacity: 0 });
    gsap.set(nav, { y: -20, opacity: 0 });

    // --- Mobile Detection ---
    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    // --- Master Timeline ---
    const masterTl = gsap.timeline({
        delay: 0.2, // Small startup delay
        defaults: { ease: "power4.out" } // Restore heavy feel default
    });

    // 1. Reveal content wrapper (Curtain Drop)
    masterTl.to(siteContent, {
        y: "0%",
        duration: 1.8,
        ease: "power4.inOut"
    }, "start")
        .set(siteContent, {
            height: "auto",
            overflow: "visible"
        }); // Unlock content visibility immediately after drop

    // 2. Navigation Drop-in
    masterTl.from(nav, {
        y: -20,
        opacity: 0,
        duration: 2,
        ease: "power2.out"
    }, "start+=0.5");

    // 3. Background Letters Physics (R-A-G-U Sequence)
    masterTl.add("lettersStart", "-=1.3"); // Overlap with curtain

    letters.forEach((letter, i) => {
        const letterTl = gsap.timeline();

        // Randomized Settle Targets (Desktop Only)
        let finalRot = gsap.utils.random(-2, 2);
        let finalY = 0; // ZERO (No random offset)
        let finalX = 0; // ZERO (No random offset)

        // A (Index 1): Rotate Left (-12)
        if (i === 1) {
            finalRot = -12;
            // finalX is 0
            // finalY is 0
        }

        // U (Index 3): "Rotate Opposite" (Right/Positive +15)
        if (i === 3) {
            finalRot = 15;
            // finalY is 0
            // finalX is 0
        }

        letterTl
            // PHASE 1: Fall (Mobile = Vertical/Calm, Desktop = Diagonal/Heavy)
            .fromTo(letter,
                {
                    y: isMobile ? -300 : -500,
                    x: isMobile ? 0 : 300,
                    rotation: isMobile ? 0 : gsap.utils.random(-15, 15),
                    opacity: 0,
                    transformOrigin: "center bottom"
                },
                {
                    y: 0,
                    x: 0,
                    opacity: 1,
                    duration: isMobile ? 0.9 : 1.1,
                    ease: "power4.in"
                }
            )

            // PHASE 2: Impact (Mobile = Soft, Desktop = Heavy)
            .to(letter, {
                scaleY: isMobile ? 0.95 : 0.85,
                scaleX: isMobile ? 1.02 : 1.1,
                y: isMobile ? 2 : 4,
                duration: isMobile ? 0.1 : 0.14,
                ease: "power1.out"
            })

            // PHASE 3: Micro-Bounce (Mobile = Reduced, Desktop = Wobble)
            .to(letter, {
                y: isMobile ? -6 : -12,
                scaleY: 1.02,
                scaleX: 0.98,
                rotation: isMobile ? 0 : gsap.utils.random(-3, 3),
                duration: isMobile ? 0.18 : 0.25,
                ease: "power2.out"
            })

            // PHASE 4: Late Friction Settle (Mobile = Perfect/Fast, Desktop = Imperfect/Topple)
            .to(letter, {
                y: isMobile ? 0 : finalY,
                x: isMobile ? 0 : finalX,
                scaleY: 1,
                scaleX: 1,
                duration: isMobile ? 0.8 : 1.4,
                ease: "expo.out"
            })
            .to(letter, {
                rotation: isMobile ? 0 : finalRot, // Mobile = Flat, Desktop = Toppled
                duration: isMobile ? 0.6 : 1.8,
                ease: "power3.out"
            }, "<+0.1");

        // Organic Stagger (Manual Piling)
        masterTl.add(letterTl, "lettersStart+=" + (i * 0.18));
    });

    // Hero Text: Reveals Slower and Heavier
    // Starts after letters have mostly settled
    masterTl.to(revealElements, {
        y: 0,
        opacity: 1,
        duration: 2.2,
        stagger: 0.25,
        ease: "power4.out"
    }, "-=1.0");

    // 2. Unlock scrolling AFTER hero animation (Ogaki Fix)
    masterTl.call(() => {
        document.body.style.overflowY = "auto";
        // Recalculate all ScrollTrigger positions now that the layout is final.
        // setupScrollAnimation() may have run while #site-content was still mid-
        // translateY, giving trigger positions ~viewH pixels too low.
        ScrollTrigger.refresh();
    });


    // --- Scroll Parallax Effects ---
    // Editorial Weight: Background moves slower than scroll context

    gsap.to(".hero-bg-text", {
        yPercent: 12,              // Increased depth
        ease: "none",
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",      // Start immediately
            end: "bottom top",
            scrub: 1.5             // Heavy friction
        }
    });

    // NO Mouse Parallax (Strict Rule)

    // --- About: photo default, lazy-load 3D on toggle ---
    setupAboutToggle();

    // --- 3D Laptop Showcase ---
    initLaptopScene();

});

function initLaptopScene() {
    const canvas = document.getElementById('laptop-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    // ── Scene ──────────────────────────────────────────────
    const scene = new THREE.Scene();

    const w = canvas.clientWidth  || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(35, w / h, 0.01, 100);
    camera.position.set(0, 0.8, 5);
    camera.lookAt(0, 0.3, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputEncoding = THREE.sRGBEncoding;

    // ── IBL — realistic metallic reflections ───────────────
    try {
        if (typeof THREE.RoomEnvironment !== 'undefined') {
            const pmrem = new THREE.PMREMGenerator(renderer);
            pmrem.compileEquirectangularShader();
            scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
            pmrem.dispose();
        }
    } catch (e) { /* fallback to manual lights below */ }

    // Supplement / fallback lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.8);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.setScalar(2048);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xd0e8ff, 0.3);
    fillLight.position.set(-5, 3, -2);
    scene.add(fillLight);

    const screenGlow = new THREE.PointLight(0x4a90e2, 0, 8);
    screenGlow.position.set(0, 1.5, 1.5);
    scene.add(screenGlow);

    // Shadow catcher (Y updated after model loads)
    const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 30),
        new THREE.ShadowMaterial({ opacity: 0.12 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // ── PROJECT TEXTURES: Real website screenshots ────────────
    // Tiny black placeholder keeps emissiveMap set while images load
    const _ph = document.createElement('canvas');
    _ph.width = 4; _ph.height = 4;
    const _phTex = new THREE.CanvasTexture(_ph);
    _phTex.flipY = false;

    let skoolTex = _phTex;
    let tommyTex = _phTex;

    const texLoader = new THREE.TextureLoader();
    texLoader.load('skoolstore-screenshot.png', (tex) => {
        tex.flipY = false;
        skoolTex = tex;
    }, undefined, () => console.warn('skoolstore-screenshot.png failed to load'));

    texLoader.load('tommytrinder-screenshot.png', (tex) => {
        tex.flipY = false;
        tommyTex = tex;
    }, undefined, () => console.warn('tommytrinder-screenshot.png failed to load'));

    // screenTex reference — render loop uses skoolTex / tommyTex directly
    const screenTex = _phTex;

    // ── Groups: animGroup (GSAP) > innerGroup (normalization) ─
    const animGroup  = new THREE.Group();
    const innerGroup = new THREE.Group();
    animGroup.add(innerGroup);
    scene.add(animGroup);

    let topModel      = null;
    let screenMat     = null;
    let bottomLoaded  = false;
    let topLoaded     = false;

    function onBothLoaded() {
        if (!bottomLoaded || !topLoaded) return;

        // Auto-fit: scale innerGroup so laptop is ~2.2 units wide
        const box  = new THREE.Box3().setFromObject(innerGroup);
        const size = new THREE.Vector3(); box.getSize(size);
        const fit  = 2.2 / Math.max(size.x, size.z);
        innerGroup.scale.setScalar(fit);

        // Re-center after scaling
        const box2   = new THREE.Box3().setFromObject(innerGroup);
        const center = new THREE.Vector3(); box2.getCenter(center);
        innerGroup.position.sub(center);
        innerGroup.position.y += 0.05; // slight upward nudge

        // Position shadow just below the laptop
        shadowPlane.position.y = box2.min.y - 0.02;

        document.getElementById('laptop-loader').style.display = 'none';
        setupScrollAnimation();
    }

    // ── GLTF loader ────────────────────────────────────────
    const loader = new THREE.GLTFLoader();
    if (typeof THREE.DRACOLoader !== 'undefined') {
        const draco = new THREE.DRACOLoader();
        draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/draco/');
        loader.setDRACOLoader(draco);
    }

    loader.load('Macbook_Bottom.glb', (gltf) => {
        gltf.scene.traverse(node => {
            if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; }
        });
        innerGroup.add(gltf.scene);
        bottomLoaded = true;
        onBothLoaded();
    }, undefined, (err) => console.error('Macbook_Bottom load error:', err));

    loader.load('Macbook_Top.glb', (gltf) => {
        topModel = gltf.scene;
        topModel.traverse(node => {
            if (!node.isMesh) return;
            node.castShadow = true; node.receiveShadow = true;
            // Cube004_1 = the display panel (emissiveMap = El Capitan)
            if (node.name === 'Cube004_1') {
                screenMat = new THREE.MeshStandardMaterial({
                    color: new THREE.Color(0, 0, 0),
                    roughness: 0.05,
                    metalness: 0,
                    emissive: new THREE.Color(1, 1, 1),
                    emissiveMap: screenTex,
                    emissiveIntensity: 0,
                });
                node.material = screenMat;
            }
        });
        innerGroup.add(topModel);
        topLoaded = true;
        onBothLoaded();
    }, undefined, (err) => console.error('Macbook_Top load error:', err));

    // ── Animation state ─────────────────────────────────────
    // phase: 0 = Skool Store, 1 = Tommy Trinder
    const st = { lidOpen: 0, rotY: 0, posX: 0, scaleVal: 1, phase: 0 };
    let _currentTex = skoolTex;

    // ── Render loop ─────────────────────────────────────────
    (function tick() {
        requestAnimationFrame(tick);
        if (topModel) topModel.rotation.x = st.lidOpen * (Math.PI / 2 + 0.1);
        if (screenMat) {
            // Switch texture at mid-point of phase transition
            const targetTex = st.phase < 0.5 ? skoolTex : tommyTex;
            if (targetTex !== _currentTex) {
                _currentTex = targetTex;
                screenMat.emissiveMap = targetTex;
                screenMat.needsUpdate = true;
            }
            screenMat.emissiveIntensity = st.lidOpen * 1.2;
        }
        screenGlow.intensity   = st.lidOpen * 2.5;
        animGroup.rotation.y   = st.rotY;
        animGroup.position.x   = st.posX;
        animGroup.scale.setScalar(st.scaleVal);
        renderer.render(scene, camera);
    })();

    // ── GSAP scroll (wired after model loads) ───────────────
    function setupScrollAnimation() {
        const showcase = document.getElementById('laptop-showcase');
        if (!showcase) return;

        gsap.timeline({
            scrollTrigger: { trigger: showcase, start: 'top top', end: 'bottom bottom', scrub: 1.8 }
        })
        .to(st, { lidOpen: 1,                                                    duration: 1, ease: 'power2.inOut' })
        .to(st, { rotY: Math.PI - 0.4, posX:  1.3, scaleVal: 0.7, phase: 0,     duration: 1, ease: 'power2.inOut' })
        .to(st, { rotY: Math.PI + 0.4, posX: -1.3,                phase: 1,     duration: 1, ease: 'power2.inOut' });

        const p1 = document.getElementById('lp-1');
        const p2 = document.getElementById('lp-2');
        const p3 = document.getElementById('lp-3');

        gsap.fromTo(p1, { opacity: 0, y: 30 }, { opacity: 1, y: 0,
            scrollTrigger: { trigger: showcase, start: 'top 90%', end: 'top top', scrub: true } });
        gsap.to(p1, { opacity: 0, y: -30,
            scrollTrigger: { trigger: showcase, start: '10% top', end: '25% top', scrub: true } });

        gsap.fromTo(p2, { opacity: 0, y: 35 }, { opacity: 1, y: 0,
            scrollTrigger: { trigger: showcase, start: '28% top', end: '42% top', scrub: true } });
        gsap.to(p2, { opacity: 0, y: -35,
            scrollTrigger: { trigger: showcase, start: '58% top', end: '70% top', scrub: true } });

        gsap.fromTo(p3, { opacity: 0, y: 35 }, { opacity: 1, y: 0,
            scrollTrigger: { trigger: showcase, start: '65% top', end: '80% top', scrub: true } });
    }

    // ── Resize ───────────────────────────────────────────────
    window.addEventListener('resize', () => {
        const nw = canvas.clientWidth, nh = canvas.clientHeight;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
    });
}

// ── About toggle: photo ↔ 3D model ──────────────────────────
function setupAboutToggle() {
    const toggle  = document.getElementById('model-toggle');
    const photo   = document.getElementById('about-photo');
    const canvas  = document.getElementById('face-canvas');
    const loader  = document.getElementById('face-loader');
    if (!toggle) return;

    let showing3D       = false;
    let modelInitialized = false;

    toggle.addEventListener('click', () => {
        showing3D = !showing3D;

        if (showing3D) {
            // Hide photo, show 3D canvas
            photo.classList.remove('active');
            canvas.classList.add('active');
            toggle.innerHTML = '<span class="toggle-icon">◉</span> VIEW PHOTO';

            // Lazy-init the 3D scene on first click only
            if (!modelInitialized) {
                modelInitialized = true;
                loader.classList.add('visible');
                initFaceScene(() => loader.classList.remove('visible'));
            }
        } else {
            // Show photo, hide canvas
            canvas.classList.remove('active');
            photo.classList.add('active');
            toggle.innerHTML = '<span class="toggle-icon">◈</span> VIEW IN 3D';
        }
    });
}

// ── 3D Face Model — About Section ───────────────────────────
function initFaceScene(onLoaded) {
    const canvas = document.getElementById('face-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    // ── Renderer ──────────────────────────────────────────────
    const w = canvas.clientWidth  || 400;
    const h = canvas.clientHeight || 500;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.85;
    renderer.outputEncoding = THREE.sRGBEncoding;

    // ── Scene + Camera ────────────────────────────────────────
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0ede8);

    const camera = new THREE.PerspectiveCamera(32, w / h, 0.01, 100);
    camera.position.set(0, 0, 5);
    camera.lookAt(0, 0, 0);

    // ── IBL lighting ──────────────────────────────────────────
    try {
        if (typeof THREE.RoomEnvironment !== 'undefined') {
            const pmrem = new THREE.PMREMGenerator(renderer);
            scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
            pmrem.dispose();
        }
    } catch (e) {}

    // Strong golden key light — upper-right front, creates rich skin tones
    const keyLight = new THREE.DirectionalLight(0xffcc88, 2.2);
    keyLight.position.set(3, 6, 5);
    scene.add(keyLight);
    // Cool blue fill from the left — adds depth contrast
    const fillLight = new THREE.DirectionalLight(0x88aaff, 0.4);
    fillLight.position.set(-5, 0, 3);
    scene.add(fillLight);
    // Warm rim from slightly behind — separates figure from bg
    const rimLight = new THREE.DirectionalLight(0xffaa44, 0.6);
    rimLight.position.set(-1, 4, -4);
    scene.add(rimLight);
    // Minimal ambient — just enough to lift shadows, not flatten them
    scene.add(new THREE.AmbientLight(0xffffff, 0.1));

    // ── Load face model ───────────────────────────────────────
    let faceModel = null;

    const loader = new THREE.GLTFLoader();
    if (typeof THREE.DRACOLoader !== 'undefined') {
        const draco = new THREE.DRACOLoader();
        draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/draco/');
        loader.setDRACOLoader(draco);
    }

    loader.load('face-model.glb', (gltf) => {
        faceModel = gltf.scene;

        faceModel.traverse(node => {
            if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; }
        });

        // Auto-center
        const box = new THREE.Box3().setFromObject(faceModel);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);

        faceModel.position.sub(center);

        // Scale to fill square canvas — head + shoulders/chest visible
        const maxDim = Math.max(size.x, size.y, size.z);
        faceModel.scale.setScalar(2.2 / maxDim);

        // Centre so face is in the middle of the square frame
        faceModel.position.y += 0.1;

        // Start perfectly straight / front-facing
        faceModel.rotation.set(0, 0, 0);

        scene.add(faceModel);

        const loaderEl = document.getElementById('face-loader');
        if (loaderEl) loaderEl.classList.remove('visible');
        if (typeof onLoaded === 'function') onLoaded();

    }, undefined, (err) => { console.error('face-model load error:', err); });

    // ── Scroll-linked subtle tilt (no auto-spin) ──────────────
    function onScroll() {
        if (!faceModel) return;
        const aboutSection = document.getElementById('about');
        if (!aboutSection) return;
        const rect = aboutSection.getBoundingClientRect();
        const viewH = window.innerHeight;
        // progress: 0 when section enters bottom, 1 when it leaves top
        const progress = Math.max(0, Math.min(1, -rect.top / (rect.height - viewH * 0.5)));
        // Very gentle Y tilt: −10° to +10° across the section
        faceModel.rotation.y = (progress - 0.5) * (Math.PI / 9);
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    // ── Render loop (no auto-rotation) ───────────────────────
    (function tickFace() {
        requestAnimationFrame(tickFace);
        renderer.render(scene, camera);
    })();

    // ── Resize ────────────────────────────────────────────────
    window.addEventListener('resize', () => {
        const nw = canvas.clientWidth;
        const nh = canvas.clientHeight;
        if (!nw || !nh) return;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
    });
}
