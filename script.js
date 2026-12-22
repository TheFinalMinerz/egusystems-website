// Remove FOUC preload lock after first painted frame, ensuring restored scroll position is revealed first
window.addEventListener('DOMContentLoaded', () => {
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            if (typeof revealInOrAboveViewport === 'function') revealInOrAboveViewport();
            if (typeof updateOnScroll === 'function') updateOnScroll();
            document.documentElement.classList.remove('preload');
            document.body.classList.remove('preload');
        });
    });
});

// --- Active Page Detection for Multi-Page Navigation ---
const currentPath = window.location.pathname;
const normalizedPath = currentPath.split('/').pop() || 'index.html';

// Keep hash-only links working cleanly across subpages except skip-links and same-page anchors
document.querySelectorAll('a[href^="#"]').forEach(link => {
    if (link.classList.contains('skip-link')) return;
    const hash = link.getAttribute('href');
    if (hash.length > 1 && document.querySelector(hash)) return;
    if (normalizedPath !== 'index.html' && hash === '#home') {
        link.href = '#main-content';
    }
});

// Detect touch devices on the first tap to permanently disable conflicting desktop CSS hover effects
document.addEventListener('touchstart', function() {
    document.body.classList.add('is-touch-device');
}, { once: true });

// Unified rAF-throttled Scroll Progress, Nav Glass, Parallax Depth & Scrollspy
const navEl = document.querySelector('nav');
const heroShowcaseWrap = document.getElementById('heroShowcaseWrap');
const scrollProgressEl = document.getElementById('scrollProgress');
const backToTopBtn = document.getElementById('backToTop');
const sections = Array.from(document.querySelectorAll("section[id]"));
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let scrollTicking = false;
let lastActiveSection = "";
let lastBackToTopVisible = false;
let lastNavScrolled = false;

const updateOnScroll = () => {
    scrollTicking = false;
    const winScroll = window.scrollY;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (scrollProgressEl && height > 0) {
        scrollProgressEl.style.width = ((winScroll / height) * 100).toFixed(2) + '%';
    }

    if (navEl) {
        const isScrolled = winScroll > 20;
        if (isScrolled !== lastNavScrolled) {
            lastNavScrolled = isScrolled;
            navEl.classList.toggle('nav-scrolled', isScrolled);
        }
    }

    if (!prefersReducedMotion) {
        const clampedDrift = Math.min(winScroll * 0.06, 90);
        document.documentElement.style.setProperty('--glow-drift-top', `${clampedDrift.toFixed(1)}px`);
        document.documentElement.style.setProperty('--glow-drift-bottom', `${(-clampedDrift * 0.7).toFixed(1)}px`);

        if (heroShowcaseWrap && winScroll < 950) {
            const progress = Math.min(winScroll / 700, 1);
            const scale = 1 + progress * 0.028;
            const translateY = progress * -14;
            heroShowcaseWrap.style.setProperty('--hero-scroll-scale', scale.toFixed(4));
            heroShowcaseWrap.style.setProperty('--hero-scroll-y', `${translateY.toFixed(1)}px`);
        }
    }

    if (backToTopBtn) {
        const shouldShow = winScroll > 500;
        if (shouldShow !== lastBackToTopVisible) {
            lastBackToTopVisible = shouldShow;
            backToTopBtn.classList.toggle('visible', shouldShow);
        }
    }

    let current = "";
    for (let i = 0; i < sections.length; i++) {
        if (winScroll >= sections[i].offsetTop - 250) {
            current = sections[i].id;
        }
    }

    if (current !== lastActiveSection) {
        lastActiveSection = current;
        navLinks.forEach((link) => {
            if (link.getAttribute('aria-current') === 'page') {
                link.classList.add('active-link');
                return;
            }
            const href = link.getAttribute("href") || "";
            if (href.startsWith('#') && current) {
                link.classList.toggle("active-link", href === `#${current}`);
            }
        });
    }
};

const onScroll = () => {
    if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateOnScroll);
    }
};

