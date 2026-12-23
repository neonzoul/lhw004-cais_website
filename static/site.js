document.documentElement.classList.add('js');

const menuButton = document.querySelector('.menu-button');
const siteNav = document.querySelector('.site-nav');
const pageName = document.body.dataset.page;

document.querySelectorAll('[data-nav]').forEach((link) => {
  if (link.dataset.nav === pageName) link.setAttribute('aria-current', 'page');
});

if (menuButton && siteNav) {
  const closeMenu = (returnFocus = false) => {
    siteNav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    if (returnFocus) menuButton.focus({ preventScroll: true });
  };
  menuButton.addEventListener('click', () => {
    const open = siteNav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  document.addEventListener('click', (event) => {
    if (!siteNav.contains(event.target) && !menuButton.contains(event.target)) {
      closeMenu();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
      event.preventDefault();
      closeMenu(true);
    }
  });
  window.addEventListener('resize', () => {
    if (window.matchMedia('(min-width: 801px)').matches) closeMenu();
  });
}

const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px' });
  reveals.forEach((item) => revealObserver.observe(item));
} else {
  reveals.forEach((item) => item.classList.add('is-visible'));
}

let noticePage = 0;

function noticePerView() {
  if (window.matchMedia('(max-width: 620px)').matches) return 1;
  if (window.matchMedia('(max-width: 1000px)').matches) return 2;
  return 3;
}

function noticePageCount() {
  return Math.max(1, document.querySelectorAll('.notice-card').length - noticePerView() + 1);
}

function updateNoticeBoard(fromScroll = false) {
  const track = document.querySelector('[data-notice-track]');
  const dots = document.querySelector('[data-notice-dots]');
  if (!track) return;
  const cards = Array.from(track.children);
  if (!cards.length) return;
  const per = noticePerView();
  track.closest(".notice-board").querySelector(".slider-controls").hidden = dots.hidden = cards.length <= per;
  const maxPage = Math.max(0, cards.length - per);
  const viewport = track.parentElement;
  const step = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
  if (fromScroll === true) noticePage = Math.round(viewport.scrollLeft / step);
  noticePage = Math.min(Math.max(noticePage, 0), maxPage);
  cards.forEach((card, index) => {
    card.inert = index < noticePage || index >= noticePage + per;
  });
  if (dots && dots.children.length !== noticePageCount()) {
    dots.innerHTML = Array.from({ length: noticePageCount() }, (_, index) =>
      '<button class="notice-dot" type="button" data-notice-page="' + index + '" aria-label="Show notices from item ' + (index + 1) + '" aria-pressed="' + (index === noticePage) + '"></button>'
    ).join('');
    dots.querySelectorAll('[data-notice-page]').forEach((button) => button.addEventListener('click', () => {
      noticePage = Number(button.dataset.noticePage);
      updateNoticeBoard();
    }));
  }
  if (fromScroll !== true) viewport.scrollTo({
    left: step * noticePage,
    behavior: (fromScroll || matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'instant' : 'smooth'
  });
  if (dots) {
    dots.querySelectorAll('[data-notice-page]').forEach((button) => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.noticePage) === noticePage));
    });
  }
}

function changeNotice(offset) {
  noticePage = (noticePage + offset + noticePageCount()) % noticePageCount();
  updateNoticeBoard();
}


function enableGalleryGestures(gallery, move) {
    let start;
    gallery.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
    gallery.addEventListener('touchcancel', () => { start = null; });
    gallery.addEventListener('touchend', e => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(40, 1.5*Math.abs(dy))) move(dx < 0 ? 1 : -1);
    }, {passive:true});
    gallery.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        move(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
}

