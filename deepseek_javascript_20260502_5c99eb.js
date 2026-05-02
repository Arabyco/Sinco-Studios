// ============ CUSTOM CURSOR ============
const cursor = document.querySelector('.cursor');
const cursorDot = document.querySelector('.cursor-dot');

if (window.matchMedia('(min-width: 769px)').matches) {
    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let dotX = 0, dotY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dotX = e.clientX;
        dotY = e.clientY;
    });

    function animateCursor() {
        cursorX += (mouseX - cursorX) * 0.15;
        cursorY += (mouseY - cursorY) * 0.15;
        dotX += (mouseX - dotX) * 0.4;
        dotY += (mouseY - dotY) * 0.4;
        
        if (cursor) {
            cursor.style.left = cursorX - cursor.offsetWidth / 2 + 'px';
            cursor.style.top = cursorY - cursor.offsetHeight / 2 + 'px';
        }
        if (cursorDot) {
            cursorDot.style.left = dotX - 2 + 'px';
            cursorDot.style.top = dotY - 2 + 'px';
        }
        
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    const interactiveElements = document.querySelectorAll('a, button, .btn, .pricing-card, .faq-item, input, textarea');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor && cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor && cursor.classList.remove('hover'));
    });
}

// ============ NAVBAR SCROLL ============
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// ============ MOBILE MENU ============
const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');

mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
});

navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        mobileToggle.classList.remove('active');
        navLinks.classList.remove('active');
    });
});

// ============ SCROLL REVEAL ============
const revealElements = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

revealElements.forEach(el => observer.observe(el));

// ============ ANIMATED COUNTERS ============
const statNumbers = document.querySelectorAll('.hero-stat-number');
let countersAnimated = false;

function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;

    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-count'));
        const duration = 2000;
        const startTime = performance.now();
        const startValue = 0;

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(startValue + (target - startValue) * eased);
            stat.textContent = current + (target === 100 ? '%' : '+');

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    });
}

const heroStats = document.querySelector('.hero-stats');
const statsObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
        animateCounters();
    }
}, { threshold: 0.5 });

if (heroStats) statsObserver.observe(heroStats);

// ============ PRICING MODAL ============
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');
const orderForm = document.getElementById('orderForm');
const formSuccess = document.getElementById('formSuccess');
const submitBtn = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const submitLoader = document.getElementById('submitLoader');

function selectPlan(plan, price) {
    document.getElementById('formPlan').value = plan;
    document.getElementById('formPrice').value = '$' + price;
    document.getElementById('modalPlanName').textContent = plan;
    document.getElementById('modalPlanPrice').textContent = '$' + price;
    
    orderForm.style.display = 'block';
    formSuccess.classList.remove('active');
    orderForm.reset();
    
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
        closeModal();
    }
});

// ============ FORM SUBMISSION ============
orderForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(orderForm);
    const data = {
        plan: formData.get('plan'),
        price: formData.get('price'),
        name: formData.get('name'),
        business: formData.get('business'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        location: formData.get('location'),
        message: formData.get('message'),
    };

    // Basic validation
    if (!data.name || !data.business || !data.email || !data.location) {
        orderForm.classList.add('shake');
        setTimeout(() => orderForm.classList.remove('shake'), 400);
        return;
    }

    // Show loading
    submitBtn.disabled = true;
    submitText.style.display = 'none';
    submitLoader.style.display = 'inline';

    try {
        // ✅ YOUR REAL FORMSPREE ENDPOINT
        const response = await fetch('https://formspree.io/f/mbdwddvg', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        if (response.ok) {
            orderForm.style.display = 'none';
            formSuccess.classList.add('active');
            
            setTimeout(() => {
                closeModal();
                setTimeout(() => {
                    orderForm.style.display = 'block';
                    formSuccess.classList.remove('active');
                    orderForm.reset();
                }, 300);
            }, 5000);
        } else {
            throw new Error('Form submission failed');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Something went wrong. Please email me directly at yassinelaraby18@gmail.com');
    } finally {
        submitBtn.disabled = false;
        submitText.style.display = 'inline';
        submitLoader.style.display = 'none';
    }
});

// ============ FAQ ACCORDION ============
const faqItems = document.querySelectorAll('.faq-item');
faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
        faqItems.forEach(other => {
            if (other !== item && other.classList.contains('active')) {
                other.classList.remove('active');
            }
        });
        item.classList.toggle('active');
    });
});

// ============ SMOOTH SCROLL ============
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

console.log('%c SINCO STUDIOS %c Premium Web Design ',
    'background: #d4a853; color: #0a0a0a; padding: 8px 12px; font-weight: bold;',
    'background: #111; color: #fff; padding: 8px 12px;');
console.log('%c Ready to build? DM @sinco.studios', 'color: #d4a853;');