window.addEventListener('scroll', onScroll, { passive: true });
const handleScrollspy = updateOnScroll;
    
// Smooth Mobile Menu Toggle Logic
const mobileToggle = document.getElementById('mobileToggle');
const mobileDropdown = document.getElementById('mobileDropdown');
const mobileNavScrim = document.getElementById('mobileNavScrim');

const closeMobileMenu = (restoreFocus = false) => {
    if (!mobileToggle || !mobileDropdown) return;
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileDropdown.classList.remove('active');
    mobileToggle.classList.remove('is-open');
    if (mobileNavScrim) mobileNavScrim.classList.remove('active');
    if (restoreFocus) mobileToggle.focus();
};

if (mobileToggle && mobileDropdown) {
    mobileToggle.innerHTML = `
        <span class="icon-bars">☰</span>
        <span class="icon-close">✕</span>
    `;

    mobileToggle.addEventListener('click', () => {
        const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
        if (isExpanded) {
            closeMobileMenu(true);
        } else {
            mobileToggle.setAttribute('aria-expanded', 'true');
            mobileDropdown.classList.add('active');
            mobileToggle.classList.add('is-open');
            if (mobileNavScrim) mobileNavScrim.classList.add('active');
            const firstMenuItem = mobileDropdown.querySelector('a');
            if (firstMenuItem) firstMenuItem.focus();
        }
    });

    if (mobileNavScrim) {
        mobileNavScrim.addEventListener('click', () => closeMobileMenu(false));
    }

    document.querySelectorAll('.mobile-nav-links a').forEach(link => {
        link.addEventListener('click', () => closeMobileMenu(false));
    });

    document.addEventListener('keydown', (e) => {
        if (!mobileDropdown.classList.contains('active')) return;
        
        const dropdownElements = Array.from(mobileDropdown.querySelectorAll('a, button'));
        const focusableElements = [mobileToggle, ...dropdownElements];
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.key === 'Escape') {
            closeMobileMenu(true);
        }

        if (e.key === 'Tab') {
            if (e.shiftKey) { 
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else { 
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024 && mobileDropdown.classList.contains('active')) {
            closeMobileMenu(false);
        }
    }, { passive: true });
}

// High-Performance Smooth Scroll Reveal
const revealInOrAboveViewport = () => {
    document.querySelectorAll('.reveal:not(.active)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
            el.classList.add('active');
        }
    });
};

const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.05
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            revealInOrAboveViewport();
        }
    });
}, observerOptions);

revealInOrAboveViewport();

document.querySelectorAll('.reveal:not(.active)').forEach((el) => {
    observer.observe(el);
});

// Seamless AJAX Form Submission for Newsletter & Contact Inquiry Forms
const setupFormspreeForm = (formEl, options) => {
    if (!formEl) return;
    const fields = formEl.querySelectorAll('input:not([type="hidden"]), select, textarea');
    const statusEl = options.statusSelector ? formEl.querySelector(options.statusSelector) : null;

    fields.forEach(field => {
        field.addEventListener('blur', () => field.classList.add('touched'));
    });

    formEl.addEventListener('submit', async (e) => {
        fields.forEach(field => field.classList.add('touched'));
        if (!formEl.checkValidity()) {
            e.preventDefault();
            formEl.reportValidity();
            return;
        }

        e.preventDefault();
        const btn = formEl.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;

        btn.innerHTML = 'Sending...';
        btn.disabled = true;
        btn.style.opacity = '0.7';
        if (statusEl) {
            statusEl.textContent = '';
            statusEl.className = 'form-status';
        }

        try {
            const response = await fetch(formEl.action, {
                method: formEl.method,
                body: new FormData(formEl),
                headers: { 'Accept': 'application/json' }
            });

            if (response.ok) {
                btn.innerHTML = options.successBtnText;
                btn.style.background = '#10b981';
                if (statusEl && options.successStatusText) {
                    statusEl.textContent = options.successStatusText;
                    statusEl.classList.add('is-success');
                }
                formEl.reset();
                fields.forEach(field => field.classList.remove('touched'));
            } else {
                const errorData = await response.json().catch(() => ({}));
                const errMsg = errorData.message || 'Error submitting form';
                btn.innerHTML = errMsg;
                btn.style.background = '#ef4444';
                if (statusEl) {
                    statusEl.textContent = errMsg;
                    statusEl.classList.add('is-error');
                }
            }
        } catch (error) {
            btn.innerHTML = 'Network error - please try again';
            btn.style.background = '#ef4444';
            if (statusEl) {
                statusEl.textContent = 'Network error. Please try again or email contact@egusystems.com.';
                statusEl.classList.add('is-error');
            }
        }

        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;
            btn.style.background = '';
            btn.style.opacity = '1';
        }, 3500);
    });
};

