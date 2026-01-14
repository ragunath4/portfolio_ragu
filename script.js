document.addEventListener('DOMContentLoaded', () => {

    // --- Elements ---
    const siteContent = document.getElementById('site-content');
    const letters = document.querySelectorAll('.letter');
    const revealElements = document.querySelectorAll('.reveal-text, .eyebrow, .headline, nav');
    const heroBg = document.querySelector('.hero-bg-text');
    const timeEl = document.getElementById('current-time');

    // --- GSAP Timeline ---
    const tl = gsap.timeline({
        onComplete: () => {
            document.body.style.overflow = 'auto'; // Unlock scroll after intro
        }
    });

    // 1. Initial State
    document.body.style.overflow = 'hidden';

    // 2. Sequence
    // Set initial states to avoid FOUC
    gsap.set(letters, { y: -window.innerHeight * 1.2, rotation: -10 });
    gsap.set(".eyebrow, .headline, nav", { autoAlpha: 0, y: 30 });

    tl.to(siteContent, {
        y: "0%",
        duration: 1.2,
        ease: "power4.inOut", // Fast start/end, smooth middle
        delay: 0.2
    })
        .to(letters, {
            y: "0%",
            rotation: 0,
            duration: 1.4,
            ease: "expo.out", // The "Premium" friction ease (Fast release, heavy settle)
            stagger: 0.15 // Distinct one-by-one fall
        }, "-=0.6") // Start before curtain finishes
        .to(".eyebrow, .headline", {
            y: 0,
            autoAlpha: 1,
            duration: 1,
            stagger: 0.1,
            ease: "power3.out"
        }, "-=0.8")
        .to("nav", {
            autoAlpha: 1,
            duration: 0.8
        }, "<");


    // --- Parallax Effect ---
    document.addEventListener('mousemove', (e) => {
        if (!heroBg) return;
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;

        gsap.to(heroBg, {
            x: -x,
            y: -y, // Centered at 50% top, so this adds to it
            duration: 0.5,
            ease: "power1.out"
        });
    });

    // --- Time Update ---
    const updateTime = () => {
        if (!timeEl) return;
        const now = new Date();
        timeEl.textContent = now.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };
    setInterval(updateTime, 1000);
    updateTime();

});
