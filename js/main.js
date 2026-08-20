/* =========================================================
   PC NET TECHNOLOGY — shared UI behavior
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initMobileNav();
  initActiveNav();
  initScrollReveal();
  initCardTilt();
});

/* ambient particles */
function initParticles(){
  const host = document.querySelector('.bg-particles');
  if(!host) return;
  const count = window.innerWidth < 700 ? 14 : 26;
  for(let i=0;i<count;i++){
    const p = document.createElement('span');
    p.style.left = Math.random()*100 + 'vw';
    p.style.animationDelay = (Math.random()*14) + 's';
    p.style.animationDuration = (10 + Math.random()*10) + 's';
    p.style.opacity = (0.25 + Math.random()*0.5).toFixed(2);
    host.appendChild(p);
  }
}

/* hamburger menu */
function initMobileNav(){
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if(!toggle || !links) return;
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? '✕' : '☰';
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open');
    toggle.textContent = '☰';
  }));
}

/* highlight current page in nav */
function initActiveNav(){
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if(href === path || (path === '' && href === 'index.html')){
      a.classList.add('active');
    }
  });
}

/* scroll-triggered reveal */
function initScrollReveal(){
  const items = document.querySelectorAll('.reveal');
  if(!items.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  items.forEach(el => obs.observe(el));
}

/* subtle glow-follow on cards */
function initCardTilt(){
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  });
}

/* helpers reused across pages */
function pcnetFormatDate(iso){
  try{
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  }catch(e){ return iso; }
}

function pcnetEscape(str){
  const div = document.createElement('div');
  div.textContent = str == null ? '' : str;
  return div.innerHTML;
}
