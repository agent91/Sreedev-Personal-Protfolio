// --- DYNAMIC SPOTLIGHT GLOW ---
// Tracks mouse cursor coordinates to move the radial glow in CSS
document.addEventListener('mousemove', (e) => {
  document.body.style.setProperty('--mouse-x', `${e.clientX}px`);
  document.body.style.setProperty('--mouse-y', `${e.clientY}px`);
});

// --- DYNAMIC CANVAS PARTICLE SYSTEM (Space Dust & Anti-Gravity Nodes) ---
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
const particleCount = 75;
const connectionDistance = 110;
const mouseRadius = 140;

const mouse = {
  x: null,
  y: null
};

// Track mouse position on canvas
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

window.addEventListener('mouseleave', () => {
  mouse.x = null;
  mouse.y = null;
});

// Resize canvas to fill viewport
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Particle Class Definition
class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 1; // particle radius
    // Velocity vectors (very slow drift to feel space-like)
    this.vx = (Math.random() - 0.5) * 0.4;
    this.vy = (Math.random() - 0.5) * 0.4;
    this.baseX = this.x;
    this.baseY = this.y;
    // Set base speed
    this.speedX = this.vx;
    this.speedY = this.vy;
  }

  update() {
    // Basic drift motion
    this.x += this.vx;
    this.y += this.vy;

    // Boundary wrapping
    if (this.x < 0) this.x = canvas.width;
    if (this.x > canvas.width) this.x = 0;
    if (this.y < 0) this.y = canvas.height;
    if (this.y > canvas.height) this.y = 0;

    // Mouse Interaction (Anti-Gravity Repulsion)
    if (mouse.x !== null && mouse.y !== null) {
      let dx = this.x - mouse.x;
      let dy = this.y - mouse.y;
      let dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < mouseRadius) {
        // Calculate force vector pushing away from mouse
        let force = (mouseRadius - dist) / mouseRadius;
        let pushX = (dx / dist) * force * 1.8;
        let pushY = (dy / dist) * force * 1.8;

        this.x += pushX;
        this.y += pushY;
      }
    }
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    // Draw cyan-purple gradient particles
    ctx.fillStyle = 'rgba(0, 242, 254, 0.45)';
    ctx.fill();
  }
}

// Generate Particles
function initParticles() {
  particles = [];
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
}
initParticles();

// Render loop
function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();

    // Line connections between particles
    for (let j = i + 1; j < particles.length; j++) {
      let dx = particles[i].x - particles[j].x;
      let dy = particles[i].y - particles[j].y;
      let dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < connectionDistance) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        
        // Fades opacity as particles drift apart
        let alpha = (1 - (dist / connectionDistance)) * 0.12;
        ctx.strokeStyle = `rgba(185, 39, 252, ${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(animateParticles);
}
animateParticles();


// --- 3D CARD TILT MECHANICS ---
const tiltCards = document.querySelectorAll('.glass-card');

tiltCards.forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    
    // Mouse coords relative to card center
    const x = e.clientX - rect.left - (rect.width / 2);
    const y = e.clientY - rect.top - (rect.height / 2);
    
    // Map bounds to angles (maximum 10 degrees tilt)
    const rx = -(y / (rect.height / 2)) * 10;
    const ry = (x / (rect.width / 2)) * 10;
    
    card.style.setProperty('--rx', rx.toFixed(2));
    card.style.setProperty('--ry', ry.toFixed(2));
  });

  card.addEventListener('mouseleave', () => {
    // Smooth return to resting state
    card.style.setProperty('--rx', '0');
    card.style.setProperty('--ry', '0');
  });
});


// --- INTERSECTION OBSERVER FOR SCROLL REVEALS ---
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      // Once revealed, no need to track again
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.15,
  rootMargin: '0px 0px -50px 0px'
});

revealElements.forEach((el) => {
  revealObserver.observe(el);
});


// --- NAVIGATION MENU TELEMETRY & MOBILE TOGGLE ---
const burger = document.getElementById('burger');
const navLinks = document.getElementById('nav-links');
const header = document.getElementById('header');

// Shrink navbar blur on scroll
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// Mobile Hamburger toggle
burger.addEventListener('click', () => {
  navLinks.classList.toggle('mobile-active');
  
  // Burger Line animations
  burger.classList.toggle('toggle');
  
  // Optional line transitions
  const lines = burger.children;
  if (burger.classList.contains('toggle')) {
    lines[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
    lines[1].style.opacity = '0';
    lines[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
  } else {
    lines[0].style.transform = 'none';
    lines[1].style.opacity = '1';
    lines[2].style.transform = 'none';
  }
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    if (navLinks.classList.contains('mobile-active')) {
      navLinks.classList.remove('mobile-active');
      burger.classList.remove('toggle');
      
      const lines = burger.children;
      lines[0].style.transform = 'none';
      lines[1].style.opacity = '1';
      lines[2].style.transform = 'none';
    }
  });
});


// --- PORTFOLIO PROJECT GALLERY FILTERING ---
const filterTabs = document.querySelectorAll('.filter-tab');
const projectCards = document.querySelectorAll('.project-card');

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    // Reset active tab class
    filterTabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');

    const filterVal = tab.getAttribute('data-filter');

    projectCards.forEach((card) => {
      // Get category
      const category = card.getAttribute('data-category');
      
      if (filterVal === 'all' || category === filterVal) {
        // Show card smoothly
        card.style.display = 'flex';
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'perspective(1000px) scale(1) rotateX(0) rotateY(0)';
        }, 50);
      } else {
        // Hide card smoothly
        card.style.opacity = '0';
        card.style.transform = 'perspective(1000px) scale(0.9) rotateX(0) rotateY(0)';
        setTimeout(() => {
          card.style.display = 'none';
        }, 400); // matching style transition times
      }
    });
  });
});

// --- FUTURISTIC EMAIL MODAL LOGIC ---
const contactModal = document.getElementById('contact-modal');
const modalClose = document.getElementById('modal-close');
const copyBtn = document.getElementById('copy-email-btn');
const copyStatus = document.getElementById('copy-status-text');
const emailTextElement = document.getElementById('email-text');

// Target all buttons that link to mailto:
const hireButtons = document.querySelectorAll('a[href^="mailto:"]');

// Intercept clicks to show the modal instead of launching mail client
hireButtons.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    contactModal.classList.add('active');
    copyStatus.innerText = ''; // Reset copy status message
  });
});

// Close modal on click of close button
modalClose.addEventListener('click', () => {
  contactModal.classList.remove('active');
});

// Close modal on click of overlay background
contactModal.addEventListener('click', (e) => {
  if (e.target === contactModal) {
    contactModal.classList.remove('active');
  }
});

// Keyboard escape key to close modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && contactModal.classList.contains('active')) {
    contactModal.classList.remove('active');
  }
});

// Copy email to clipboard feature
if (copyBtn && emailTextElement) {
  const emailText = emailTextElement.innerText;
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(emailText).then(() => {
      copyStatus.innerText = 'Signal Copied to Clipboard!';
      // Reset after 3 seconds
      setTimeout(() => {
        copyStatus.innerText = '';
      }, 3000);
    }).catch((err) => {
      console.error('Failed to copy: ', err);
      copyStatus.innerText = 'Fallback: sreedevdev430@gmail.com';
    });
  });
}


