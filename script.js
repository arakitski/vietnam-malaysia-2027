(() => {
  // 1. Theme Switcher (Sunlit Tropical Resort vs Evening KL)
  const themeToggle = document.getElementById('themeToggle');
  const THEME_KEY = 'vnmy2027_theme';

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      if (themeToggle) themeToggle.textContent = '☀️ Пляж';
    } else {
      document.documentElement.removeAttribute('data-theme');
      if (themeToggle) themeToggle.textContent = '🌙 Вечер';
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  // 2. Mobile Navigation
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navMenu = document.getElementById('navMenu');
  if (mobileBtn && navMenu) {
    mobileBtn.addEventListener('click', () => navMenu.classList.toggle('open'));
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navMenu.classList.remove('open'));
    });
  }

  // 3. Copy Share Link
  const copyLinkBtn = document.getElementById('copyLinkBtn');
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        const orig = copyLinkBtn.textContent;
        copyLinkBtn.textContent = '✅ Ссылка скопирована!';
        setTimeout(() => { copyLinkBtn.textContent = orig; }, 2200);
      } catch {
        prompt('Скопируйте ссылку:', window.location.href);
      }
    });
  }

  // 4. Live Countdown to Departure (27 Jan 2027, 11:45 CET)
  const targetDate = new Date('2027-01-27T11:45:00+01:00').getTime();
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMins = document.getElementById('cdMins');

  function updateCountdown() {
    const diff = targetDate - Date.now();
    if (diff <= 0) {
      if (cdDays) cdDays.textContent = '0';
      if (cdHours) cdHours.textContent = '0';
      if (cdMins) cdMins.textContent = '0';
      return;
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    if (cdDays) cdDays.textContent = String(days);
    if (cdHours) cdHours.textContent = String(hours).padStart(2, '0');
    if (cdMins) cdMins.textContent = String(mins).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 30000);

  // 5. Scroll-spy & Back-to-Top
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPos = window.scrollY + 130;
    sections.forEach(sec => {
      if (scrollPos >= sec.offsetTop) current = sec.getAttribute('id');
    });
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
    if (backToTop) {
      backToTop.classList.toggle('visible', window.scrollY > 520);
    }
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 6. Ticket Image Lightbox Modal
  const modal = document.getElementById('imgModal');
  const modalImg = document.getElementById('modalImg');
  const modalTitle = document.getElementById('modalTitle');
  const modalClose = document.getElementById('modalClose');

  document.querySelectorAll('[data-modal-img]').forEach(btn => {
    btn.addEventListener('click', () => {
      modalImg.src = btn.dataset.modalImg;
      modalTitle.textContent = btn.dataset.modalTitle || 'Билеты';
      modal.classList.remove('hidden');
    });
  });

  function closeModal() {
    modal.classList.add('hidden');
  }
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) closeModal();
  });

  // 7. Itinerary Filtering, Route Strip Jumps & Accordion
  const dayCards = document.querySelectorAll('.day-card');
  const dayFilterBtns = document.querySelectorAll('#dayFilterBar .filter-pill');

  function applyDayFilter(filter) {
    dayFilterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
    dayCards.forEach(card => {
      const show = filter === 'all' || card.dataset.phase === filter;
      card.classList.toggle('hidden', !show);
      if (show && filter !== 'all') card.classList.remove('collapsed');
    });
  }

  dayCards.forEach(card => {
    const header = card.querySelector('.day-header');
    if (header) {
      header.addEventListener('click', () => card.classList.toggle('collapsed'));
    }
  });

  dayFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => applyDayFilter(btn.dataset.filter));
  });

  document.querySelectorAll('[data-jump-phase]').forEach(stop => {
    stop.addEventListener('click', () => {
      applyDayFilter(stop.dataset.jumpPhase);
      document.getElementById('itinerary')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const expandAllBtn = document.getElementById('expandAllDays');
  const collapseAllBtn = document.getElementById('collapseAllDays');
  if (expandAllBtn) {
    expandAllBtn.addEventListener('click', () => dayCards.forEach(c => c.classList.remove('collapsed')));
  }
  if (collapseAllBtn) {
    collapseAllBtn.addEventListener('click', () => dayCards.forEach(c => c.classList.add('collapsed')));
  }

  // 8. Remote Work Mode (1–5 Feb)
  const remoteBtn = document.getElementById('remoteModeBtn');
  const remoteBanner = document.getElementById('remoteBanner');
  const remoteNotes = document.querySelectorAll('.remote-day-note');
  const REMOTE_KEY = 'vnmy2027_remote';

  function setRemoteMode(enabled) {
    if (remoteBtn) remoteBtn.classList.toggle('active', enabled);
    if (remoteBanner) remoteBanner.classList.toggle('hidden', !enabled);
    remoteNotes.forEach(n => n.classList.toggle('hidden', !enabled));
    localStorage.setItem(REMOTE_KEY, enabled ? '1' : '0');
  }

  if (remoteBtn) {
    remoteBtn.addEventListener('click', () => {
      const next = !remoteBtn.classList.contains('active');
      setRemoteMode(next);
    });
  }
  setRemoteMode(localStorage.getItem(REMOTE_KEY) !== '0');

  // 9. Day 16 Switcher (Safari vs Eco) synced with Budget Calculator
  const day16Btns = document.querySelectorAll('[data-day16]');
  const safariPanel = document.getElementById('day16-safari');
  const ecoPanel = document.getElementById('day16-eco');
  const day16Badge = document.getElementById('day16ActiveBadge');
  const optSafariCheckbox = document.getElementById('optSafari');

  function setDay16Mode(mode, syncBudget = true) {
    day16Btns.forEach(b => b.classList.toggle('active', b.dataset.day16 === mode));
    if (safariPanel) safariPanel.classList.toggle('hidden', mode !== 'safari');
    if (ecoPanel) ecoPanel.classList.toggle('hidden', mode !== 'eco');
    if (day16Badge) {
      day16Badge.textContent = mode === 'safari'
        ? '🦁 Вариант А: Safari + VinWonders'
        : '🌿 Вариант Б: Эко-день (фермы + пляж)';
    }
    localStorage.setItem('vnmy2027_day16', mode);
    if (syncBudget && optSafariCheckbox) {
      optSafariCheckbox.checked = (mode === 'safari');
      updateBudget();
    }
  }

  day16Btns.forEach(btn => {
    btn.addEventListener('click', () => setDay16Mode(btn.dataset.day16, true));
  });

  // 10. Places Filter
  const placeFilterBtns = document.querySelectorAll('#placeFilterBar .filter-pill');
  const placeCards = document.querySelectorAll('.place-card');

  placeFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      placeFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const pf = btn.dataset.pfilter;
      placeCards.forEach(card => {
        const cats = (card.dataset.pcats || '').split(' ');
        card.classList.toggle('hidden', pf !== 'all' && !cats.includes(pf));
      });
    });
  });

  // 11. Interactive Budget Calculator
  const RATES = {
    EUR: { mult: 1, symbol: '€' },
    PLN: { mult: 4.3, symbol: 'zł' },
    USD: { mult: 1.08, symbol: '$' }
  };
  let currentCurrency = 'EUR';

  const BASE_KL_EUR = 480;
  const BASE_PQ_EUR = 1650;

  const currBtns = document.querySelectorAll('#currencySwitch .curr-btn');
  const calcCheckboxes = document.querySelectorAll('.calc-option input[type="checkbox"]');
  const sumKL = document.getElementById('sumKL');
  const sumPQ = document.getElementById('sumPQ');
  const sumOpts = document.getElementById('sumOpts');
  const sumTotal = document.getElementById('sumTotal');
  const sumAlt = document.getElementById('sumAlt');

  function formatMoney(eurAmount, curr) {
    const r = RATES[curr];
    const val = Math.round(eurAmount * r.mult);
    const formatted = val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return curr === 'USD' ? `$${formatted}` : `${formatted} ${r.symbol}`;
  }

  function updateBudget() {
    let optsEur = 0;
    calcCheckboxes.forEach(cb => {
      if (cb.checked) {
        optsEur += Number(cb.dataset.eur || 0);
      } else if (cb.id === 'optSafari') {
        optsEur += 35;
      }
    });

    const totalEur = BASE_KL_EUR + BASE_PQ_EUR + optsEur;

    document.querySelectorAll('[data-base-eur]').forEach(el => {
      const base = Number(el.dataset.baseEur);
      el.textContent = `+${formatMoney(base, currentCurrency)}`;
    });

    if (sumKL) sumKL.textContent = formatMoney(BASE_KL_EUR, currentCurrency);
    if (sumPQ) sumPQ.textContent = formatMoney(BASE_PQ_EUR, currentCurrency);
    if (sumOpts) sumOpts.textContent = formatMoney(optsEur, currentCurrency);
    if (sumTotal) sumTotal.textContent = formatMoney(totalEur, currentCurrency);

    if (sumAlt) {
      const others = Object.keys(RATES)
        .filter(c => c !== currentCurrency)
        .map(c => `≈ ${formatMoney(totalEur, c)}`);
      sumAlt.textContent = others.join(' • ');
    }
  }

  currBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCurrency = btn.dataset.curr;
      updateBudget();
    });
  });

  calcCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.id === 'optSafari') {
        setDay16Mode(cb.checked ? 'safari' : 'eco', false);
      }
      updateBudget();
    });
  });

  const savedDay16 = localStorage.getItem('vnmy2027_day16');
  if (savedDay16 === 'eco' || savedDay16 === 'safari') {
    setDay16Mode(savedDay16, true);
  } else {
    updateBudget();
  }

  // 12. Persistent Interactive Checklist
  const STORAGE_KEY = 'vnmy2027_checklist_v1';
  const checkBoxes = document.querySelectorAll('#checklistContainer input[type="checkbox"]');
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');
  const resetBtn = document.getElementById('resetChecklistBtn');

  function loadChecklist() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      saved = {};
    }
    checkBoxes.forEach(cb => {
      const id = cb.dataset.cid;
      if (saved[id]) cb.checked = true;
      cb.closest('.check-item')?.classList.toggle('done', cb.checked);
    });
    updateProgress();
  }

  function saveChecklist() {
    const state = {};
    checkBoxes.forEach(cb => {
      if (cb.checked) state[cb.dataset.cid] = true;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function updateProgress() {
    const total = checkBoxes.length;
    let done = 0;
    checkBoxes.forEach(cb => {
      if (cb.checked) done++;
    });
    const pct = total ? Math.round((done / total) * 100) : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (progressText) progressText.textContent = `${done} из ${total} выполнено (${pct}%)`;
  }

  checkBoxes.forEach(cb => {
    cb.addEventListener('change', () => {
      cb.closest('.check-item')?.classList.toggle('done', cb.checked);
      saveChecklist();
      updateProgress();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      checkBoxes.forEach(cb => {
        cb.checked = false;
        cb.closest('.check-item')?.classList.remove('done');
      });
      localStorage.removeItem(STORAGE_KEY);
      updateProgress();
    });
  }

  loadChecklist();

  // 13. Top-15 Activities Page: Filtering & Persistent Shortlist
  const actCards = document.querySelectorAll('.act-card');
  if (actCards.length > 0) {
    const STAR_KEY = 'vnmy2027_shortlist_v1';
    const actFilterBtns = document.querySelectorAll('#actFilterBar .filter-pill');
    const starBtns = document.querySelectorAll('.star-btn');
    const countBadge = document.getElementById('shortlistCountBadge');
    const budgetText = document.getElementById('shortlistBudgetText');
    const showShortlistBtn = document.getElementById('showShortlistOnlyBtn');
    const clearShortlistBtn = document.getElementById('clearShortlistBtn');
    let activeActFilter = 'all';

    function getStarred() {
      try {
        return JSON.parse(localStorage.getItem(STAR_KEY) || '{}');
      } catch {
        return {};
      }
    }

    function saveStarred(map) {
      localStorage.setItem(STAR_KEY, JSON.stringify(map));
    }

    function applyActFilter(filter) {
      activeActFilter = filter;
      actFilterBtns.forEach(b => b.classList.toggle('active', b.dataset.af === filter));
      const starred = getStarred();
      actCards.forEach(card => {
        const cats = (card.dataset.acats || '').split(' ');
        const isStarred = Boolean(starred[card.dataset.aid]);
        let show = true;
        if (filter === 'starred') show = isStarred;
        else if (filter !== 'all') show = cats.includes(filter);
        card.classList.toggle('hidden', !show);
      });
    }

    function renderShortlistState() {
      const starred = getStarred();
      let count = 0;
      let totalEur = 0;
      actCards.forEach(card => {
        const id = card.dataset.aid;
        const isStarred = Boolean(starred[id]);
        card.classList.toggle('starred', isStarred);
        const btn = card.querySelector('.star-btn');
        if (btn) {
          btn.classList.toggle('active', isStarred);
          btn.textContent = isStarred ? '⭐ В шортлисте' : '☆ В шортлист';
        }
        if (isStarred) {
          count++;
          totalEur += Number(card.dataset.eur || 0);
        }
      });
      if (countBadge) countBadge.textContent = `⭐ В шортлисте: ${count} из ${actCards.length}`;
      if (budgetText) {
        const pln = Math.round(totalEur * 4.3);
        budgetText.innerHTML = `Ориентир доп. трат на семью: <strong>~${totalEur} €</strong> (~${pln} zł)`;
      }
      const starredPill = document.querySelector('#actFilterBar [data-af="starred"]');
      if (starredPill) starredPill.textContent = `⭐ Мой шортлист (${count})`;
      applyActFilter(activeActFilter);
    }

    starBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.star;
        const starred = getStarred();
        if (starred[id]) delete starred[id];
        else starred[id] = true;
        saveStarred(starred);
        renderShortlistState();
      });
    });

    actFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => applyActFilter(btn.dataset.af));
    });

    if (showShortlistBtn) {
      showShortlistBtn.addEventListener('click', () => applyActFilter('starred'));
    }

    if (clearShortlistBtn) {
      clearShortlistBtn.addEventListener('click', () => {
        localStorage.removeItem(STAR_KEY);
        activeActFilter = 'all';
        renderShortlistState();
      });
    }

    renderShortlistState();
  }
})();