setupFormspreeForm(document.querySelector('.contact-form'), {
    successBtnText: 'Inquiry Sent! ✓',
    statusSelector: '.form-status',
    successStatusText: 'Thanks for reaching out! Our team will reply within 1–2 business days.'
});

// --- High-Performance Universal Spotlight Effect Tracker ---
let currentSpotlightCard = null;
let spotlightTicking = false;
let pendingSpotlight = null;

const updateSpotlightPosition = (card, clientX, clientY) => {
    pendingSpotlight = { card, clientX, clientY };
    if (!spotlightTicking) {
        spotlightTicking = true;
        window.requestAnimationFrame(() => {
            if (pendingSpotlight) {
                const { card: target, clientX: cx, clientY: cy } = pendingSpotlight;
                const rect = target.getBoundingClientRect();
                target.style.setProperty('--mouse-x', `${cx - rect.left}px`);
                target.style.setProperty('--mouse-y', `${cy - rect.top}px`);
                pendingSpotlight = null;
            }
            spotlightTicking = false;
        });
    }
};

document.querySelectorAll('.hover-spotlight').forEach(element => {
    element.addEventListener('mousemove', e => {
        updateSpotlightPosition(element, e.clientX, e.clientY);
    });
});

document.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    const elementUnderFinger = document.elementFromPoint(touch.clientX, touch.clientY);
    
    if (!elementUnderFinger) return;

    const card = elementUnderFinger.closest('.hover-spotlight');

    if (currentSpotlightCard && currentSpotlightCard !== card) {
        const oldOverlay = currentSpotlightCard.querySelector('.spotlight-overlay');
        if (oldOverlay) oldOverlay.style.opacity = '0';
    }

    if (card) {
        const overlay = card.querySelector('.spotlight-overlay');
        if (overlay) overlay.style.opacity = '1';
        updateSpotlightPosition(card, touch.clientX, touch.clientY);
        currentSpotlightCard = card;
    } else {
        if(currentSpotlightCard) {
            const oldOverlay = currentSpotlightCard.querySelector('.spotlight-overlay');
            if (oldOverlay) oldOverlay.style.opacity = '0';
            currentSpotlightCard = null;
        }
    }
}, { passive: true });

document.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    const elementUnderFinger = document.elementFromPoint(touch.clientX, touch.clientY);
    if (!elementUnderFinger) return;
    
    const card = elementUnderFinger.closest('.hover-spotlight');
    if (card) {
        const overlay = card.querySelector('.spotlight-overlay');
        if (overlay) overlay.style.opacity = '1';
        updateSpotlightPosition(card, touch.clientX, touch.clientY);
        currentSpotlightCard = card;
    }
}, { passive: true });

const clearSpotlight = () => {
    if (currentSpotlightCard) {
        const overlay = currentSpotlightCard.querySelector('.spotlight-overlay');
        if (overlay) overlay.style.opacity = '0';
        currentSpotlightCard = null;
    }
};

document.addEventListener('touchend', clearSpotlight);
document.addEventListener('touchcancel', clearSpotlight);


