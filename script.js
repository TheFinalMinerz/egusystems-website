// Mark above-the-fold .reveal elements active BEFORE removing .preload so they never jump on load
document.querySelectorAll('.reveal').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add('active');
    }
});

// Remove FOUC preload lock after first painted frame
window.addEventListener('DOMContentLoaded', () => {
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            document.documentElement.classList.remove('preload');
            document.body.classList.remove('preload');
        });
    });
});

// --- CRITICAL FIX: Subpage Anchor Routing & Skip Link Exclusion ---
const currentPath = window.location.pathname;
const isHomePage = currentPath.endsWith('/') || currentPath.endsWith('index.html');

if (!isHomePage) {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        // Explicitly prevents the hidden accessibility 'Skip to Main Content' link from redirecting users away from privacy/terms pages
        if (link.classList.contains('skip-link')) return; 

        const hash = link.getAttribute('href');
        if (hash.length > 1) { 
            link.href = '/index.html' + hash; 
        } else { 
            link.href = '/index.html'; 
        }
    });
}

// Detect touch devices on the first tap to permanently disable conflicting desktop CSS hover effects
document.addEventListener('touchstart', function() {
    document.body.classList.add('is-touch-device');
}, { once: true });

// Unified rAF-throttled Scroll Progress, Back to Top & Scrollspy
const scrollProgressEl = document.getElementById('scrollProgress');
const backToTopBtn = document.getElementById('backToTop');
const sections = Array.from(document.querySelectorAll("section[id]"));
const navLinks = Array.from(document.querySelectorAll(".nav-link"));

let scrollTicking = false;
let lastActiveSection = "";
let lastBackToTopVisible = false;

const updateOnScroll = () => {
    scrollTicking = false;
    const winScroll = window.scrollY;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (scrollProgressEl && height > 0) {
        scrollProgressEl.style.width = ((winScroll / height) * 100).toFixed(2) + '%';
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
            const href = link.getAttribute("href") || "";
            link.classList.toggle("active-link", Boolean(current) && href.includes(current));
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

// Cookie Banner Logic
window.addEventListener('DOMContentLoaded', () => {
    const cookieBanner = document.getElementById('cookieBanner');
    const acceptCookiesBtn = document.getElementById('acceptCookies');
    if (!cookieBanner || !acceptCookiesBtn) return;

    if (!localStorage.getItem('cookiesAccepted')) {
        setTimeout(() => {
            cookieBanner.classList.add('show');
        }, 2000); 
    }

    acceptCookiesBtn.addEventListener('click', () => {
        localStorage.setItem('cookiesAccepted', 'true');
        cookieBanner.classList.remove('show');
    });
});
    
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
    successStatusText: 'Thanks for reaching out! Nicholas will reply within 1 business day.'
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

// --- Theme Personalization Engine & Accessibility Tracker ---
const themeBtn = document.getElementById('themeToggleBtn');
const themePanel = document.getElementById('themePanel');
const closeThemeBtn = document.getElementById('closeTheme');
const themeModeToggle = document.getElementById('themeMode');
const color1Picker = document.getElementById('color1Picker');
const color2Picker = document.getElementById('color2Picker');
const animTypeSelect = document.getElementById('animType');
const animSpeedSlider = document.getElementById('animSpeed');
const animToggle = document.getElementById('animToggle');
const interactiveBgToggle = document.getElementById('interactiveBgToggle');
const resetThemeBtn = document.getElementById('resetTheme');

const defaultColor1 = '#0ea5e9';
const defaultColor2 = '#2563eb';
const defaultSpeedVal = 50; 
const defaultAnimType = 'effect-float';

document.querySelectorAll('.theme-panel .switch input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            cb.checked = !cb.checked;
            cb.dispatchEvent(new Event('change'));
        }
    });
});

