(function() {
    const mode = localStorage.getItem('themeMode');
    if (mode === 'light') {
        document.body.classList.add('light-mode');
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) metaTheme.setAttribute('content', '#f8fafc');
    }
    document.body.classList.add('effect-float');

    document.documentElement.style.setProperty('--cursor-x', `${window.innerWidth / 2}px`);
    document.documentElement.style.setProperty('--cursor-y', `${window.innerHeight / 2}px`);
})();