// --- Lightweight Seamless CSS Marquee Setup ---
document.querySelectorAll('.trust-banner .marquee-wrapper').forEach(wrapper => {
    const originalList = wrapper.querySelector('.tech-list');
    if (!originalList) return;

    const track = document.createElement('div');
    track.className = 'marquee-track';

    const clone = originalList.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('a, button').forEach(el => el.setAttribute('tabindex', '-1'));

    track.appendChild(originalList);
    track.appendChild(clone);
    wrapper.appendChild(track);
});

// --- Light/Dark Mode Toggle & Accessibility Tracker ---
const themeBtn = document.getElementById('themeToggleBtn');
const defaultColor1 = '#0ea5e9';
const defaultColor2 = '#2563eb';

const syncMetaThemeColor = (isLight) => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isLight ? '#f8fafc' : '#0a0a0f');
};

const syncThemeButtonState = (isLight) => {
    if (!themeBtn) return;
    const label = isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode';
    themeBtn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
    themeBtn.setAttribute('aria-label', label);
    themeBtn.setAttribute('title', label);
};

const updateColors = (c1, c2) => {
    document.documentElement.style.setProperty('--color-1', c1);
    document.documentElement.style.setProperty('--color-2', c2);
};

if (themeBtn) {
    syncThemeButtonState(document.body.classList.contains('light-mode'));

    themeBtn.addEventListener('click', () => {
        const isLight = document.body.classList.toggle('light-mode');
        localStorage.setItem('themeMode', isLight ? 'light' : 'dark');
        syncMetaThemeColor(isLight);
        syncThemeButtonState(isLight);
    });
}

// --- Subtle DevTools Note & WLED Logo Easter Egg ---
console.info('EguSystems LLC: Built local-first, zero cloud lock-in. https://egusystems.com');

(() => {
    const showLabToast = (message) => {
        let toast = document.getElementById('labStatusToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'labStatusToast';
            toast.className = 'lab-status-toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toast._hideTimer);
        toast._hideTimer = setTimeout(() => toast.classList.remove('show'), 3200);
    };

    const logoIcon = document.querySelector('nav .logo-icon');
    if (logoIcon) {
        const wledPalettes = [
            ['#06b6d4', '#8b5cf6'],
            ['#10b981', '#3b82f6'],
            ['#f59e0b', '#ec4899'],
            ['#3b82f6', '#06b6d4']
        ];
        let clickCount = 0;
        let clickTimer = null;
        let wledInterval = null;
        let paletteIdx = 0;

        window.stopWledEasterEgg = () => {
            if (wledInterval) {
                clearInterval(wledInterval);
                wledInterval = null;
            }
        };

        logoIcon.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            clickCount += 1;
            clearTimeout(clickTimer);
            clickTimer = setTimeout(() => { clickCount = 0; }, 2000);

            if (clickCount >= 5) {
                clickCount = 0;
                if (wledInterval) {
                    window.stopWledEasterEgg();
                    updateColors(defaultColor1, defaultColor2);
                    showLabToast('WLED Aurora Mode: Off');
                    return;
                }

                const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                const applyPalette = () => {
                    const [c1, c2] = wledPalettes[paletteIdx % wledPalettes.length];
                    updateColors(c1, c2);
                    paletteIdx += 1;
                };
                applyPalette();
                if (!reducedMotion) {
                    wledInterval = setInterval(applyPalette, 2200);
                }
                showLabToast('WLED Aurora Mode: On ✨');
            }
        });
    }
})();