if (themeBtn && themePanel) {
    const focusableElementsString = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    let focusableElements = [];
    let firstFocusableElement;
    let lastFocusableElement;

    const updateFocusableElements = () => {
        focusableElements = Array.from(themePanel.querySelectorAll(focusableElementsString));
        firstFocusableElement = focusableElements[0];
        lastFocusableElement = focusableElements[focusableElements.length - 1];
    };

    const closeThemePanel = () => {
        themePanel.classList.remove('active');
        themeBtn.setAttribute('aria-expanded', 'false');
        themeBtn.focus();
    };

    const openThemePanel = () => {
        themePanel.classList.add('active');
        themeBtn.setAttribute('aria-expanded', 'true');
        updateFocusableElements();
        setTimeout(() => { if (firstFocusableElement) firstFocusableElement.focus(); }, 100);
    };

    themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = themePanel.classList.contains('active');
        if (isOpen) {
            closeThemePanel();
        } else {
            openThemePanel();
        }
    });

    if (closeThemeBtn) {
        closeThemeBtn.addEventListener('click', closeThemePanel);
    }

    document.addEventListener('click', (e) => {
        if (themePanel.classList.contains('active') && !themePanel.contains(e.target) && !themeBtn.contains(e.target)) {
            closeThemePanel();
        }
    });

    themePanel.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeThemePanel();
            return;
        }

        if (e.key === 'Tab') {
            updateFocusableElements();
            if (e.shiftKey) {
                if (document.activeElement === firstFocusableElement) {
                    e.preventDefault();
                    lastFocusableElement.focus();
                }
            } else {
                if (document.activeElement === lastFocusableElement) {
                    e.preventDefault();
                    firstFocusableElement.focus();
                }
            }
        }
    });
}

let interactiveCursorTicking = false;
const updateInteractiveCursor = (x, y) => {
    if (!document.body.classList.contains('interactive-bg')) return;
    if (!interactiveCursorTicking) {
        window.requestAnimationFrame(() => {
            document.documentElement.style.setProperty('--cursor-x', `${x}px`);
            document.documentElement.style.setProperty('--cursor-y', `${y}px`);
            interactiveCursorTicking = false;
        });
        interactiveCursorTicking = true;
    }
};

document.addEventListener('mousemove', (e) => {
    updateInteractiveCursor(e.clientX, e.clientY);
}, { passive: true });

document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
        updateInteractiveCursor(e.touches[0].clientX, e.touches[0].clientY);
    }
}, { passive: true });

document.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) {
        updateInteractiveCursor(e.touches[0].clientX, e.touches[0].clientY);
    }
}, { passive: true });

const updateColors = (c1, c2) => {
    document.documentElement.style.setProperty('--color-1', c1);
    document.documentElement.style.setProperty('--color-2', c2);
    
    localStorage.setItem('themeColor1', c1);
    localStorage.setItem('themeColor2', c2);
}

if (color1Picker && color2Picker) {
    color1Picker.addEventListener('input', (e) => {
        localStorage.setItem('themeColorCustom', '1');
        updateColors(e.target.value, color2Picker.value);
    });
    color2Picker.addEventListener('input', (e) => {
        localStorage.setItem('themeColorCustom', '1');
        updateColors(color1Picker.value, e.target.value);
    });
}

const syncMetaThemeColor = (isLight) => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isLight ? '#f8fafc' : '#0a0a0f');
};

if (themeModeToggle) {
    themeModeToggle.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('light-mode');
            localStorage.setItem('themeMode', 'light');
            syncMetaThemeColor(true);
        } else {
            document.body.classList.remove('light-mode');
            localStorage.setItem('themeMode', 'dark');
            syncMetaThemeColor(false);
        }
    });
}

if (animTypeSelect) {
    animTypeSelect.addEventListener('change', (e) => {
        document.body.classList.remove('effect-float', 'effect-pulse', 'effect-orbit', 'effect-wave', 'effect-spin');
        document.body.classList.add(e.target.value);
        localStorage.setItem('animType', e.target.value);
    });
}

const updateSpeed = (val) => {
    const speedSecs = 40 - ((val - 1) * (35 / 99));
    document.documentElement.style.setProperty('--anim-duration', speedSecs + 's');
    localStorage.setItem('animSpeed', val);
}

if (animSpeedSlider) {
    animSpeedSlider.addEventListener('input', (e) => updateSpeed(e.target.value));
}

if (animToggle) {
    animToggle.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.remove('disable-bg-animation');
            localStorage.setItem('bgAnimation', 'enabled');
        } else {
            document.body.classList.add('disable-bg-animation');
            localStorage.setItem('bgAnimation', 'disabled');
        }
    });
}

