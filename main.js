/**
 * main.js — Interactivity for the template
 * - Menu toggle (mobile)
 * - Carousel controls
 * - Publications filtering (client-side demo)
 * - Contact form validation (client-side)
 * - Small runtime accessibility helpers
 */

/* ========== Helpers ========== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

document.addEventListener('DOMContentLoaded', () => {
  // update copyright years
  const years = new Date().getFullYear();
  ['year','year-pub','year-topics','year-news','year-about','year-contact','year-404'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.textContent = years;
  });

  initMenuToggle();
  initCarousel();
  initPubFilters();
  initContactForm();
});

/* ========== Menu for small screens ========== */
function initMenuToggle(){
  const btn = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav-list');
  if(!btn || !nav) return;
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    nav.style.display = expanded ? '' : 'flex';
    nav.focus();
  });

  // close on outside click
  document.addEventListener('click', (e) => {
    if(!btn.contains(e.target) && !nav.contains(e.target) && btn.getAttribute('aria-expanded') === 'true'){
      btn.setAttribute('aria-expanded','false');
      nav.style.display = '';
    }
  });
}

/* ========== Simple carousel ========== */
function initCarousel(){
  const track = document.getElementById('carousel-track');
  if(!track) return;
  const slides = track.children;
  let index = 0;

  const prev = document.querySelector('.carousel-btn.prev');
  const next = document.querySelector('.carousel-btn.next');

  function show(i){
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    // announce (optional)
  }

  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));

  // keyboard support
  track.addEventListener('keydown', (e) => {
    if(e.key === 'ArrowLeft') show(index - 1);
    if(e.key === 'ArrowRight') show(index + 1);
  });
}

/* ========== Publications filters (client-side demo) ========== */
function initPubFilters(){
  const grid = document.getElementById('pub-grid');
  if(!grid) return;
  const type = document.getElementById('filter-type');
  const topic = document.getElementById('filter-topic');
  const order = document.getElementById('filter-order');

  function applyFilters(){
    const t = type.value;
    const top = topic.value;
    const cards = Array.from(grid.querySelectorAll('.pub-card'));
    let filtered = cards.filter(card => {
      const matchType = t === 'all' || card.dataset.type === t;
      const matchTopic = top === 'all' || card.dataset.topic === top;
      return matchType && matchTopic;
    });

    // simple order mock: reverse if older
    if(order.value === 'older') filtered = filtered.reverse();

    // hide all then append visible in order
    cards.forEach(c => c.hidden = true);
    filtered.forEach(c => {
      c.hidden = false;
      grid.appendChild(c); // reorder
    });
  }

  [type,topic,order].forEach(el => el && el.addEventListener('change', applyFilters));
}

/* ========== Contact form validation ========== */
function initContactForm(){
  const form = document.getElementById('contact-form');
  if(!form) return;
  const status = document.getElementById('form-status');

  form.addEventListener('submit', (e)=> {
    e.preventDefault();
    clearErrors(form);
    const data = new FormData(form);
    const name = data.get('name')?.trim();
    const email = data.get('email')?.trim();
    const message = data.get('message')?.trim();

    let ok = true;
    if(!name || name.length < 2){
      showError('error-name','Por favor ingresa un nombre válido (2+ caracteres).');
      ok = false;
    }
    if(!validateEmail(email)){
      showError('error-email','Por favor ingresa un correo electrónico válido.');
      ok = false;
    }
    if(!message || message.length < 10){
      showError('error-message','El mensaje debe tener al menos 10 caracteres.');
      ok = false;
    }

    if(!ok){
      status.textContent = 'Hay errores en el formulario. Por favor corrígelos.';
      status.style.color = 'var(--red)';
      return;
    }

    // demo success (no network call)
    status.style.color = 'green';
    status.textContent = 'Mensaje enviado (simulado). Gracias.';
    form.reset();
  });

  function showError(id, msg){
    const el = document.getElementById(id);
    if(el) el.textContent = msg;
  }
  function clearErrors(form){
    Array.from(form.querySelectorAll('.error')).forEach(e => e.textContent = '');
    if(status) status.textContent = '';
  }

  function validateEmail(email){
    if(!email) return false;
    // simple regex for demo purposes
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}