window.addEventListener('DOMContentLoaded', () => {
    handleScrollspy();
    syncThemeButtonState(document.body.classList.contains('light-mode'));

    // Interactive Hero Architectural Lighting Scene Switch
    const heroStage = document.getElementById('heroSceneStage');
    const heroWrap = document.getElementById('heroShowcaseWrap');
    const sceneThumb = document.getElementById('sceneThumb');
    const sceneButtons = Array.from(document.querySelectorAll('[data-scene-target]'));
    const heroExpandBtn = document.getElementById('heroSceneExpand');
    const heroCaptionText = document.getElementById('heroSceneCaption');
    const sceneMeta = {
        off: {
            caption: 'Concealed soffit channels stay discreet under the roofline when turned off.',
            src: '/assets/showcase/exterior-south-florida-off.jpg?v=2',
            tag: 'South Florida Residence • Lights Off',
            title: 'Architectural Roofline Off State',
            desc: 'Low-profile color-matched channels stay discreet when lights are off during the day or late night.'
        },
        warm: {
            caption: 'Everyday warm-white soffit wash with local control and zero monthly fees.',
            src: '/assets/showcase/exterior-south-florida.jpg?v=2',
            tag: 'Featured Build • Warm White',
            title: 'Everyday Architectural Warm White',
            desc: 'Clean HOA-friendly warm-white soffit wash on a South Florida residence, controlled locally with zero cloud fees.'
        },
        rgb: {
            caption: 'Multi-zone emerald & magenta scenes controlled locally from Home Assistant.',
            src: '/assets/showcase/exterior-color-scene.jpg?v=5',
            tag: 'Featured Build • Multi-Zone RGBW',
            title: 'Instant Color & Holiday Scenes',
            desc: 'Switch roof peaks and eaves between everyday warm white, holiday palettes, or automated schedules from one tap.'
        }
    };

    const positionSceneThumb = (activeBtn, instant = false) => {
        if (!sceneThumb || !activeBtn) return;
        if (instant) sceneThumb.classList.add('is-instant');
        sceneThumb.style.width = `${activeBtn.offsetWidth}px`;
        sceneThumb.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
        if (instant) {
            sceneThumb.getBoundingClientRect();
            requestAnimationFrame(() => sceneThumb.classList.remove('is-instant'));
        }
    };

    const setHeroScene = (scene, instant = false) => {
        if (!heroStage || !sceneMeta[scene]) return;
        heroStage.dataset.scene = scene;
        if (heroWrap) heroWrap.dataset.sceneHalo = scene;
        let activeBtn = null;
        sceneButtons.forEach((btn) => {
            const active = btn.dataset.sceneTarget === scene;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            if (active) activeBtn = btn;
        });
        positionSceneThumb(activeBtn, instant);
        if (heroCaptionText) heroCaptionText.textContent = sceneMeta[scene].caption;
        if (heroExpandBtn) {
            heroExpandBtn.dataset.lightboxSrc = sceneMeta[scene].src;
            heroExpandBtn.dataset.lightboxTag = sceneMeta[scene].tag;
            heroExpandBtn.dataset.lightboxTitle = sceneMeta[scene].title;
            heroExpandBtn.dataset.lightboxDesc = sceneMeta[scene].desc;
        }
    };

    if (heroStage && sceneButtons.length > 0) {
        sceneButtons.forEach((btn) => {
            btn.addEventListener('click', () => setHeroScene(btn.dataset.sceneTarget));
        });

        window.addEventListener('resize', () => {
            const currentActive = sceneButtons.find((b) => b.classList.contains('is-active'));
            positionSceneThumb(currentActive, true);
        }, { passive: true });

        setHeroScene('warm', true);
    }

    // Showcase Category Filter Pills
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
    const workCards = Array.from(document.querySelectorAll('.work-card[data-category]'));
    if (filterButtons.length > 0 && workCards.length > 0) {
        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter;
                filterButtons.forEach((b) => {
                    const isActive = b === btn;
                    b.classList.toggle('is-active', isActive);
                    b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
                });
                workCards.forEach((card) => {
                    const show = filter === 'all' || card.dataset.category === filter;
                    card.hidden = !show;
                    if (show) card.classList.add('active');
                });
            });
        });
    }

    // Interactive Showcase Lightbox (respects currently visible filtered cards)
    const dialog = document.getElementById('showcaseLightbox');
    const allTriggers = Array.from(document.querySelectorAll('.lightbox-trigger'));
    if (dialog && allTriggers.length > 0 && typeof dialog.showModal === 'function') {
        const imgEl = document.getElementById('lightboxImg');
        const tagEl = document.getElementById('lightboxTag');
        const counterEl = document.getElementById('lightboxCounter');
        const titleEl = document.getElementById('lightboxTitle');
        const descEl = document.getElementById('lightboxDesc');
        const closeBtn = document.getElementById('lightboxClose');
        const prevBtn = document.getElementById('lightboxPrev');
        const nextBtn = document.getElementById('lightboxNext');
        let visibleTriggers = allTriggers;
        let currentIndex = 0;

        const getVisibleTriggers = () => {
            const list = [];
            allTriggers.forEach((btn) => {
                const card = btn.closest('.work-card');
                if (card && card.hidden) return;
                if (btn === heroExpandBtn && heroStage) {
                    ['off', 'warm', 'rgb'].forEach((s) => {
                        list.push({
                            src: sceneMeta[s].src,
                            alt: sceneMeta[s].title,
                            tag: sceneMeta[s].tag,
                            title: sceneMeta[s].title,
                            desc: sceneMeta[s].desc,
                            sceneKey: s
                        });
                    });
                    return;
                }
                const thumbImg = btn.querySelector('img');
                list.push({
                    src: btn.dataset.lightboxSrc,
                    alt: thumbImg ? thumbImg.alt : (btn.dataset.lightboxTitle || ''),
                    tag: btn.dataset.lightboxTag || 'Showcase',
                    title: btn.dataset.lightboxTitle || '',
                    desc: btn.dataset.lightboxDesc || '',
                    btn
                });
            });
            return list;
        };

        const showSlide = (idx) => {
            if (visibleTriggers.length === 0) return;
            currentIndex = (idx + visibleTriggers.length) % visibleTriggers.length;
            const item = visibleTriggers[currentIndex];
            imgEl.src = item.src;
            imgEl.alt = item.alt;
            tagEl.textContent = item.tag;
            titleEl.textContent = item.title;
            descEl.textContent = item.desc;
            counterEl.textContent = `${currentIndex + 1} / ${visibleTriggers.length}`;
        };

        allTriggers.forEach((btn) => {
            btn.addEventListener('click', () => {
                visibleTriggers = getVisibleTriggers();
                let idx = 0;
                if (btn === heroExpandBtn && heroStage) {
                    const activeScene = heroStage.dataset.scene || 'warm';
                    idx = visibleTriggers.findIndex((item) => item.sceneKey === activeScene);
                } else {
                    idx = visibleTriggers.findIndex((item) => item.btn === btn);
                }
                showSlide(idx >= 0 ? idx : 0);
                dialog.showModal();
            });
        });

        if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
        if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));

        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) dialog.close();
        });

        dialog.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                showSlide(currentIndex - 1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                showSlide(currentIndex + 1);
            }
        });
    }
});

// --- Visual Viewport Smart Zoom Engine ---
if (window.visualViewport) {
    let isZoomedIn = false;
    
    const handleZoom = () => {
        const currentScale = window.visualViewport.scale;
        
        if (currentScale > 1.05 && !isZoomedIn) {
            isZoomedIn = true;
            document.body.classList.add('is-zoomed');
            
            const mobileDropdown = document.getElementById('mobileDropdown');
            const mobileToggle = document.getElementById('mobileToggle');
            if (mobileDropdown && mobileDropdown.classList.contains('active')) {
                mobileToggle.setAttribute('aria-expanded', 'false');
                mobileDropdown.classList.remove('active');
                mobileToggle.classList.remove('is-open');
            }
            
        } else if (currentScale <= 1.05 && isZoomedIn) {
            isZoomedIn = false;
            document.body.classList.remove('is-zoomed');
        }
    };

    window.visualViewport.addEventListener('resize', handleZoom, { passive: true });
    window.visualViewport.addEventListener('scroll', handleZoom, { passive: true });
}