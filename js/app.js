// ===== SkillSwap Application Logic (Modern Web Standards) =====

document.addEventListener('DOMContentLoaded', () => {
  let currentView = 'home';
  let targetExchangeStudent = null;
  let pendingDeletePostId = null;
  let toastTimer = null;

  const VIEW_TITLES = {
    'home': 'SkillSwap · Peer Skill Exchange',
    'explore': 'Explore Skills · SkillSwap',
    'how-it-works': 'How It Works · SkillSwap',
    'about': 'About Us · SkillSwap',
    'contact': 'Contact Us · SkillSwap'
  };

  const VIEW_HEADINGS = {
    'home': 'home-hero-heading',
    'explore': 'explore-page-heading',
    'how-it-works': 'hiw-page-heading',
    'about': 'about-page-heading',
    'contact': 'contact-page-heading'
  };

  const navbar = document.getElementById('main-navbar');
  const navLinks = document.querySelectorAll('.nav-link-item');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const globalSearchInput = document.getElementById('global-search-input');
  const toastEl = document.getElementById('app-toast');

  // ===== Utilities =====
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function refreshIcons() {
    // Icons are rendered natively via CSS masks from images/icons/*.svg
  }

  function showToast(message) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    requestAnimationFrame(() => toastEl.classList.add('visible'));
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
      setTimeout(() => toastEl.classList.add('hidden'), 200);
    }, 3000);
  }

  window.showToast = showToast;

  // ===== Top-Layer <dialog> Exit Animation & Light-Dismiss Fallback =====
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      supportsDisplayTransition = false;
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
  }

  async function closeTopLayer(dialog) {
    if (!dialog || !dialog.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 2000))
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }
    dialog.close();
  }

  function openModal(modalId) {
    const dialog = document.getElementById(modalId);
    if (!dialog || typeof dialog.showModal !== 'function') return;
    if (!dialog.open) {
      dialog.showModal();
    }
    refreshIcons();
  }

  function closeModal(modalId) {
    const dialog = document.getElementById(modalId);
    if (dialog) {
      closeTopLayer(dialog);
    }
  }

  window.openModal = openModal;
  window.closeModal = closeModal;

  // Initialize all <dialog> elements with cancel animation + closedBy fallback
  const dialogs = document.querySelectorAll('dialog');
  const needsClosedByFallback = !('closedBy' in HTMLDialogElement.prototype);

  dialogs.forEach((dialog) => {
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeTopLayer(dialog);
    });

    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });

    if (needsClosedByFallback && dialog.getAttribute('closedby') === 'any') {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) {
          closeTopLayer(dialog);
        }
      });
    }
  });

  // ===== View Switching with View Transitions API + Focus Routing =====
  function applyViewDOM(viewName) {
    currentView = viewName;
    document.title = VIEW_TITLES[viewName] || VIEW_TITLES.home;

    document.querySelectorAll('.view').forEach((v) => {
      const isTarget = v.id === `view-${viewName}`;
      v.classList.toggle('active', isTarget);
      v.hidden = !isTarget;
    });

    const syncLink = (link) => {
      const isMatch = link.dataset.view === viewName;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    };

    navLinks.forEach(syncLink);
    mobileNavLinks.forEach(syncLink);

    if (viewName === 'explore') {
      applyFilters();
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    refreshIcons();
    initScrollReveal();
  }

  function focusViewHeading(viewName) {
    const headingId = VIEW_HEADINGS[viewName];
    const heading = headingId ? document.getElementById(headingId) : null;
    if (heading) {
      heading.focus({ preventScroll: true });
    }
  }

  function switchView(viewName) {
    if (!VIEW_TITLES[viewName]) return;

    const mobileDialog = document.getElementById('mobile-nav-dialog');
    if (mobileDialog && mobileDialog.open) {
      mobileDialog.close();
    }

    applyViewDOM(viewName);
    focusViewHeading(viewName);
  }

  window.switchView = switchView;

  // ===== Scroll Reveal (IntersectionObserver for Home Category Cards & How It Works Steps) =====
  let scrollObserver = null;
  function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal-on-scroll:not(.is-revealed)');
    if (!targets.length) return;

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    if (!scrollObserver) {
      scrollObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05, rootMargin: '0px 0px -40px 0px' }
      );
    }

    targets.forEach((el) => scrollObserver.observe(el));
  }

  // ===== Card Rendering =====
  function renderExchangeCard(post, index = 0) {
    const isOwner = window.currentAuthUser && post.uid === window.currentAuthUser.uid;
    const safeName = escapeHtml(post.name || 'Campus Student');
    const safeRole = escapeHtml(post.role || 'University Student');
    const safeAvail = escapeHtml(post.availabilityType || 'Any Time');
    const safeAvatar = escapeHtml(post.avatar || 'https://i.pravatar.cc/150?u=default');
    const safeId = escapeHtml(post.id);
    const staggerMs = Math.min(index, 8) * 55;

    const teachHtml = (post.teachSkills || [])
      .map((sk) => `<span class="badge-teach">${escapeHtml(sk.name)}</span>`)
      .join('');
    const learnHtml = (post.learnSkills || [])
      .map((sk) => `<span class="badge-learn">${escapeHtml(sk.name)}</span>`)
      .join('');

    const actionHtml = isOwner
      ? `<button type="button" class="btn btn-danger-outline btn-sm" data-delete-post="${safeId}">
           <img src="images/icons/filter_off.svg" alt="" width="14" height="14" class="icon-img icon-sm" aria-hidden="true" />
           <span>Delete</span>
         </button>`
      : `<button type="button" class="btn btn-secondary" data-request-post="${safeId}">
           <span>Request Exchange</span>
           <img src="images/icons/arrow_forward.svg" alt="" width="16" height="16" class="icon-img icon-md" aria-hidden="true" />
         </button>`;

    return `
      <div class="exchange-card-wrap" style="--stagger: ${staggerMs}ms;">
        <article class="exchange-card">
          <div class="exchange-student-col">
            <img class="exchange-avatar" src="${safeAvatar}" alt="${safeName}" width="48" height="48" loading="lazy" />
            <div class="exchange-info">
              <h3>${safeName}</h3>
              <div class="exchange-meta-row">
                <span class="exchange-meta-item">
                  <img src="images/icons/degree.svg" alt="" width="14" height="14" class="icon-img icon-sm" aria-hidden="true" />
                  <span>${safeRole}</span>
                </span>
                <span class="exchange-meta-item">
                  <img src="images/icons/time.svg" alt="" width="14" height="14" class="icon-img icon-sm" aria-hidden="true" />
                  <span>${safeAvail}</span>
                </span>
              </div>
            </div>
          </div>

          <div class="exchange-skill-col">
            <span class="skill-group-label">I can teach</span>
            <div class="badges">${teachHtml}</div>
          </div>

          <div class="exchange-skill-col exchange-skill-col-divider">
            <span class="skill-group-label">I want to learn</span>
            <div class="badges">${learnHtml}</div>
          </div>

          <footer class="exchange-action-col">
            ${actionHtml}
          </footer>
        </article>
      </div>
    `;
  }

  function renderEmptyState(title, message, buttonLabel, actionAttr) {
    return `
      <div class="empty-state-card">
        <div class="empty-state-icon" aria-hidden="true">
          <img src="images/icons/groups.svg" alt="" width="20" height="20" class="icon-img icon-lg" />
        </div>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(message)}</p>
        <button type="button" class="btn btn-primary" ${actionAttr}>${escapeHtml(buttonLabel)}</button>
      </div>
    `;
  }

  function renderHomeFeatured() {
    const container = document.getElementById('home-featured-list');
    if (!container) return;

    const posts = window.SkillSwapPosts || [];
    if (posts.length === 0) {
      container.innerHTML = renderEmptyState(
        'No skill exchange posts yet',
        'Be the first student to post what you can teach and want to learn!',
        'Create First Post',
        'data-action="create-post"'
      );
      return;
    }

    container.innerHTML = posts.slice(0, 3).map(renderExchangeCard).join('');
  }

  function renderExploreListings(posts) {
    const listContainer = document.getElementById('explore-listings');
    const countEl = document.getElementById('explore-active-count');
    const studentCounterEl = document.getElementById('explore-student-counter');

    if (countEl) countEl.textContent = String(posts.length);
    if (studentCounterEl) {
      studentCounterEl.textContent = `${posts.length} ${posts.length === 1 ? 'active student' : 'active students'}`;
    }

    if (!listContainer) return;

    const totalPosts = window.SkillSwapPosts || [];
    if (posts.length === 0) {
      if (totalPosts.length === 0) {
        listContainer.innerHTML = renderEmptyState(
          'No skill posts created yet',
          'Be the first campus student to publish a skill exchange post!',
          'Create First Post',
          'data-action="create-post"'
        );
      } else {
        listContainer.innerHTML = renderEmptyState(
          'No matching skill exchanges',
          'No student exchange posts match your current filter criteria.',
          'Reset All Filters',
          'data-action="clear-filters"'
        );
      }
      return;
    }

    listContainer.innerHTML = posts.map(renderExchangeCard).join('');
  }

  // ===== Filtering & Sorting =====
  function applyFilters() {
    const searchInput = document.getElementById('explore-search-input');
    const query = (searchInput?.value || '').toLowerCase().trim();

    const checkedCats = Array.from(document.querySelectorAll('.filter-cat-cb:checked')).map((cb) => cb.value);
    const checkedLevels = Array.from(document.querySelectorAll('.filter-level-cb:checked')).map((cb) => cb.value);
    const availRadio = document.querySelector('input[name="filter-avail"]:checked');
    const selectedAvail = availRadio ? availRadio.value : 'Any Time';

    const allPosts = window.SkillSwapPosts || [];

    const filtered = allPosts.filter((p) => {
      if (query) {
        const matchName = (p.name || '').toLowerCase().includes(query);
        const matchRole = (p.role || '').toLowerCase().includes(query);
        const matchTeach = (p.teachSkills || []).some((s) => (s.name || '').toLowerCase().includes(query));
        const matchLearn = (p.learnSkills || []).some((s) => (s.name || '').toLowerCase().includes(query));
        if (!matchName && !matchRole && !matchTeach && !matchLearn) return false;
      }

      if (checkedCats.length > 0) {
        const postCatMatch = checkedCats.includes(p.category);
        const teachCatMatch = (p.teachSkills || []).some((s) => checkedCats.includes(s.category));
        const learnCatMatch = (p.learnSkills || []).some((s) => checkedCats.includes(s.category));
        if (!postCatMatch && !teachCatMatch && !learnCatMatch) return false;
      }

      if (checkedLevels.length > 0) {
        const postLevelMatch = checkedLevels.includes(p.level);
        const teachLevelMatch = (p.teachSkills || []).some((s) => checkedLevels.includes(s.level));
        if (!postLevelMatch && !teachLevelMatch) return false;
      }

      if (selectedAvail !== 'Any Time') {
        if (p.availabilityType !== selectedAvail && p.availabilityType !== 'Any Time') {
          return false;
        }
      }

      return true;
    });

    const sortSelect = document.getElementById('explore-sort-select');
    const sortBy = sortSelect ? sortSelect.value : 'recent';

    if (sortBy === 'name') {
      filtered.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else {
      filtered.sort((a, b) => {
        const tA = a.createdAt?.seconds || (a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0);
        const tB = b.createdAt?.seconds || (b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0);
        return tB - tA;
      });
    }

    renderExploreListings(filtered);
  }

  function clearAllFilters() {
    const searchInput = document.getElementById('explore-search-input');
    if (searchInput) searchInput.value = '';
    document.querySelectorAll('.filter-cat-cb, .filter-level-cb').forEach((cb) => {
      cb.checked = false;
    });
    const anyAvail = document.getElementById('avail-any');
    if (anyAvail) anyAvail.checked = true;
    applyFilters();
  }

  window.applyFilters = applyFilters;
  window.clearAllFilters = clearAllFilters;

  window.refreshSkillSwapUI = function () {
    renderHomeFeatured();
    applyFilters();
  };

  function handleCreatePostClick() {
    if (window.currentAuthUser) {
      openModal('modal-create-post');
    } else {
      showToast('Please sign in with Google to create a post.');
      window.fbSignIn && window.fbSignIn();
    }
  }

  // ===== Request Exchange Modal =====
  function openRequestModalForStudent(postId) {
    if (!window.currentAuthUser) {
      showToast('Please sign in with Google to send an exchange request.');
      window.fbSignIn && window.fbSignIn();
      return;
    }

    const allPosts = window.SkillSwapPosts || [];
    const post = allPosts.find((p) => p.id === postId);
    if (!post) return;
    targetExchangeStudent = post;

    const modalTitle = document.getElementById('request-modal-title');
    const studentInfo = document.getElementById('request-modal-student-info');
    const skillSelect = document.getElementById('request-skill-select');
    const form = document.getElementById('form-request-exchange');

    if (form) form.reset();
    if (modalTitle) modalTitle.textContent = `Request Skill Exchange with ${post.name || 'Student'}`;
    if (studentInfo) {
      studentInfo.innerHTML = `
        <div class="request-student-summary">
          <img src="${escapeHtml(post.avatar || 'https://i.pravatar.cc/150?u=default')}" alt="${escapeHtml(post.name || 'Student')}" width="44" height="44" />
          <div>
            <div class="request-student-name">${escapeHtml(post.name || 'Campus Student')}</div>
            <div class="request-student-role">${escapeHtml(post.role || 'University Student')}</div>
          </div>
        </div>
      `;
    }

    if (skillSelect) {
      skillSelect.innerHTML = (post.teachSkills || [])
        .map((sk) => `<option value="${escapeHtml(sk.name)}">${escapeHtml(sk.name)} (Offered by ${escapeHtml(post.name || 'Student')})</option>`)
        .join('');
    }

    openModal('modal-request-exchange');
  }

  window.openRequestModalForStudent = openRequestModalForStudent;

  // ===== Consistent ARIA & :user-invalid Validation Sync =====
  function initFormValidationSync() {
    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);

    let announceTimer;
    let announcedField;

    const announceError = (el) => {
      const error = el.dataset.error ? document.getElementById(el.dataset.error) : null;
      if (!error) return;
      const label = el.labels?.[0] ? `${el.labels[0].textContent.replace('*', '').trim()}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + error.textContent.trim();
      }, 500);
    };

    const supportsUserInvalid = window.CSS?.supports?.('selector(:user-invalid)');
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    const syncField = (el, announce = false) => {
      if (!el.matches?.('input, select, textarea')) return;

      let invalid = false;
      if (supportsUserInvalid) {
        invalid = el.matches(':user-invalid');
      } else {
        const state = dirtyState.get(el);
        invalid = Boolean(state?.hasInteracted && state?.hasBlurred && !el.validity.valid);
        el.classList.toggle('user-invalid-fallback', invalid);
        el.classList.toggle('user-valid-fallback', Boolean(state?.hasBlurred && el.validity.valid));
      }

      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    document.querySelectorAll('input, select, textarea').forEach((el) => {
      el.setAttribute('aria-invalid', 'false');
    });

    document.addEventListener(
      'blur',
      (e) => {
        if (!supportsUserInvalid && e.target.matches?.('input, select, textarea')) {
          const state = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
          state.hasBlurred = true;
          dirtyState.set(e.target, state);
        }
        syncField(e.target, true);
      },
      true
    );

    document.addEventListener('input', (e) => {
      if (!supportsUserInvalid && e.target.matches?.('input, select, textarea')) {
        const state = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
        state.hasInteracted = true;
        dirtyState.set(e.target, state);
      }
      if (e.target.hasAttribute('aria-invalid')) {
        syncField(e.target, false);
      }
    });

    document.addEventListener(
      'change',
      (e) => {
        syncField(e.target, true);
      },
      true
    );

    document.addEventListener(
      'invalid',
      (e) => {
        if (!supportsUserInvalid) {
          dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
        }
        announced.add(e.target);
        syncField(e.target, false);
      },
      true
    );

    document.addEventListener(
      'reset',
      (e) => {
        const form = e.target;
        setTimeout(() => {
          [...(form.elements || [])].forEach((el) => {
            dirtyState.delete(el);
            el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
            syncField(el, false);
          });
        });
      },
      true
    );
  }

  function validateAndFocusForm(form) {
    if (form.checkValidity()) return true;
    const firstInvalid = form.querySelector(':invalid');
    if (firstInvalid) {
      firstInvalid.focus();
    }
    return false;
  }

  // ===== Delegated Click & Form Listeners =====
  document.addEventListener('click', (e) => {
    const viewTrigger = e.target.closest('[data-view], [data-view-target]');
    if (viewTrigger) {
      const targetView = viewTrigger.dataset.view || viewTrigger.dataset.viewTarget;
      if (targetView) switchView(targetView);
      return;
    }

    const catTrigger = e.target.closest('[data-category-filter]');
    if (catTrigger) {
      const catId = catTrigger.dataset.categoryFilter;
      switchView('explore');
      document.querySelectorAll('.filter-cat-cb').forEach((cb) => {
        cb.checked = cb.value === catId;
      });
      applyFilters();
      return;
    }

    const openModalBtn = e.target.closest('[data-open-modal]');
    if (openModalBtn) {
      openModal(openModalBtn.dataset.openModal);
      return;
    }

    const closeModalBtn = e.target.closest('[data-close-modal]');
    if (closeModalBtn) {
      closeModal(closeModalBtn.dataset.closeModal);
      return;
    }

    const requestBtn = e.target.closest('[data-request-post]');
    if (requestBtn) {
      openRequestModalForStudent(requestBtn.dataset.requestPost);
      return;
    }

    const deleteBtn = e.target.closest('[data-delete-post]');
    if (deleteBtn) {
      pendingDeletePostId = deleteBtn.dataset.deletePost;
      openModal('modal-confirm-delete');
      return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      const action = actionBtn.dataset.action;
      if (action === 'create-post') handleCreatePostClick();
      else if (action === 'clear-filters') clearAllFilters();
    }
  });

  // Specific static buttons
  document.getElementById('btn-google-signin')?.addEventListener('click', () => {
    window.fbSignIn && window.fbSignIn();
  });

  document.getElementById('btn-google-signout')?.addEventListener('click', () => {
    window.fbSignOut && window.fbSignOut();
  });

  document.getElementById('btn-mobile-menu')?.addEventListener('click', () => {
    openModal('mobile-nav-dialog');
  });

  document.getElementById('btn-explore-create-post')?.addEventListener('click', handleCreatePostClick);

  document.getElementById('btn-clear-filters')?.addEventListener('click', clearAllFilters);

  document.getElementById('btn-confirm-delete')?.addEventListener('click', () => {
    const idToDelete = pendingDeletePostId;
    pendingDeletePostId = null;
    closeModal('modal-confirm-delete');
    if (idToDelete && window.fbDeletePost) {
      window.fbDeletePost(idToDelete, true);
    }
  });

  // Search & Filter Controls
  document.getElementById('global-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (globalSearchInput?.value || '').trim();
    switchView('explore');
    const exploreSearch = document.getElementById('explore-search-input');
    if (exploreSearch) {
      exploreSearch.value = val;
      applyFilters();
    }
  });

  document.getElementById('explore-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    applyFilters();
  });

  document.getElementById('explore-search-input')?.addEventListener('input', applyFilters);
  document.getElementById('explore-sort-select')?.addEventListener('change', applyFilters);
  document.querySelectorAll('.filter-cat-cb, .filter-level-cb, input[name="filter-avail"]').forEach((el) => {
    el.addEventListener('change', applyFilters);
  });

  // Form Submissions
  document.getElementById('form-create-post')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateAndFocusForm(e.currentTarget)) return;
    window.fbCreatePost && window.fbCreatePost(e);
  });

  document.getElementById('form-request-exchange')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateAndFocusForm(e.currentTarget)) return;
    if (!targetExchangeStudent) return;

    const wantSkill = document.getElementById('request-skill-select')?.value || '';
    const offerSkill = document.getElementById('request-offer-input')?.value.trim() || '';
    const proposedTime = document.getElementById('request-time')?.value.trim() || '';
    const message = document.getElementById('request-message')?.value.trim() || '';
    const target = targetExchangeStudent;

    closeModal('modal-request-exchange');
    showToast(`Exchange request sent to ${target.name || 'Student'}!`);
    e.currentTarget.reset();

    if (window.fbSendRequest) {
      window.fbSendRequest(target, wantSkill, offerSkill, proposedTime, message);
    }
  });

  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateAndFocusForm(e.currentTarget)) return;

    const name = document.getElementById('contact-name')?.value.trim() || '';
    const email = document.getElementById('contact-email')?.value.trim() || '';
    const subject = document.getElementById('contact-subject')?.value.trim() || '';
    const message = document.getElementById('contact-message')?.value.trim() || '';

    e.currentTarget.reset();
    showToast(`Message sent! We'll reply to ${email} soon.`);

    if (window.fbSendContactMessage) {
      window.fbSendContactMessage(name, email, subject, message);
    }
  });

  // Initialize
  initFormValidationSync();
  renderHomeFeatured();
  applyFilters();
  initScrollReveal();
  refreshIcons();
});
