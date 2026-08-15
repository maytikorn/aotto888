document.addEventListener('DOMContentLoaded', function () {

  function initSliders() {
    var sliders = document.querySelectorAll('.has_slide');

    sliders.forEach(function (slider) {
      var track = slider.querySelector('.frame_product');
      if (!track) return;

      if (slider.parentElement && slider.parentElement.classList.contains('slider-wrap')) return;

      var wrapper = document.createElement('div');
      wrapper.className = 'slider-wrap';
      slider.parentNode.insertBefore(wrapper, slider);
      wrapper.appendChild(slider);

      var prevBtn = document.createElement('button');
      prevBtn.className = 'slide-btn slide-btn-prev';
      prevBtn.setAttribute('aria-label', 'เลื่อนไปทางซ้าย');
      prevBtn.type = 'button';
      prevBtn.innerHTML = '&#10094;';

      var nextBtn = document.createElement('button');
      nextBtn.className = 'slide-btn slide-btn-next';
      nextBtn.setAttribute('aria-label', 'เลื่อนไปทางขวา');
      nextBtn.type = 'button';
      nextBtn.innerHTML = '&#10095;';

      wrapper.appendChild(prevBtn);
      wrapper.appendChild(nextBtn);

      function scrollAmount() {
        var firstCard = track.querySelector('.frame_img_product');
        var cardWidth = firstCard ? firstCard.offsetWidth : 250;
        var gap = 15;
        return (cardWidth + gap) * 2; // move ~2 cards per click
      }

      function updateButtons() {
        var maxScroll = slider.scrollWidth - slider.clientWidth;
        prevBtn.disabled = slider.scrollLeft <= 5;
        nextBtn.disabled = slider.scrollLeft >= maxScroll - 5;
      }

      prevBtn.addEventListener('click', function () {
        slider.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
      });

      nextBtn.addEventListener('click', function () {
        slider.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
      });

      slider.addEventListener('scroll', debounce(updateButtons, 100));
      window.addEventListener('resize', debounce(updateButtons, 150));

      updateButtons();
    });
  }

  function initImageFallback() {
    var placeholder =
      'data:image/svg+xml;charset=UTF-8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">' +
        '<rect width="100%" height="100%" fill="#2a2a2a"/>' +
        '<text x="50%" y="50%" fill="#888" font-size="16" font-family="sans-serif" ' +
        'text-anchor="middle" dominant-baseline="middle">ไม่พบรูปภาพ</text></svg>'
      );

    document.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('error', function onError() {
        img.removeEventListener('error', onError);
        img.src = placeholder;
        img.classList.add('img-error');
      });
    });
  }

  function initSearch() {
    var input = document.getElementById('searchInput');
    var sections = document.querySelectorAll('.product-section');
    var noResults = document.getElementById('noResults');
    if (!input) return;

    input.addEventListener('input', debounce(function () {
      var term = input.value.trim().toLowerCase();
      var visibleCount = 0;

      sections.forEach(function (section) {
        var category = (section.getAttribute('data-category') || '').toLowerCase();
        var heading = section.querySelector('.text_hea_product');
        var headingText = heading ? heading.textContent.toLowerCase() : '';
        var match = !term || category.indexOf(term) !== -1 || headingText.indexOf(term) !== -1;

        section.hidden = !match;
        var hr = section.nextElementSibling;
        if (hr && hr.classList.contains('solid')) {
          hr.hidden = !match;
        }
        if (match) visibleCount++;
      });

      if (noResults) noResults.hidden = visibleCount !== 0;
    }, 150));
  }


  function initMobileNav() {
    var toggle = document.getElementById('navToggle');
    var menu = document.getElementById('navMenu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function () {
      var isOpen = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });


    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function initScrollEffects() {
    var header = document.getElementById('siteHeader');
    var backToTop = document.getElementById('backToTop');

    window.addEventListener('scroll', debounce(function () {
      var scrolled = window.scrollY > 60;
      if (header) header.classList.toggle('header-scrolled', scrolled);
      if (backToTop) backToTop.classList.toggle('is-visible', window.scrollY > 400);
    }, 50));

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  function showToast(message) {
    var toast = document.getElementById('miniToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'miniToast';
      toast.className = 'mini-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 1800);
  }

  function initProductIcons() {
    var favorites = JSON.parse(localStorage.getItem('aott888_favorites') || '[]');

    document.querySelectorAll('.frame_img_product').forEach(function (card, index) {
      if (card.querySelector('.product-icons')) return;

      var img = card.querySelector('img');
      var label = img ? img.alt : 'สินค้า';
      var cardId = card.getAttribute('data-card-id') || ('card-' + index);
      card.setAttribute('data-card-id', cardId);

      var wrap = document.createElement('div');
      wrap.className = 'product-icons';

      var favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = 'icon-btn icon-fav';
      favBtn.setAttribute('aria-label', 'เพิ่ม ' + label + ' ในรายการโปรด');
      favBtn.title = 'รายการโปรด';
      favBtn.innerHTML = favorites.indexOf(cardId) !== -1 ? '&#9829;' : '&#9825;';
      if (favorites.indexOf(cardId) !== -1) favBtn.classList.add('is-active');

      favBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var isActive = favBtn.classList.toggle('is-active');
        favBtn.innerHTML = isActive ? '&#9829;' : '&#9825;';
        var current = JSON.parse(localStorage.getItem('aott888_favorites') || '[]');
        if (isActive) {
          if (current.indexOf(cardId) === -1) current.push(cardId);
          showToast('เพิ่มในรายการโปรดแล้ว');
        } else {
          current = current.filter(function (id) { return id !== cardId; });
          showToast('เอาออกจากรายการโปรดแล้ว');
        }
        localStorage.setItem('aott888_favorites', JSON.stringify(current));
      });

      var reviewBtn = document.createElement('button');
      reviewBtn.type = 'button';
      reviewBtn.className = 'icon-btn icon-review';
      reviewBtn.setAttribute('aria-label', 'ดูรีวิว ' + label);
      reviewBtn.title = 'รีวิว';
      reviewBtn.innerHTML = '&#9733;';

      reviewBtn.addEventListener('click', function (e) {
        e.preventDefault();
        showToast('เร็วๆ นี้: ระบบรีวิวสินค้า');
      });

      wrap.appendChild(favBtn);
      wrap.appendChild(reviewBtn);
      card.appendChild(wrap);
    });
  }

  function debounce(fn, wait) {
    var timer;
    return function () {
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(null, args); }, wait);
    };
  }

  [initSliders, initImageFallback, initSearch, initMobileNav, initScrollEffects, initProductIcons]
    .forEach(function (fn) {
      try { fn(); } catch (err) { console.error('เกิดข้อผิดพลาดใน ' + fn.name, err); }
    });
});