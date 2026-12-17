(function() {
    let c1 = localStorage.getItem('themeColor1');
    let c2 = localStorage.getItem('themeColor2');
    if (!localStorage.getItem('themeColorCustom') && c1 === '#3b82f6' && c2 === '#8b5cf6') {
        localStorage.removeItem('themeColor1');
        localStorage.removeItem('themeColor2');
        c1 = null;
        c2 = null;
    }
    const mode = localStorage.getItem('themeMode');
    const animType = localStorage.getItem('animType') || 'effect-float';
    const speed = localStorage.getItem('animSpeed');
    const animState = localStorage.getItem('bgAnimation');
    const interactiveState = localStorage.getItem('interactiveBg');

    if (c1 && c2) {
        document.documentElement.style.setProperty('--color-1', c1);
        document.documentElement.style.setProperty('--color-2', c2);
    }
    if (mode === 'light') {
        document.body.classList.add('light-mode');
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) metaTheme.setAttribute('content', '#f8fafc');
    }
    document.body.classList.add(animType);

    if (speed) {
        const speedSecs = 40 - ((speed - 1) * (35 / 99));
        document.documentElement.style.setProperty('--anim-duration', speedSecs + 's');
    }
    if (animState === 'disabled') document.body.classList.add('disable-bg-animation');
    if (interactiveState === 'enabled') document.body.classList.add('interactive-bg');

    document.documentElement.style.setProperty('--cursor-x', `${window.innerWidth / 2}px`);
    document.documentElement.style.setProperty('--cursor-y', `${window.innerHeight / 2}px`);
})();