document.querySelector('[data-event-prev]')?.addEventListener('click', () => changeNotice(-1));
document.querySelector('[data-event-next]')?.addEventListener('click', () => changeNotice(1));
window.addEventListener('resize', updateNoticeBoard);
const viewport = document.querySelector('.notice-viewport');
if (viewport) {
  viewport.tabIndex = 0;
  viewport.setAttribute('role','region');
  viewport.setAttribute('aria-labelledby','events-title');
  viewport.addEventListener('scroll', () => updateNoticeBoard(true), {passive:true});
  viewport.addEventListener('keydown', e => {
    if (['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      changeNotice(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
}


updateNoticeBoard();
// CAIS-STEP-INSIDE-01 · portal entrance, scene panels and gallery
(function setupStepInside() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const portal = document.querySelector('[data-portal]');
  if (portal) {
    const openedKey = 'cais-portal-opened';
    let opened = false;
    try { opened = sessionStorage.getItem(openedKey) === '1'; } catch (error) { opened = false; }
    if (!opened && !reduced.matches) {
      portal.setAttribute('data-opening', '');
      window.setTimeout(() => portal.removeAttribute('data-opening'), 700);
      try { sessionStorage.setItem(openedKey, '1'); } catch (error) { /* session storage unavailable */ }
    }
    const photo = portal.querySelector('.portal-photo');
    if (photo) {
      photo.addEventListener('error', () => portal.classList.add('is-photo-failed'));
      if (photo.complete && photo.naturalWidth === 0) portal.classList.add('is-photo-failed');
    }
  }

  // Enter a scene from the dock: the scene heading receives focus once.
  document.querySelectorAll('.dock-card').forEach((card) => {
    card.addEventListener('click', () => {
      try { sessionStorage.setItem('cais-enter-scene', '1'); } catch (error) { /* ignore */ }
    });
  });
  const sceneHeading = document.querySelector('.scene-copy #scene-title');
  if (sceneHeading && document.body.dataset.page === 'tour') {
    let entered = false;
    try {
      entered = sessionStorage.getItem('cais-enter-scene') === '1';
      if (entered) sessionStorage.removeItem('cais-enter-scene');
    } catch (error) { entered = false; }
    if (entered) sceneHeading.focus({ preventScroll: true });
  }

  const panels = Array.from(document.querySelectorAll('.create-panel'));
  let activePanel = null;
  let opener = null;

  function setExpanded(panelId, value) {
    document.querySelectorAll('[data-panel-trigger="' + panelId + '"]').forEach((button) => {
      button.setAttribute('aria-expanded', String(value));
    });
  }

  function openPanel(panel, trigger) {
    if (!panel) return;
    if (activePanel && activePanel !== panel) closePanel(false);
    panel.hidden = false;
    panel.dataset.open = 'true';
    setExpanded(panel.id, true);
    activePanel = panel;
    opener = trigger || null;
    const heading = panel.querySelector('h2');
    const narrow = window.matchMedia('(max-width: 800px)');
    if (heading) {
      try { heading.focus({ preventScroll: narrow.matches }); } catch (error) { heading.focus(); }
    }
    if (narrow.matches) {
      // The mobile panel sits below the scene photo, so bring it to the top of
      // the viewport beneath the sticky header; the fixed visit bar stays clear
      // because the panel is tall and the page can scroll further.
      const header = document.querySelector('.site-header');
      const offset = (header ? header.getBoundingClientRect().height : 0) + 12;
      const top = panel.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    }
  }

  function closePanel(restoreFocus) {
    if (!activePanel) return;
    const panel = activePanel;
    panel.hidden = true;
    delete panel.dataset.open;
    setExpanded(panel.id, false);
    activePanel = null;
    if (restoreFocus !== false && opener && document.contains(opener)) {
      opener.focus({ preventScroll: true });
    }
    opener = null;
  }

  panels.forEach((panel) => {
    panel.querySelectorAll('[data-panel-close]').forEach((button) => {
      button.addEventListener('click', () => closePanel(true));
    });
    panel.addEventListener('click', (event) => {
      if (event.target === panel) closePanel(true);
    });
  });

  document.querySelectorAll('[data-panel-trigger]').forEach((button) => {
    button.addEventListener('click', () => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      if (!panel) return;
      if (!panel.hidden) { closePanel(true); return; }
      openPanel(panel, button);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activePanel) {
      event.preventDefault();
      closePanel(true);
    }
  });

  const gallery = document.querySelector('[data-scene-gallery]');
  if (gallery) {
    const images = [
      { src: '/lhw004-cais_website/static/assets/outdoor-friends.jpg', alt: 'Two CAIS children walking hand in hand outdoors', caption: 'Movement and friendship outdoors.' },
      { src: '/lhw004-cais_website/static/assets/children-outdoors.jpg', alt: 'CAIS children playing together in the school garden', caption: 'Playground and garden time.' },
      { src: '/lhw004-cais_website/static/assets/sea-learning.jpg', alt: 'CAIS children learning outdoors near the coast in Phuket', caption: 'Learning beyond the classroom.' },
    ];
    images.forEach(item => {
      const slot = item.src.split('/').pop().split('.')[0].replaceAll('-', '_');
      const override = document.querySelector('[data-slide="'+slot+'"]');
      if (override) Object.assign(item, {src:override.dataset.src,alt:override.dataset.alt,caption:override.dataset.alt});
    });
    let index = 0;
    enableGalleryGestures(gallery, step => gallery.querySelector(step > 0 ? '[data-gallery-next]' : '[data-gallery-prev]').click());
    const image = gallery.querySelector('[data-gallery-image]');
    const caption = gallery.querySelector('[data-gallery-caption]');
    const render = () => {
      const item = images[index];
      image.src = item.src;
      image.alt = item.alt;
      if (caption) caption.textContent = item.caption;
    };
    gallery.querySelector('[data-gallery-prev]')?.addEventListener('click', () => { index = (index - 1 + images.length) % images.length; render(); });
    gallery.querySelector('[data-gallery-next]')?.addEventListener('click', () => { index = (index + 1) % images.length; render(); });
  }
}());

/* ===== Safe static preview interactions: day carousel, local email composer, explicit map load ===== */
(function setupPreviewRefinements() {
  // Day carousel: labelled, keyboard and touch operable, no autoplay.
  document.querySelectorAll('[data-day-carousel]').forEach((root) => {
    const slides = Array.from(root.querySelectorAll('[data-day-slide]'));
    const dots = Array.from(root.querySelectorAll('[data-day-dot]'));
    const status = root.querySelector('[data-day-status]');
    const region = root.querySelector('[data-day-region]');
    const prev = root.querySelector('[data-day-prev]');
    const next = root.querySelector('[data-day-next]');
    if (!slides.length || !region) return;

    let index = 0;
    const labelFor = (i) => {
      const label = slides[i].getAttribute('aria-label') || '';
      const match = label.match(/^\d+\s+of\s+\d+:\s*(.+)$/);
      return match ? match[1].trim() : label;
    };

    const render = (i, announce = true) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((slide, n) => { slide.hidden = n !== index; });
      dots.forEach((dot, n) => dot.setAttribute('aria-pressed', String(n === index)));
      if (status && announce) status.textContent = 'Moment ' + (index + 1) + ' of ' + slides.length + ': ' + labelFor(index);
    };

    slides.forEach((slide) => {
      const img = slide.querySelector('img');
      const fallback = slide.querySelector('[data-day-fallback]');
      if (!img || !fallback) return;
      const fail = () => { img.hidden = true; fallback.hidden = false; };
      img.addEventListener('error', fail);
      if (img.complete && img.naturalWidth === 0) fail();
    });

    prev?.addEventListener('click', () => render(index - 1));
    next?.addEventListener('click', () => render(index + 1));
    dots.forEach((dot, n) => dot.addEventListener('click', () => render(n)));

    region.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); render(index - 1); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); render(index + 1); }
      else if (event.key === 'Home') { event.preventDefault(); render(0); }
      else if (event.key === 'End') { event.preventDefault(); render(slides.length - 1); }
    });

    let touchStartX = null;
    let touchStartY = null;
    region.addEventListener('touchstart', (event) => {
      if (event.touches.length !== 1) { touchStartX = null; return; }
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });
    region.addEventListener('touchend', (event) => {
      if (touchStartX === null || event.changedTouches.length !== 1) return;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(dx) > Math.max(40, 1.5 * Math.abs(dy))) render(index + (dx < 0 ? 1 : -1));
    }, { passive: true });

    render(0, false);
  });

  // Local-only email composer: opens a mailto draft, stores nothing, never sends by itself.
  document.querySelectorAll('[data-composer]').forEach((form) => {
    const topics = Array.from(form.querySelectorAll('input[name="topic"]'));
    const dateWrap = form.querySelector('[data-visit-date]');
    const dateInput = form.querySelector('input[name="preferred-date"]');
    const message = form.querySelector('textarea[name="message"]');
    const note = form.querySelector('[data-composer-note]');
    if (!topics.length) return;

    const selectedTopic = () => (topics.find((input) => input.checked) || topics[0]).value;
    const syncDate = () => {
      const isVisit = selectedTopic() === 'School visit';
      if (dateWrap && dateInput) {
        dateWrap.hidden = !isVisit;
        dateInput.disabled = !isVisit;
      }
    };
    topics.forEach((input) => input.addEventListener('change', syncDate));
    syncDate();

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const topic = selectedTopic();
      const isVisit = topic === 'School visit';
      const subject = isVisit ? 'CAIS visit request' : 'CAIS enquiry';
      const lines = ['Hello CAIS Admissions,', '', isVisit ? 'I would like to request a school visit.' : 'I would like to make an enquiry.'];
      if (isVisit && dateInput && dateInput.value) lines.push('', 'Preferred visit date: ' + dateInput.value);
      if (message && message.value.trim()) lines.push('', message.value.trim());
      lines.push('', 'Thank you.');
      const mailto = 'mailto:celestiaandaman11@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      if (note) note.textContent = 'Opening your email app with the draft. Nothing has been sent yet — please review and send it there.';
      window.location.href = mailto;
    });
  });

  // Map loads only after an explicit click on its button.
  document.querySelectorAll('[data-map-loader]').forEach((loader) => {
    const button = loader.querySelector('[data-map-load]');
    const host = loader.querySelector('[data-map-host]');
    const placeholder = loader.querySelector('[data-map-placeholder]');
    const cover = loader.querySelector('.map-cover');
    if (!button || !host) return;
    button.addEventListener('click', () => {
      if (host.querySelector('iframe')) return;
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Celestia Andaman International School Thalang Phuket') + '&output=embed';
      iframe.title = 'Map showing Celestia Andaman International School in Thalang, Phuket';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      host.appendChild(iframe);
      host.hidden = false;
      if (cover) cover.hidden = true;
      button.disabled = true;
      button.textContent = 'Map requested';
      if (placeholder) placeholder.textContent = 'Map requested. If it does not appear, use Get directions below.';
    });
  });
}());
