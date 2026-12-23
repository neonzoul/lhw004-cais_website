/*
 * Keyed gallery cards + accessible modal lightbox, dependency-free.
 * Adapted for CAIS-R4-PAGES-01 from the read-only front-r4 component experiment.
 * The component task's evidence was recorded after this integration began.
 *
 * Markup contract:
 *   [data-gallery]
 *     [data-gallery-grid]
 *       button[data-gallery-trigger][data-gallery-key="<key>"]
 *         [data-gallery-image], [data-gallery-image-fallback],
 *         [data-gallery-status], [data-gallery-title],
 *         [data-gallery-description], [data-gallery-action]
 *
 * Cards are always resolved by data-gallery-key against the current items
 * array. No card stores or uses a numeric gallery index.
 */
(function (global) {
  'use strict';

  var instanceCounter = 0;
  var FALLBACK_TITLE = 'Photo unavailable';
  var FALLBACK_DESCRIPTION = 'This gallery item is not available right now.';

  function normalizeItems(items) {
    if (!Array.isArray(items)) return [];
    return items
      .filter(function (item) { return item && typeof item === 'object'; })
      .map(function (item) {
        return {
          key: typeof item.key === 'string' ? item.key : '',
          title: typeof item.title === 'string' ? item.title : '',
          src: typeof item.src === 'string' ? item.src : '',
          alt: typeof item.alt === 'string' ? item.alt : '',
          description: typeof item.description === 'string' ? item.description : ''
        };
      });
  }

  function indexOfKey(items, key) {
    if (typeof key !== 'string' || !key) return -1;
    for (var i = 0; i < items.length; i += 1) {
      if (items[i].key === key) return i;
    }
    return -1;
  }

  function createLightbox(uid, root) {
    var wrap = document.createElement('div');
    wrap.className = 'gallery-lightbox';
    wrap.setAttribute('data-gallery-lightbox', '');
    wrap.hidden = true;
    wrap.innerHTML = [
      '<div class="gallery-lightbox__backdrop" data-lightbox-backdrop></div>',
      '<section class="gallery-lightbox__panel" role="dialog" aria-modal="true"',
      '  aria-labelledby="cais-lightbox-title-' + uid + '"',
      '  aria-describedby="cais-lightbox-desc-' + uid + '"',
      '  tabindex="-1" data-lightbox-panel>',
      '  <div class="gallery-lightbox__top">',
      '    <p class="gallery-lightbox__counter" data-lightbox-counter aria-live="polite" aria-atomic="true"></p>',
      '    <button class="icon-button gallery-lightbox__close" type="button" data-lightbox-close aria-label="Close gallery">',
      '      <span aria-hidden="true">&#215;</span>',
      '    </button>',
      '  </div>',
      '  <figure class="gallery-lightbox__figure" data-lightbox-figure>',
      '    <img class="gallery-lightbox__image" data-lightbox-image alt="" width="800" height="500" decoding="async">',
      '    <div class="gallery-lightbox__fallback" data-lightbox-fallback role="img" hidden>',
      '      <span class="gallery-lightbox__fallback-mark" aria-hidden="true">!</span>',
      '      <span class="gallery-lightbox__fallback-title" data-lightbox-fallback-title>Photo unavailable</span>',
      '      <span class="gallery-lightbox__fallback-alt" data-lightbox-fallback-alt></span>',
      '    </div>',
      '  </figure>',
      '  <div class="gallery-lightbox__details">',
      '    <p class="gallery-lightbox__eyebrow">'+ (root.classList.contains('proof-gallery') ? 'Around campus' : 'School life') +'</p>',
      '    <h2 class="gallery-lightbox__title" id="cais-lightbox-title-' + uid + '" data-lightbox-title></h2>',
      '    <p class="gallery-lightbox__desc" id="cais-lightbox-desc-' + uid + '" data-lightbox-description></p>',
      '    <div class="gallery-lightbox__nav" role="group" aria-label="Gallery navigation">',
      '      <button class="lightbox-nav-button" type="button" data-lightbox-prev aria-label="Previous photo">',
      '        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
      '      </button>',
      '      <button class="lightbox-nav-button" type="button" data-lightbox-next aria-label="Next photo">',
      '        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
      '      </button>',
      '    </div>',
      '  </div>',
      '</section>'
    ].join('\n');
    return wrap;
  }

  function initGallery(root, options) {
    if (!root) return null;
    if (root.__caisGallery) return root.__caisGallery;

    options = options || {};
    var grid = root.querySelector('[data-gallery-grid]') || root;
    var initial = options.items || (global.CAIS_GALLERY_DATA && global.CAIS_GALLERY_DATA.items) || [];
    var items = normalizeItems(initial);
    var cards = [];
    var cardTokens = new WeakMap();

    instanceCounter += 1;
    var uid = String(instanceCounter);
    var lightbox = createLightbox(uid, root);
    document.body.appendChild(lightbox);

    var panel = lightbox.querySelector('[data-lightbox-panel]');
    var figure = lightbox.querySelector('[data-lightbox-figure]');
    var closeButton = lightbox.querySelector('[data-lightbox-close]');
    var prevButton = lightbox.querySelector('[data-lightbox-prev]');
    var nextButton = lightbox.querySelector('[data-lightbox-next]');
    var image = lightbox.querySelector('[data-lightbox-image]');
    var fallback = lightbox.querySelector('[data-lightbox-fallback]');
    var fallbackAlt = lightbox.querySelector('[data-lightbox-fallback-alt]');
    var counter = lightbox.querySelector('[data-lightbox-counter]');
    var title = lightbox.querySelector('[data-lightbox-title]');
    var description = lightbox.querySelector('[data-lightbox-description]');

    // Put the controls within thumb reach, independent of caption length.
    figure.after(panel.querySelector('.gallery-lightbox__nav'));

    var isOpen = false;
    var currentIndex = -1;
    var currentKey = null;
    var savedFocus = null;
    var imageToken = 0;
    var inerted = [];

    function setBackgroundInert(enabled) {
      if (enabled) {
        Array.prototype.forEach.call(document.body.children, function (element) {
          if (element === lightbox) return;
          if (/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT)$/.test(element.tagName)) return;
          if (element.inert) return;
          inerted.push({
            element: element,
            ariaHidden: element.getAttribute('aria-hidden')
          });
          element.inert = true;
          element.setAttribute('aria-hidden', 'true');
        });
      } else {
        inerted.forEach(function (entry) {
          entry.element.inert = false;
          if (entry.ariaHidden === null) entry.element.removeAttribute('aria-hidden');
          else entry.element.setAttribute('aria-hidden', entry.ariaHidden);
        });
        inerted = [];
      }
    }

    function showImageFallback(token, altText) {
      if (token !== imageToken) return;
      var safeAlt = altText && altText.trim() ? altText.trim() : 'No alternative text was provided.';
      image.hidden = true;
      fallback.hidden = false;
      fallback.setAttribute('aria-label', 'Photo unavailable. ' + safeAlt);
      fallbackAlt.textContent = safeAlt;
      figure.setAttribute('data-image-state', 'fallback');
    }

    function showImageLoaded(token) {
      if (token !== imageToken) return;
      fallback.hidden = true;
      image.hidden = false;
      figure.setAttribute('data-image-state', 'loaded');
    }

    function showItem(index) {
      var count = items.length;
      if (!count) return;
      currentIndex = ((index % count) + count) % count;
      var item = items[currentIndex];
      currentKey = item.key;

      var token = (imageToken += 1);
      counter.textContent = (currentIndex + 1) + ' / ' + count;
      title.textContent = item.title || 'Untitled photo';
      description.textContent = item.description || '';
      image.alt = item.alt || '';

      // Keep a coherent accessible fallback while the next asset resolves.
      image.hidden = true;
      fallback.hidden = true;
      figure.setAttribute('data-image-state', 'loading');
      fallbackAlt.textContent = item.alt || 'No alternative text was provided.';
      image.onload = null;
      image.onerror = null;
      image.removeAttribute('src');

      var source = typeof item.src === 'string' ? item.src.trim() : '';
      if (!source) {
        showImageFallback(token, item.alt);
        return;
      }

      image.onload = function () {
        if (token !== imageToken) return;
        image.onload = null;
        image.onerror = null;
        showImageLoaded(token);
      };
      image.onerror = function () {
        if (token !== imageToken) return;
        image.onload = null;
        image.onerror = null;
        showImageFallback(token, item.alt);
      };
      // Load and error events are queued by the browser even for cached assets.
      // Waiting for them avoids treating a previous image's complete state as
      // success for the newly selected source.
      image.src = source;
    }

    var swipeStart;
    figure.addEventListener('touchstart', function (event) {
      swipeStart = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive: true});
    figure.addEventListener('touchcancel', function () { swipeStart = null; });
    figure.addEventListener('touchend', function (event) {
      if (!swipeStart || !event.changedTouches.length) return;
      var dx = event.changedTouches[0].clientX - swipeStart.clientX;
      var dy = event.changedTouches[0].clientY - swipeStart.clientY;
      swipeStart = null;
      if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
    }, {passive: true});

    function step(delta) {
      if (!items.length) return;
      showItem(currentIndex + delta);
    }

    function getFocusable() {
      return [prevButton, nextButton, closeButton].filter(function (element) {
        return !element.disabled && !element.hidden && element.getClientRects().length > 0;
      });
    }

    function trapFocus(event) {
      var focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        panel.focus();
        return;
      }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      var active = document.activeElement;

      if (active===panel || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function onKeydown(event) {
      if (!isOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
      } else if (event.key === 'Tab') {
        trapFocus(event);
      }
    }

    function openFromCard(key, trigger) {
      var index = indexOfKey(items, key);
      if (index < 0) return;
      savedFocus = trigger || document.activeElement;
      currentKey = key;
      isOpen = true;
      root.classList.add('has-open-lightbox');
      document.documentElement.classList.add('gallery-modal-open');
      setBackgroundInert(true);
      lightbox.hidden = false;
      showItem(index);
      panel.scrollTop = 0;
      if (trigger && trigger.matches(':focus-visible')) closeButton.focus({ preventScroll: true });
      else panel.focus({ preventScroll: true });
    }

    function closeLightbox(restoreFocus) {
      if (!isOpen) return;
      isOpen = false;
      imageToken += 1;
      image.onload = null;
      image.onerror = null;
      lightbox.hidden = true;
      setBackgroundInert(false);
      root.classList.remove('has-open-lightbox');
      document.documentElement.classList.remove('gallery-modal-open');

      var target = savedFocus;
      savedFocus = null;
      if (restoreFocus !== false && target && target.isConnected && !target.disabled) {
        target.focus({ preventScroll: true });
      }
    }

    function showCardFallback(card, token, item, imageEl, fallbackEl) {
      if (cardTokens.get(card) !== token) return;
      imageEl.hidden = true;
      fallbackEl.hidden = false;
      fallbackEl.setAttribute('aria-label', 'Photo unavailable. ' + (item.alt || 'No alternative text was provided.'));
      if (card.dataset.galleryState !== 'missing') card.dataset.galleryState = 'image-fallback';
    }

    function bindCard(card) {
      var key = card.getAttribute('data-gallery-key') || '';
      var index = indexOfKey(items, key);

      var imageEl = card.querySelector('[data-gallery-image]');
      var fallbackEl = card.querySelector('[data-gallery-image-fallback]');
      var statusEl = card.querySelector('[data-gallery-status]');
      var titleEl = card.querySelector('[data-gallery-title]');
      var descEl = card.querySelector('[data-gallery-description]');
      var actionEl = card.querySelector('[data-gallery-action]');
      if (!titleEl || !descEl || !imageEl || !fallbackEl) return;

      var token = (cardTokens.get(card) || 0) + 1;
      cardTokens.set(card, token);
      imageEl.onload = null;
      imageEl.onerror = null;


      if (index < 0) {
        card.disabled = true;
        card.classList.add('is-missing');
        card.setAttribute('aria-disabled', 'true');
        card.removeAttribute('aria-haspopup');
        card.dataset.galleryState = 'missing';
        imageEl.hidden = true;
        imageEl.alt = '';
        fallbackEl.hidden = true;
        if (titleEl) titleEl.textContent = FALLBACK_TITLE;
        descEl.textContent = FALLBACK_DESCRIPTION;
        if (actionEl) actionEl.textContent = 'Unavailable';
        if (statusEl) statusEl.textContent = 'Missing item';
        return;
      }

      var item = items[index];
      card.disabled = false;
      card.classList.remove('is-missing');
      card.removeAttribute('aria-disabled');
      card.setAttribute('aria-haspopup', 'dialog');
      card.dataset.galleryState = 'loading';
      titleEl.textContent = item.title || 'Untitled photo';
      descEl.textContent = item.description || '';
      if (actionEl) actionEl.textContent = 'View photo';
      if (statusEl) statusEl.textContent = statusEl.getAttribute('data-default-label') || 'School life';
      imageEl.alt = item.alt || '';
      imageEl.hidden = false;
      fallbackEl.hidden = true;

      var source = typeof item.src === 'string' ? item.src.trim() : '';
      if (!source) {
        showCardFallback(card, token, item, imageEl, fallbackEl);
        return;
      }

      imageEl.onload = function () {
        if (cardTokens.get(card) !== token) return;
        imageEl.onload = null;
        imageEl.onerror = null;
        imageEl.hidden = false;
        fallbackEl.hidden = true;
        if (card.dataset.galleryState !== 'missing') card.dataset.galleryState = 'ready';
      };
      imageEl.onerror = function () {
        if (cardTokens.get(card) !== token) return;
        imageEl.onload = null;
        imageEl.onerror = null;
        showCardFallback(card, token, item, imageEl, fallbackEl);
      };
      // Load and error events fire for cached assets too; see showItem above.
      if (imageEl.getAttribute('src') !== source) imageEl.src = source;
      else if (imageEl.complete) {
        if (imageEl.naturalWidth) imageEl.onload();
        else imageEl.onerror();
      }
    }

    function refreshCards() {
      cards = Array.prototype.slice.call(root.querySelectorAll('[data-gallery-trigger]'));
      cards.forEach(bindCard);
    }

    function setItems(nextItems) {
      items = normalizeItems(nextItems);
      refreshCards();
      if (isOpen) {
        var index = indexOfKey(items, currentKey);
        if (index < 0) closeLightbox();
        else showItem(index);
      }
    }

    function onCardActivate(event) {
      var card = event.target && event.target.closest ? event.target.closest('[data-gallery-trigger]') : null;
      if (!card || !root.contains(card)) return;
      if (card.disabled) return;
      var key = card.getAttribute('data-gallery-key') || '';
      if (indexOfKey(items, key) < 0) return;
      openFromCard(key, card);
    }

    grid.addEventListener('click', onCardActivate);
    closeButton.addEventListener('click', function () { closeLightbox(); });
    prevButton.addEventListener('click', function () { step(-1); });
    nextButton.addEventListener('click', function () { step(1); });
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox || event.target.hasAttribute('data-lightbox-backdrop')) {
        closeLightbox();
      }
    });
    document.addEventListener('keydown', onKeydown);

    refreshCards();

    var api = {
      root: root,
      lightbox: lightbox,
      getItems: function () {
        return items.map(function (item) { return Object.assign({}, item); });
      },
      setItems: setItems,
      openByKey: function (key, trigger) {
        if (indexOfKey(items, key) < 0) return false;
        openFromCard(key, trigger || null);
        return true;
      },
      close: function () { closeLightbox(); },
      isOpen: function () { return isOpen; }
    };
    var allPhotos = api.getItems();
    root.querySelectorAll('[data-filter]').forEach(function (filter) {
      filter.addEventListener('click', function () {
        root.querySelectorAll('[data-filter]').forEach(function (b) {
          b.setAttribute('aria-pressed',String(b===filter));
        });
        var keys = [];
        cards.forEach(function(card) {
          card.hidden=filter.dataset.filter!=='All' && card.dataset.topic!==filter.dataset.filter;
          if(!card.hidden) keys.push(card.dataset.galleryKey);
        });
        items=allPhotos.filter(function(photo){return keys.includes(photo.key)});
      });
    });
    root.__caisGallery = api;
    return api;
  }

  function initAll(options) {
    return Array.prototype.map.call(
      document.querySelectorAll('[data-gallery]'),
      function (root) {
        if (options) return initGallery(root, options);
        var data = (global.CAIS_GALLERY_DATA || {}).items || [];
        var photos = Array.from(root.querySelectorAll('[data-gallery-trigger]'), function (card) {
          var item = data.find(function (photo) { return photo.key === card.dataset.galleryKey; });
          var img = card.querySelector('[data-gallery-image]');
          if (item && img && img.getAttribute('src') && img.getAttribute('src').startsWith('/media/library/')) {
            return Object.assign({},item,{src:img.getAttribute('src'),alt:img.alt});
          }
          return item;
        }).filter(Boolean);
        return initGallery(root, {items: photos});
      }
    ).filter(Boolean);
  }

  global.CAISGallery = {
    initGallery: initGallery,
    initAll: initAll,
    instances: []
  };

  function boot() {
    global.CAISGallery.instances = initAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
