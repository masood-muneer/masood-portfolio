// app.js
// Shared JS for multi-page portfolio:
// - Page transition (fade)
// - Mobile nav toggle
// - Typing effect on hero
// - Clip reveal & content scroll reveal via IntersectionObserver
// - Parallax (mouse + scroll) for hero layered effects
// - Projects filters + modal preview
// - Contact form mailto fallback

(function(){
  // DOM ready helper
  function ready(fn){
    if(document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function(){
    // Page fade-in
    document.body.style.opacity = 0;
    requestAnimationFrame(()=> document.body.style.transition = 'opacity .6s ease', document.body.style.opacity = 1);

    // Mobile nav toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    hamburger && hamburger.addEventListener('click', ()=>{
      if(getComputedStyle(navLinks).display === 'none' || navLinks.style.display === 'none'){
        navLinks.style.display = 'flex';
        navLinks.style.flexDirection = 'column';
        navLinks.style.position = 'absolute';
        navLinks.style.right = '20px';
        navLinks.style.top = '68px';
        navLinks.style.background = 'rgba(6,10,18,0.96)';
        navLinks.style.padding = '10px';
        navLinks.style.borderRadius = '10px';
      } else {
        navLinks.style.display = 'none';
      }
    });

    // Smooth in-page scroll for anchors
    document.querySelectorAll('a[href^="#"]').forEach(a=>{
      a.addEventListener('click', function(e){
        const href = this.getAttribute('href');
        if(href.length > 1 && document.querySelector(href)){
          e.preventDefault();
          const target = document.querySelector(href);
          const top = target.getBoundingClientRect().top + window.pageYOffset - 76;
          window.scrollTo({top, behavior:'smooth'});
          if(window.innerWidth < 780 && navLinks) navLinks.style.display = 'none';
        }
      });
    });

    // Typing effect (for elements .typing[data-phrases])
    document.querySelectorAll('.typing[data-phrases]').forEach(el=>{
      const phrases = JSON.parse(el.dataset.phrases);
      let pIndex = 0, charIndex = 0, forward = true;
      const cursor = document.createElement('span'); cursor.className = 'typing-cursor'; el.appendChild(cursor);
      function tick(){
        const txt = phrases[pIndex];
        const display = txt.slice(0, charIndex);
        el.querySelector('.typing-word') ? el.querySelector('.typing-word').textContent = display : (function(){
          const span = document.createElement('span'); span.className = 'typing-word'; span.textContent = display; el.prepend(span);
        })();
        if(forward){
          charIndex++;
          if(charIndex > txt.length){ forward = false; setTimeout(tick, 900); return; }
        } else {
          charIndex--;
          if(charIndex < 0){ forward = true; pIndex = (pIndex + 1) % phrases.length; charIndex = 0; }
        }
        setTimeout(tick, forward ? 60 : 25);
      }
      tick();
    });

    // Clip reveal elements - animate when in view
    const clipElems = document.querySelectorAll('.clip-reveal');
    const clipObs = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('revealed');
          clipObs.unobserve(entry.target);
        }
      });
    }, {threshold: 0.2});
    clipElems.forEach(e=>clipObs.observe(e));

    // Scroll / fade reveal for sections
    const reveals = document.querySelectorAll('.section-animate, .card, .project-card, .skill, .profile-card, .section-title');
    const revealObserver = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('visible', 'fade-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {threshold: 0.12});
    reveals.forEach(el => revealObserver.observe(el));

    // Parallax: subtle background layers move on mouse
    const parallaxWrap = document.querySelector('.parallax-wrap');
    if(parallaxWrap){
      const layers = Array.from(parallaxWrap.querySelectorAll('.parallax-layer'));
      document.addEventListener('mousemove', (e)=>{
        const cx = window.innerWidth/2, cy = window.innerHeight/2;
        const dx = (e.clientX - cx) / cx, dy = (e.clientY - cy) / cy;
        layers.forEach((layer, i)=>{
          const speed = (i+1) * 6;
          const tx = dx * speed, ty = dy * speed;
          layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        });
      });
      // small scroll parallax
      window.addEventListener('scroll', ()=>{
        const sc = window.scrollY;
        layers.forEach((layer, i)=>{
          const move = sc * (i+1) * 0.02;
          layer.style.transform = `translate3d(0, ${move}px, 0)`;
        });
      });
    }

    // Projects filters + modal preview (if on projects page)
    if(document.getElementById('projectsGrid')){
      setupProjectControls();
    }

    // Contact form fallback (if on contact page)
    if(document.getElementById('contactForm')){
      setupContactForm();
    }

    // Close modal on Esc
    document.addEventListener('keydown', (e)=>{
      if(e.key === 'Escape'){
        const modal = document.querySelector('.modal.open');
        if(modal) closeModal(modal);
      }
    });

    // tiny helper to wait small ms
    function wait(ms){ return new Promise(res=>setTimeout(res, ms)); }

    // When clicking a project preview button or link, open modal
    function setupProjectControls(){
      const chips = document.querySelectorAll('.chip');
      const cards = Array.from(document.querySelectorAll('.project-card'));
      chips.forEach(c => c.addEventListener('click', ()=>{
        chips.forEach(x => x.classList.remove('active'));
        c.classList.add('active');
        const f = c.dataset.filter;
        cards.forEach(card=>{
          const types = (card.dataset.type||'').split(/\s+/);
          if(f === 'all' || types.includes(f)) card.style.display = '';
          else card.style.display = 'none';
        });
      }));

      const modal = document.getElementById('previewModal');
      const modalTitle = document.getElementById('modalTitle');
      const modalDesc = document.getElementById('modalDesc');
      const modalLink = document.getElementById('modalLink');
      document.querySelectorAll('[data-action="preview"]').forEach(btn=>{
        btn.addEventListener('click', ()=>{
          modalTitle.textContent = btn.dataset.title || 'Project';
          modalDesc.textContent = btn.dataset.desc || '';
          modalLink.href = btn.dataset.link || '#';
          openModal(modal);
        });
      });
      document.getElementById('modalClose')?.addEventListener('click', ()=> closeModal(modal));
      modal && modal.addEventListener('click', (e)=>{ if(e.target === modal) closeModal(modal); });
    }

    function openModal(modal){
      if(!modal) return;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden','false');
      // focus management
      const focusable = modal.querySelector('a,button,input,textarea');
      focusable && focusable.focus();
    }
    function closeModal(modal){
      if(!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden','true');
    }

    // Contact mailto fallback
    function setupContactForm(){
      const form = document.getElementById('contactForm');
      const msg = document.getElementById('formMsg');
      form.addEventListener('submit', function(e){
        e.preventDefault();
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const subj = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();
        if(!name || !email || !subj || !message){
          msg.textContent = 'Please fill all fields.';
          setTimeout(()=> msg.textContent = '', 2500);
          return;
        }
        if(!/^\S+@\S+\.\S+$/.test(email)){
          msg.textContent = 'Please enter a valid email.';
          setTimeout(()=> msg.textContent = '', 2500);
          return;
        }
        const body = encodeURIComponent(`${message}\n\n---\nFrom: ${name} (${email})`);
        const mailto = `mailto:masoodmuneer0@gmail.com?subject=${encodeURIComponent(subj)}&body=${body}`;
        window.location.href = mailto;
        msg.textContent = 'Opening email client...';
        setTimeout(()=> msg.textContent = '', 2500);
        form.reset();
      });
    }

    // Accessibility: trap focus in modal (light)
    document.addEventListener('focus', function(event){
      const modal = document.querySelector('.modal.open');
      if(modal && !modal.contains(event.target)){
        event.stopPropagation();
        modal.querySelector('.modal-card').focus();
      }
    }, true);

    // small: animate hero floating image if present
    const pf = document.querySelector('.pf-photo');
    if(pf) pf.style.animation = 'float 4s ease-in-out infinite';

  }); // ready end

})(); // iife end
