/* =========================================================
   피움에듀컴퍼니 — 화면 전환 · 게시판 · 갤러리 · 문의
   ========================================================= */
(function () {
  'use strict';

  document.documentElement.classList.remove('no-js');

  var VIEWS = ['home', 'programs', 'news', 'gallery'];
  var SECTION_VIEW = {
    about: 'home', instructor: 'home', shop: 'home', group: 'home', books: 'home', b2b: 'home', contact: 'home',
    programs: 'programs', cert: 'programs',
    news: 'news',
    gallery: 'gallery', visit: 'gallery'
  };
  var TITLES = {
    home: '피움에듀컴퍼니 | 꽃과 식물로 사람을 만나는 원예·플로리스트 전문 출강',
    programs: '프로그램 | 피움에듀컴퍼니 원예·플로리스트 출강',
    news: '정보·소식 | 피움에듀컴퍼니',
    gallery: '현장 갤러리 · 오시는 길 | 피움에듀컴퍼니'
  };

  var topbar = document.querySelector('.topbar');

  /* ---------- 화면 전환 ---------- */
  function route() {
    var hash = (location.hash || '').replace(/^#/, '');
    var view = 'home';
    var target = null;

    if (VIEWS.indexOf(hash) > -1) {
      view = hash;
    } else if (SECTION_VIEW[hash]) {
      view = SECTION_VIEW[hash];
      target = hash;
    }

    VIEWS.forEach(function (v) {
      var el = document.getElementById('view-' + v);
      if (el) el.hidden = (v !== view);
    });

    document.querySelectorAll('.tabbar a').forEach(function (a) {
      if (a.getAttribute('data-tab') === view) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('.topnav a').forEach(function (a) {
      if (a.getAttribute('data-nav') === view) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    document.title = TITLES[view] || TITLES.home;

    if (target) {
      var el2 = document.getElementById(target);
      if (el2) {
        requestAnimationFrame(function () {
          var offset = (topbar ? topbar.offsetHeight : 0) + 8;
          var top = el2.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  window.addEventListener('hashchange', route);
  route();

  /* ---------- 홈 카드 → 프로그램 카테고리 ---------- */
  document.querySelectorAll('[data-goto-cat]').forEach(function (link) {
    link.addEventListener('click', function () {
      var cat = link.getAttribute('data-goto-cat');
      var tab = document.querySelector('.tabs .tab[data-cat="' + cat + '"]');
      if (tab) setTimeout(function () { tab.click(); }, 60);
    });
  });

  /* ---------- 프로그램 탭 ---------- */
  var tabs = document.querySelectorAll('.tabs .tab');
  var cards = document.querySelectorAll('#programGrid .program-card');

  function filterPrograms(cat) {
    tabs.forEach(function (t) {
      t.setAttribute('aria-selected', String(t.getAttribute('data-cat') === cat));
    });
    cards.forEach(function (c) {
      c.hidden = !(cat === 'all' || c.getAttribute('data-cat') === cat);
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      filterPrograms(tab.getAttribute('data-cat'));
    });
  });

  /* ---------- 소식 게시판 ---------- */
  var postGrid = document.getElementById('postGrid');
  var homePosts = document.getElementById('homePosts');
  var filterBox = document.getElementById('postFilters');
  var allPosts = [];

  var BADGE_CLASS = {
    '오늘의 뉴스': 'news', '꽃·원예 정보': 'info',
    '계절 행사': 'season',
    '공지': 'notice',
    '수업 소식': ''
  };

  function isExternal(url) {
    return /^https?:\/\//.test(url || '');
  }

  function postCard(p) {
    var a = document.createElement('article');
    a.className = 'post';
    a.setAttribute('data-type', p.type || '');

    var badge = BADGE_CLASS[p.type];
    var img = p.image || '';
    if (img && window.PIUM_IMG) {
      var key = img.replace(/^assets\/img\//, '');
      if (window.PIUM_IMG[key]) img = window.PIUM_IMG[key];
    }
    var link = p.link || '';
    var label = p.linkLabel || '자세히 보기';
    var href = link || '#contact';
    var targetAttr = isExternal(link) ? ' target="_blank" rel="noopener"' : '';

    a.innerHTML =
      '<div class="post-media">' +
        (img ? '<img src="' + img + '" alt="" loading="lazy">' : '') +
      '</div>' +
      '<div class="post-body">' +
        '<div class="post-top">' +
          '<span class="badge ' + (badge || '') + '">' + (p.type || '소식') + '</span>' +
          '<time datetime="' + (p.date || '') + '">' + (p.date || '').replace(/-/g, '. ') + '</time>' +
        '</div>' +
        '<h3>' + p.title + '</h3>' +
        '<p>' + (p.excerpt || '') + '</p>' +
        '<div class="post-foot">' +
          '<span class="src">' + (p.source || '피움에듀컴퍼니') + '</span>' +
          '<a class="go" href="' + href + '"' + targetAttr + '>' + label + ' →</a>' +
        '</div>' +
      '</div>';
    return a;
  }

  function renderPosts(list) {
    if (postGrid) {
      postGrid.innerHTML = '';
      if (!list.length) {
        postGrid.innerHTML = '<p class="post-empty">아직 올라온 글이 없습니다.</p>';
      } else {
        list.forEach(function (p) { postGrid.appendChild(postCard(p)); });
      }
    }
    if (homePosts) {
      homePosts.innerHTML = '';
      list.slice(0, 3).forEach(function (p) { homePosts.appendChild(postCard(p)); });
    }
  }

  function sortPosts(list) {
    return list.slice().sort(function (a, b) {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      return String(b.date).localeCompare(String(a.date));
    });
  }

  function setPosts(list) {
    allPosts = sortPosts(list);
    renderPosts(allPosts);
  }

  (function loadPosts() {
    var inline = window.PIUM_POSTS;
    if (inline && inline.posts) { setPosts(inline.posts); }

    if (!postGrid) return;
    fetch('data/posts.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('no posts'); return r.json(); })
      .then(function (data) { if (data && data.posts) setPosts(data.posts); })
      .catch(function () {
        if (!inline && postGrid) {
          postGrid.innerHTML = '<p class="post-empty">소식을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>';
        }
      });
  })();

  if (filterBox) {
    if (!filterBox.querySelector('.chip[data-type="오늘의 뉴스"]')) { var nc = document.createElement('button'); nc.className = 'chip'; nc.setAttribute('aria-pressed', 'false'); nc.setAttribute('data-type', '오늘의 뉴스'); nc.textContent = '오늘의 뉴스'; var sf = filterBox.querySelector('.chip[data-type="수업 소식"]'); filterBox.insertBefore(nc, sf || filterBox.firstChild); } filterBox.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      var type = chip.getAttribute('data-type');
      filterBox.querySelectorAll('.chip').forEach(function (c) {
        c.setAttribute('aria-pressed', String(c === chip));
      });
      renderPosts(type === 'all' ? allPosts : allPosts.filter(function (p) { return p.type === type; }));
    });
  }

  /* ---------- 갤러리 라이트박스 ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var closeBtn = document.getElementById('lightboxClose');

  function openLightbox(full, caption, alt) {
    if (!lightbox) return;
    lightboxImg.src = full;
    lightboxImg.alt = alt || caption || '';
    lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
  }

  document.querySelectorAll('#galleryGrid button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var img = btn.querySelector('img');
      openLightbox(btn.getAttribute('data-full'), btn.getAttribute('data-caption'), img ? img.alt : '');
    });
  });
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (lightbox) lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
  });

  /* ---------- 빠른 문의 (문자 보내기) ---------- */
  var form = document.getElementById('quickInquiry');
  var preview = document.getElementById('smsPreview');
  var copyBtn = document.getElementById('copyBtn');

  function buildMessage() {
    if (!form) return '';
    var v = function (id) { var el = document.getElementById(id); return el && el.value ? el.value.trim() : ''; };
    var lines = [
      '[피움에듀컴퍼니 출강 문의]',
      '· 기관/이름: ' + (v('qOrg') || '-'),
      '· 연락처: ' + (v('qPhone') || '-'),
      '· 희망 프로그램: ' + (v('qProgram') || '-'),
      '· 희망 일정: ' + (v('qDate') || '-'),
      '· 예상 인원: ' + (v('qPeople') || '-'),
      '· 문의 내용: ' + (v('qMemo') || '-')
    ];
    return lines.join('\n');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = buildMessage();
      if (preview) {
        preview.textContent = msg;
        preview.classList.add('show');
      }
      var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      var href = 'sms:01026489279' + (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(msg);
      window.location.href = href;
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var msg = buildMessage();
      var done = function () {
        copyBtn.textContent = '복사했어요';
        setTimeout(function () { copyBtn.textContent = '내용 복사'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(done, function () {});
      } else {
        var ta = document.createElement('textarea');
        ta.value = msg;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (err) {}
        document.body.removeChild(ta);
      }
      if (preview) { preview.textContent = msg; preview.classList.add('show'); }
    });
  }

  /* ---------- 도서 구매 신청 모달 ---------- */
  var orderModal = document.getElementById('bookOrder');
  var orderForm = document.getElementById('bookOrderForm');
  var orderPreview = document.getElementById('bookOrderPreview');
  var orderCloseBtn = document.getElementById('bookOrderClose');
  var orderMailBtn = document.getElementById('bookOrderMail');
  var orderCopyBtn = document.getElementById('bookOrderCopy');
  var BOOK_TEL = '01026489279';
  var BOOK_MAIL = 'ks1213@naver.com';
  var lastOrderOpener = null;

  function orderVal(id) {
    var el = document.getElementById(id);
    return el && el.value ? el.value.trim() : '';
  }

  function buildOrderMessage() {
    return [
      '[피움에듀컴퍼니 도서 구매 신청]',
      '· 도서: 『꽃을 사랑하는 방법』 100종 완간본',
      '· 신청 형태: ' + (orderVal('boType') || '전자책 PDF 19,800원'),
      '· 수량: ' + (orderVal('boQty') || '1') + '권',
      '· 이름: ' + (orderVal('boName') || '-'),
      '· 연락처: ' + (orderVal('boPhone') || '-'),
      '· 이메일: ' + (orderVal('boEmail') || '-'),
      '· 받으실 시기: ' + (orderVal('boDate') || '-'),
      '· 남기실 말씀: ' + (orderVal('boMemo') || '-')
    ].join('\n');
  }

  function showOrderPreview(msg) {
    if (!orderPreview) return;
    orderPreview.textContent = msg;
    orderPreview.classList.add('show');
    orderPreview.style.color = '';
  }

  function checkOrderFields() {
    var missing = [];
    if (!orderVal('boName')) missing.push('boName');
    if (!orderVal('boPhone') && !orderVal('boEmail')) missing.push('boPhone');
    if (missing.length) {
      var label = orderVal('boName') ? '연락처 또는 이메일' : '성함';
      if (orderPreview) {
        orderPreview.textContent = label + '을(를) 적어 주세요. 연락받으실 곳이 있어야 신청이 전달됩니다.';
        orderPreview.classList.add('show');
        orderPreview.style.color = '#9A4A35';
      }
      var target = document.getElementById(missing[0]);
      if (target) target.focus();
      return false;
    }
    return true;
  }

  function copyText(text, btn) {
    var done = function () {
      if (!btn) return;
      var original = btn.textContent;
      btn.textContent = '복사했어요 ✓';
      setTimeout(function () { btn.textContent = original; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (err) {}
      document.body.removeChild(ta);
    }
  }

  function openOrder() {
    if (!orderModal) return;
    lastOrderOpener = document.activeElement;
    orderModal.hidden = false;
    document.body.classList.add('modal-open');
    var first = document.getElementById('boName');
    if (first) setTimeout(function () { first.focus(); }, 60);
  }

  function closeOrder() {
    if (!orderModal || orderModal.hidden) return;
    orderModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastOrderOpener && lastOrderOpener.focus) lastOrderOpener.focus();
  }

  document.querySelectorAll('[data-order-open]').forEach(function (btn) {
    btn.addEventListener('click', openOrder);
  });
  if (orderCloseBtn) orderCloseBtn.addEventListener('click', closeOrder);
  if (orderModal) orderModal.addEventListener('click', function (e) {
    if (e.target === orderModal) closeOrder();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && orderModal && !orderModal.hidden) closeOrder();
  });

  if (orderForm) {
    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!checkOrderFields()) return;
      var msg = buildOrderMessage();
      showOrderPreview(msg);
      var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      window.location.href = 'sms:' + BOOK_TEL + (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(msg);
    });
  }

  if (orderMailBtn) {
    orderMailBtn.addEventListener('click', function () {
      if (!checkOrderFields()) return;
      var msg = buildOrderMessage();
      showOrderPreview(msg);
      var who = orderVal('boName') || '독자';
      var subject = '[도서 구매 신청] 꽃을 사랑하는 방법 — ' + who;
      window.location.href = 'mailto:' + BOOK_MAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(msg);
    });
  }

  if (orderCopyBtn) {
    orderCopyBtn.addEventListener('click', function () {
      var msg = buildOrderMessage();
      showOrderPreview(msg);
      copyText(msg, orderCopyBtn);
    });
  }

  /* ---------- 방문자 카운터 (오늘 · 누적) ----------
     Abacus(https://abacus.jasoncameron.dev) 무료 카운팅 API 사용.
     · namespace: piumedu.co.kr / key: total, today-YYYY-MM-DD (한국 시간 기준)
     · 세션 처음 방문 → hit(증가), 같은 세션 새로고침 → get(조회)로 중복 집계 방지
     · API가 실패하면 숫자 없이 카운터만 숨긴다 (가짜 숫자 금지) */
  var visitBox = document.getElementById('visitCounter');

  if (visitBox) {
    var COUNT_API = 'https://abacus.jasoncameron.dev/';
    var COUNT_NS = 'piumedu.co.kr';

    var kstDate = (function () {
      try {
        var parts = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
        }).formatToParts(new Date());
        var map = {};
        parts.forEach(function (p) { map[p.type] = p.value; });
        return map.year + '-' + map.month + '-' + map.day;
      } catch (e) {
        var d = new Date(Date.now() + 9 * 60 * 60 * 1000);
        return d.getUTCFullYear() + '-' +
          String(d.getUTCMonth() + 1).padStart(2, '0') + '-' +
          String(d.getUTCDate()).padStart(2, '0');
      }
    })();

    var SESSION_KEY = 'pium-visit-' + kstDate;
    var counted = false;
    try { counted = sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) {}

    function readCounter(key, bump) {
      var url = COUNT_API + (bump ? 'hit/' : 'get/') + COUNT_NS + '/' + key;
      var ctrl = ('AbortController' in window) ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 7000) : null;

      return fetch(url, {
        cache: 'no-store',
        credentials: 'omit',
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        if (!res.ok) throw new Error('counter ' + res.status);
        return res.json();
      }).then(function (data) {
        if (!data || typeof data.value !== 'number' || data.value < 0) {
          throw new Error('counter value');
        }
        return data.value;
      }).finally(function () {
        if (timer) clearTimeout(timer);
      });
    }

    function fmt(n) { return n.toLocaleString('ko-KR'); }

    Promise.allSettled([
      readCounter('today-' + kstDate, !counted),
      readCounter('total', !counted)
    ]).then(function (results) {
      var today = results[0].status === 'fulfilled' ? results[0].value : null;
      var total = results[1].status === 'fulfilled' ? results[1].value : null;

      var todayEl = document.getElementById('visitToday');
      var totalEl = document.getElementById('visitTotal');
      var textEl = visitBox.querySelector('.visit-counter-text');

      if (today === null && total === null) return; // 둘 다 실패 → 숨긴 채로 둠

      if (today !== null && total !== null && textEl) {
        textEl.innerHTML = '오늘 <b id="visitToday">' + fmt(today) + '</b> · 누적 <b id="visitTotal">' + fmt(total) + '</b>';
      } else if (today !== null) {
        if (todayEl) todayEl.textContent = fmt(today);
        if (textEl) textEl.innerHTML = '오늘 <b id="visitToday">' + fmt(today) + '</b> 방문';
      } else {
        if (totalEl) totalEl.textContent = fmt(total);
        if (textEl) textEl.innerHTML = '누적 <b id="visitTotal">' + fmt(total) + '</b> 방문';
      }

      visitBox.hidden = false;

      if (!counted) {
        try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}
      }
    }).catch(function () {
      /* 실패 시 카운터 영역만 조용히 숨긴다 */
    });
  }

  /* ---------- 스크롤 등장 ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }
})();
