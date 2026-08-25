document.addEventListener('DOMContentLoaded', () => {

  /* --- 1. PRELOADER & COUNTER --- */
  const preloader = document.getElementById('preloader');
  const counterText = document.getElementById('preloader-counter');
  const fillBar = document.getElementById('preloader-bar-fill');
  let count = 0;

  const preloaderInterval = setInterval(() => {
    count += Math.floor(Math.random() * 8) + 2;
    if (count >= 100) {
      count = 100;
      clearInterval(preloaderInterval);
      
      // End Loading Screen
      fillBar.style.width = '100%';
      counterText.innerText = '100';
      setTimeout(() => {
        preloader.classList.add('fade-out');
        // Trigger initial Hero animations
        triggerHeroAnimations();
      }, 500);
    } else {
      fillBar.style.width = `${count}%`;
      counterText.innerText = count;
    }
  }, 35);

  function triggerHeroAnimations() {
    document.querySelectorAll('#hero .reveal-left, #hero .reveal-right').forEach(el => {
      el.classList.add('active');
    });
    // Start statistics counter if it is in view
    animateStatsCounters();
  }


  /* --- 2. CUSTOM CURSOR TRACKING --- */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorGlow = document.getElementById('cursor-glow');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let currentX = mouseX;
  let currentY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Dot positions immediately
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  });

  // Smooth lerp animation for the cursor glow ring
  function animateCursor() {
    const lerpFactor = 0.12;
    currentX += (mouseX - currentX) * lerpFactor;
    currentY += (mouseY - currentY) * lerpFactor;
    
    cursorGlow.style.left = `${currentX}px`;
    cursorGlow.style.top = `${currentY}px`;
    
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Highlight cursor on hoverable elements
  const hoverLinks = document.querySelectorAll('.hovered-link');
  hoverLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
      cursorDot.classList.add('hovered-link-active');
      cursorGlow.classList.add('hovered-link-active');
      // For index.css triggers:
      document.body.classList.add('hovered-state');
      link.classList.add('hovered-link');
    });
    
    link.addEventListener('mouseleave', () => {
      cursorDot.classList.remove('hovered-link-active');
      cursorGlow.classList.remove('hovered-link-active');
      document.body.classList.remove('hovered-state');
      link.classList.remove('hovered-link');
    });
  });

  // Adding cursor classes dynamically to all normal anchors and buttons
  document.querySelectorAll('a, button, input, textarea, [data-modal-trigger]').forEach(el => {
    el.classList.add('hovered-link');
    el.addEventListener('mouseenter', () => {
      cursorGlow.style.width = '60px';
      cursorGlow.style.height = '60px';
      cursorGlow.style.backgroundColor = 'rgba(37, 99, 235, 0.15)';
      cursorGlow.style.borderColor = '#2563eb';
      cursorGlow.style.boxShadow = '0 0 20px rgba(37, 99, 235, 0.3)';
      cursorDot.style.width = '12px';
      cursorDot.style.height = '12px';
      cursorDot.style.backgroundColor = '#06b6d4';
    });
    el.addEventListener('mouseleave', () => {
      cursorGlow.style.width = '40px';
      cursorGlow.style.height = '40px';
      cursorGlow.style.backgroundColor = 'rgba(255, 255, 255, 0.01)';
      cursorGlow.style.borderColor = 'rgba(255, 255, 255, 0.3)';
      cursorGlow.style.boxShadow = 'none';
      cursorDot.style.width = '8px';
      cursorDot.style.height = '8px';
      cursorDot.style.backgroundColor = '#ffffff';
    });
  });


  /* --- 3. INTERACTIVE CANVAS PARTICLES --- */
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let particlesArray = [];
  const maxDistance = 110;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Create Particle Class
  class Particle {
    constructor(x, y) {
      this.x = x || Math.random() * canvas.width;
      this.y = y || Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.radius = Math.random() * 2 + 1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Bounce boundaries
      if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
      if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fill();
    }
  }

  // Initialize Particles
  const particleCount = window.innerWidth < 768 ? 35 : 85;
  for (let i = 0; i < particleCount; i++) {
    particlesArray.push(new Particle());
  }

  // Animation Loop
  function connectParticles() {
    for (let a = 0; a < particlesArray.length; a++) {
      for (let b = a; b < particlesArray.length; b++) {
        let dx = particlesArray[a].x - particlesArray[b].x;
        let dy = particlesArray[a].y - particlesArray[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < maxDistance) {
          let alpha = (1 - (distance / maxDistance)) * 0.15;
          ctx.strokeStyle = `rgba(37, 99, 235, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
          ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
          ctx.stroke();
        }
      }

      // Proximity to mouse
      let dxMouse = particlesArray[a].x - mouseX;
      let dyMouse = particlesArray[a].y - mouseY;
      let distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
      if (distMouse < 180) {
        let alpha = (1 - (distMouse / 180)) * 0.25;
        ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
        ctx.lineTo(mouseX, mouseY);
        ctx.stroke();
      }
    }
  }

  function handleParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
      particlesArray[i].draw();
    }
    connectParticles();
    requestAnimationFrame(handleParticles);
  }
  handleParticles();


  /* --- 4. 3D TILT EFFECT ON CARDS --- */
  const tiltCards = document.querySelectorAll('.glass-card');
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Calculate rotation angles
      const rotateX = ((centerY - y) / centerY) * 8; // Max 8 degrees
      const rotateY = ((x - centerX) / centerX) * 8;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    });
  });


  /* --- 5. MAGNETIC BUTTONS EFFECT --- */
  const magneticBtns = document.querySelectorAll('.btn-primary, .btn-secondary, .nav-cta');
  magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      // Pull element towards mouse
      btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0px, 0px)';
    });
  });


  /* --- 6. TYPING HEADLINE ANIMATION --- */
  const typedSpan = document.getElementById('typed-text');
  const phrases = ["Full Stack Developer", "UI/UX Designer", "Java Programmer", "Problem Solver"];
  let phraseIdx = 0;
  let charIdx = 0;
  let isBackspacing = false;
  let typingSpeed = 100;

  function typeWriter() {
    const currentPhrase = phrases[phraseIdx];
    
    if (isBackspacing) {
      typedSpan.textContent = currentPhrase.substring(0, charIdx - 1);
      charIdx--;
      typingSpeed = 50; // faster backspacing
    } else {
      typedSpan.textContent = currentPhrase.substring(0, charIdx + 1);
      charIdx++;
      typingSpeed = 120; // standard typing speed
    }

    if (!isBackspacing && charIdx === currentPhrase.length) {
      // Pause at full phrase
      typingSpeed = 2000;
      isBackspacing = true;
    } else if (isBackspacing && charIdx === 0) {
      isBackspacing = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      typingSpeed = 500; // Pause before typing next word
    }

    setTimeout(typeWriter, typingSpeed);
  }
  
  if (typedSpan) {
    typeWriter();
  }


  /* --- 7. STICKY NAV & SCROLL INDICATORS --- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    // Scroll progress calculations
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    scrollProgress.style.width = `${scrolled}%`;

    // Sticky nav state
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Back to top button visibility
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
    
    // Update active navigation links based on scroll section
    updateActiveNavLink();
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  // Mobile menu toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const navLinksList = document.getElementById('nav-links');
  
  mobileMenuBtn.addEventListener('click', () => {
    navLinksList.classList.toggle('active');
    const isMenuOpen = navLinksList.classList.contains('active');
    mobileMenuBtn.innerHTML = isMenuOpen 
      ? '<i class="fa-solid fa-xmark"></i>' 
      : '<i class="fa-solid fa-bars"></i>';
  });

  // Close mobile menu on links click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinksList.classList.remove('active');
      mobileMenuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
    });
  });

  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let currentSection = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= (sectionTop - 250)) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  }


  /* --- 8. SCROLL REVEAL OBSERVER --- */
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        
        // If technical specs or skill grids are revealed, animate progress bars
        if (entry.target.classList.contains('about-spec-box') || entry.target.classList.contains('skills-grid') || entry.target.classList.contains('about-visual')) {
          animateProgressBars(entry.target);
        }
      }
    });
  }, {
    threshold: 0.15
  });

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  function animateProgressBars(container) {
    const progressBars = container.querySelectorAll('.spec-bar-fill, .skill-progress-bar');
    progressBars.forEach(bar => {
      const targetWidth = bar.getAttribute('data-width');
      bar.style.width = targetWidth;
    });
  }


  /* --- 9. STATISTICS COUNTUP ANIMATION --- */
  let countTriggered = false;

  function animateStatsCounters() {
    const statsNumbers = document.querySelectorAll('.stat-number');
    statsNumbers.forEach(num => {
      const target = parseInt(num.getAttribute('data-target'), 10);
      const increment = target / 50; // increment step
      let currentVal = 0;
      
      const counterInterval = setInterval(() => {
        currentVal += increment;
        if (currentVal >= target) {
          num.innerText = target + (target === 450 ? '+' : (target === 95 ? '%' : '+'));
          clearInterval(counterInterval);
        } else {
          num.innerText = Math.floor(currentVal);
        }
      }, 25);
    });
    countTriggered = true;
  }

  // Trigger statistics check on scroll
  const heroSection = document.getElementById('hero');
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countTriggered) {
        animateStatsCounters();
      }
    });
  }, { threshold: 0.2 });

  if (heroSection) {
    statsObserver.observe(heroSection);
  }


  /* --- 10. EXPANDABLE CASE STUDY MODALS --- */
  const modalTriggers = document.querySelectorAll('[data-modal-trigger]');
  const modals = document.querySelectorAll('.modal-overlay');
  const closeBtns = document.querySelectorAll('.modal-close-btn');

  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const modalId = trigger.getAttribute('data-modal-trigger');
      const targetModal = document.getElementById(modalId);
      
      if (targetModal) {
        targetModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock background scroll
      }
    });
  });

  // Function to close modals
  function closeAllModals() {
    modals.forEach(modal => {
      modal.classList.remove('active');
    });
    document.body.style.overflow = ''; // Unlock scroll
  }

  closeBtns.forEach(btn => {
    btn.addEventListener('click', closeAllModals);
  });

  // Close modal when clicking outside contents
  modals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeAllModals();
      }
    });
  });

  // Close modal on Escape press
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
    }
  });


  /* --- 11. CONTACT FORM ANIMATIONS --- */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btnText = contactForm.querySelector('.form-btn span');
      const btnIcon = contactForm.querySelector('.form-btn i');
      
      btnText.innerText = 'Sending...';
      btnIcon.className = 'fa-solid fa-spinner fa-spin';
      
      setTimeout(() => {
        btnText.innerText = 'Message Sent!';
        btnIcon.className = 'fa-solid fa-circle-check';
        contactForm.reset();
        
        setTimeout(() => {
          btnText.innerText = 'Send Message';
          btnIcon.className = 'fa-solid fa-paper-plane';
        }, 3000);
      }, 1500);
    });
  }

});
