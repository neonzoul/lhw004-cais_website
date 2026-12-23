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
    card.addEventListener('click', (event) => {
      if (event.detail) return;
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
    if(!narrow.matches && trigger){
      const rect=trigger.getBoundingClientRect(),canvas=panel.offsetParent.getBoundingClientRect();
      const maxTop=Math.min(canvas.bottom,innerHeight)-panel.offsetHeight-12;
      const minTop=Math.max(canvas.top+12,94);
      const above=rect.top-12-panel.offsetHeight;
      const top=above>=minTop?above:rect.bottom+12;
      panel.style.top=(Math.max(minTop,Math.min(top,maxTop))-canvas.top)+'px';
      panel.style.left=Math.max(12,Math.min(rect.left+rect.width/2-canvas.left-panel.offsetWidth/2,canvas.width-panel.offsetWidth-12))+'px';
    } else {
      panel.style.top=''; panel.style.left='';
    }
    if(heading) heading.focus({preventScroll:true});
    if (narrow.matches) {
      // The mobile panel sits below the scene photo, so bring it to the top of
      // the viewport beneath the sticky header; the fixed visit bar stays clear
      // because the panel is tall and the page can scroll further.
      const header = document.querySelector('.site-header');
      const offset = (header ? header.getBoundingClientRect().height : 0) + 12;
      const top = (trigger || panel).getBoundingClientRect().top + window.pageYOffset - offset;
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
    const image = gallery.querySelector('[data-gallery-image]');
    const caption = gallery.querySelector('[data-gallery-caption]');
    const count = gallery.querySelector('.out-count');
    const base = '/lhw004-cais_website/static/assets/';
    const images = [
      [image.getAttribute('src'),image.alt,caption.textContent,'50% 32%'],
      [base+'edit/out-785154649.webp','A child running between cones while friends wait','Taking turns on the obstacle course.','50% 35%'],
      [base+'edit/out-788601541.webp','A child crawling through a colourful tunnel','Finding a way through the tunnel.','50% 48%'],
      [base+'edit/out-784018776.webp','A child examining the ground with a magnifying glass','A closer look at the ground beneath the trees.','50% 51%'],
      [base+'drive/profile-outdoor-play.webp','Two children playing with bubbles on the lawn','Chasing bubbles across the grass.','50% 45%'],
      [base+'edit/out-786493008.webp','Two children looking at a discovery in the sand','Sharing a discovery on the beach.','50% 45%'],
      [base+'sea-learning.jpg','Children standing with adults at the water’s edge','Watching the waves together.','50% 52%']
    ];
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let index=0,request=0;
    function show(step){
      const token=++request;
      index=(index+step+images.length)%images.length;
      const [src,alt,text,point]=images[index];
      const fresh=new Image();
      fresh.onload=()=>{
        if(token!==request)return;
        image.src=src; image.alt=alt;image.style.objectPosition=point;
        caption.textContent=text;count.textContent=(index+1)+' / '+images.length;
        if(!reduced.matches)image.animate([{opacity:.55,transform:'translateX('+(step*12)+'px)'},{opacity:1,transform:'none'}],{duration:315,easing:'cubic-bezier(.2,.7,.3,1)'});
      };
      fresh.onerror=()=>{if(token===request)caption.textContent='Photo unavailable. Try another photo.'};
      fresh.src=src;
    }
    enableGalleryGestures(gallery,show);
    gallery.querySelector('[data-gallery-prev]').onclick=()=>show(-1);
    gallery.querySelector('[data-gallery-next]').onclick=()=>show(1);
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
      button.hidden = true;
      const directions = loader.parentElement.querySelector('.directions-link');
      if (directions) directions.hidden = false;
      iframe.focus({preventScroll:true});
      if (placeholder) placeholder.textContent = 'Map requested. If it does not appear, use Get directions below.';
    });
  });
}());

(() => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const film = document.querySelector('.photo-film video');
 if (film) {
   const button = document.querySelector('.film-play');
   let paused = false;
   const play = () => film.play().catch(()=>{button.textContent='Play film'});
   film.addEventListener('play',()=>button.textContent='Pause film');
   film.addEventListener('pause',()=>button.textContent='Play film');
   button.onclick=()=>{paused=!film.paused; if(paused) film.pause();else play()};
   film.muted=true;
   new IntersectionObserver(([e])=>{
     if (!e.isIntersecting) film.pause();
     else if(!paused&&!reduced.matches)play();
   },{threshold:0.2}).observe(film);
   reduced.addEventListener('change',()=>{if(reduced.matches)film.pause()});
 }
 document.querySelectorAll('.home-gallery--rail,.announcement-grid,.tradition-slides').forEach(rail=>{
   const cards=Array.from(rail.children);
   if(cards.length<2)return;
   const bar=document.createElement('div');
   const label=rail.classList.contains('school-events')?'event photo':rail.classList.contains('announcement-grid')?'update':rail.classList.contains('tradition-slides')?'tradition photo':'campus photo';
   const icon=d=>'<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
   bar.className='rail-tools';
   bar.innerHTML='<button type="button" aria-label="Previous '+label+'">'+icon('M15 5l-7 7 7 7')+'</button><span></span><button type="button" aria-label="Next '+label+'">'+icon('M9 5l7 7-7 7')+'</button>';
   bar.setAttribute('role','group');bar.setAttribute('aria-label','Browse '+label+'s');
   rail.after(bar);
   const [back,next]=bar.querySelectorAll('button');
   // Use actual snap positions. The final card may need less travel.
   let stops=[],frame=0,target=null,drag=null,block=false;
   const measure=()=>{
     const max=rail.scrollWidth-rail.clientWidth;
     const x=cards[0].getBoundingClientRect().left;
     stops=[0];
     for(const card of cards.slice(1)){
       const pos=Math.min(max,card.getBoundingClientRect().left-x);
       if(pos-stops.at(-1)>2)stops.push(pos);
     }
     bar.hidden=stops.length<2;
   };
   const nearest=x=>stops.reduce((best,pos,i)=>Math.abs(pos-x)<Math.abs(stops[best]-x)?i:best,0);
   const status=bar.querySelector('span');
   status.setAttribute('aria-live','polite');
   function update(){
     const i=target??nearest(rail.scrollLeft);
     back.disabled=i===0;next.disabled=i===stops.length-1;
     const text=(i+1)+' / '+stops.length;
     if(status.textContent!==text)status.textContent=text;
   }
   function stop(){
     cancelAnimationFrame(frame);frame=0;target=null;rail.classList.remove('gliding');
   }
   function go(i){
     stop();target=Math.max(0,Math.min(i,stops.length-1));
     const from=rail.scrollLeft,to=stops[target],delta=to-from;
     const duration=reduced.matches?0:Math.min(480,260+Math.abs(delta)*.35);
     const start=performance.now();
     rail.classList.add('gliding');update();
     function tick(now){
       const t=duration?Math.max(0,Math.min(1,(now-start)/duration)):1;
       rail.scrollLeft=from+delta*(1-Math.pow(1-t,3));
       if(t<1)frame=requestAnimationFrame(tick);
       else{stop();update()}
     }
     tick(start);
   }
   const move=d=>go((target??nearest(rail.scrollLeft))+d);
   back.onclick=()=>move(-1);next.onclick=()=>move(1);
   measure();update();
   new ResizeObserver(()=>{stop();measure();update()}).observe(rail);
   rail.addEventListener('scroll',update,{passive:true});
   rail.addEventListener('wheel',()=>{if(frame)stop()},{passive:true});
   rail.tabIndex=0;
   rail.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}});
   rail.addEventListener('dragstart',e=>e.preventDefault());
   rail.addEventListener('pointerdown',e=>{
     block=false;if(frame)stop();if(e.pointerType!=='mouse'||e.button!==0)return;
     drag={x:e.clientX,left:rail.scrollLeft};
   });
   rail.addEventListener('pointermove',e=>{
     if(!drag||!(e.buttons&1))return;
     const dx=drag.x-e.clientX;
     if(!block&&Math.abs(dx)<6)return;
     if(!block){rail.setPointerCapture(e.pointerId);rail.classList.add('dragging');block=true}
     rail.scrollLeft=drag.left+dx;
   });
   function end(e){
     if(!drag)return;
     if(block){
       const dx=drag.x-e.clientX,origin=nearest(drag.left);
       const destination=Math.abs(dx)<25?origin:dx>0?Math.max(origin+1,nearest(rail.scrollLeft)):Math.min(origin-1,nearest(rail.scrollLeft));
       rail.classList.add('gliding');rail.classList.remove('dragging');go(destination);
     }drag=null;
   }
   window.addEventListener('pointerup',end);
   rail.addEventListener('pointercancel',()=>{drag=null;rail.classList.remove('dragging')});
   rail.addEventListener('click',e=>{if(block&&e.detail){e.preventDefault();e.stopImmediatePropagation();block=false}},true);
 });
})();

// Keep classroom details adjacent to their controls on compact screens.
(() => {
  const canvas=document.querySelector('.scene-canvas');
  const actions=document.querySelector('.scene-inline-actions');
  if(canvas && actions){
    const panels=Array.from(canvas.querySelectorAll('.create-panel'));
    const narrow=matchMedia('(max-width:800px)');
    const place=()=>{
      for (const panel of panels) {
        panel.hidden=true;panel.style.top='';panel.style.left='';
        (narrow.matches?actions.parentNode:canvas).append(panel);
      }
      document.querySelectorAll('[data-panel-trigger]').forEach(b=>b.setAttribute('aria-expanded','false'));
    };
    narrow.addEventListener('change',place);place();
  }
  document.querySelectorAll('a[href$="#visit"]').forEach(a=>a.addEventListener('click',()=>{
    const input=document.querySelector('input[name="topic"][value="School visit"]');
    if(input){input.checked=true;input.dispatchEvent(new Event('change'))}
  }));
})();