if (interactiveBgToggle) {
    interactiveBgToggle.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('interactive-bg');
            localStorage.setItem('interactiveBg', 'enabled');
        } else {
            document.body.classList.remove('interactive-bg');
            localStorage.setItem('interactiveBg', 'disabled');
        }
    });
}

if (resetThemeBtn) {
    resetThemeBtn.addEventListener('click', () => {
        if(color1Picker) color1Picker.value = defaultColor1;
        if(color2Picker) color2Picker.value = defaultColor2;
        document.documentElement.style.setProperty('--color-1', defaultColor1);
        document.documentElement.style.setProperty('--color-2', defaultColor2);
        localStorage.removeItem('themeColor1');
        localStorage.removeItem('themeColor2');
        localStorage.removeItem('themeColorCustom');
        
        if (animTypeSelect) animTypeSelect.value = defaultAnimType;
        document.body.classList.remove('effect-float', 'effect-pulse', 'effect-orbit', 'effect-wave', 'effect-spin');
        document.body.classList.add(defaultAnimType);
        localStorage.setItem('animType', defaultAnimType);
        
        if (animSpeedSlider) animSpeedSlider.value = defaultSpeedVal;
        updateSpeed(defaultSpeedVal);
        
        if(animToggle) animToggle.checked = true;
        document.body.classList.remove('disable-bg-animation');
        localStorage.setItem('bgAnimation', 'enabled');
        
        if(interactiveBgToggle) interactiveBgToggle.checked = false;
        document.body.classList.remove('interactive-bg');
        localStorage.setItem('interactiveBg', 'disabled');
        
        if(themeModeToggle) themeModeToggle.checked = false;
        document.body.classList.remove('light-mode');
        localStorage.setItem('themeMode', 'dark');
        syncMetaThemeColor(false);
        if (typeof window.stopWledEasterEgg === 'function') window.stopWledEasterEgg();
    });
}

// --- Easter Eggs: DevTools Greeting, System Status Pill & WLED Preset ---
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

    const statusPill = document.querySelector('.system-status');
    if (statusPill) {
        statusPill.setAttribute('tabindex', '0');
        const triggerStatus = () => showLabToast('Lab Status: Local-First • 0 Cloud Dependencies');
        statusPill.addEventListener('click', triggerStatus);
        statusPill.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerStatus();
            }
        });
    }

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
                    if (color1Picker) color1Picker.value = defaultColor1;
                    if (color2Picker) color2Picker.value = defaultColor2;
                    showLabToast('WLED Aurora Mode: Off');
                    return;
                }

                const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                const applyPalette = () => {
                    const [c1, c2] = wledPalettes[paletteIdx % wledPalettes.length];
                    updateColors(c1, c2);
                    if (color1Picker) color1Picker.value = c1;
                    if (color2Picker) color2Picker.value = c2;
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

    const savedC1 = localStorage.getItem('themeColor1');
    const savedC2 = localStorage.getItem('themeColor2');
    const savedMode = localStorage.getItem('themeMode');
    const savedAnimType = localStorage.getItem('animType') || defaultAnimType;
    const savedSpeed = localStorage.getItem('animSpeed');
    const savedAnim = localStorage.getItem('bgAnimation');
    const savedInteractive = localStorage.getItem('interactiveBg');

    if (savedC1 && savedC2) {
        if(color1Picker) color1Picker.value = savedC1;
        if(color2Picker) color2Picker.value = savedC2;
    }
    
    if (savedMode === 'light') {
        if (themeModeToggle) themeModeToggle.checked = true;
    }

    if (animTypeSelect) animTypeSelect.value = savedAnimType;

    if (savedSpeed) {
        if (animSpeedSlider) animSpeedSlider.value = savedSpeed;
    } else {
        if (animSpeedSlider) animSpeedSlider.value = defaultSpeedVal;
    }

    if (savedAnim === 'disabled') {
        if(animToggle) animToggle.checked = false;
    }
    
    if (savedInteractive === 'enabled') {
        if(interactiveBgToggle) interactiveBgToggle.checked = true;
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
            
            const themePanel = document.getElementById('themePanel');
            const closeThemeBtn = document.getElementById('closeTheme');
            if (themePanel && themePanel.classList.contains('active') && closeThemeBtn) {
                closeThemeBtn.click();
            }
            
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