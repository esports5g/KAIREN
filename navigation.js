(function () {
  const button = document.querySelector('.menu-toggle');
  const menu = document.getElementById('site-menu');
  const header = document.querySelector('.header');
  if (!button || !menu || !header || typeof matchMedia !== 'function') return;

  const smallScreen = matchMedia('(max-width: 46rem)');
  let expanded = false;

  function setExpanded(open, restoreFocus) {
    expanded = open && smallScreen.matches;
    button.hidden = !smallScreen.matches;
    button.setAttribute('aria-expanded', String(expanded));
    menu.hidden = smallScreen.matches && !expanded;
    if (restoreFocus && !button.hidden) button.focus();
  }

  function syncViewport() {
    const focused = document.activeElement;
    setExpanded(false, menu.contains(focused));
    if (button.hidden && focused === button) menu.querySelector('a').focus();
  }

  button.addEventListener('click', () => setExpanded(!expanded));
  menu.addEventListener('click', event => {
    if (expanded && event.target.closest('a')) setExpanded(false);
  });
  document.addEventListener('click', event => {
    if (expanded && !header.contains(event.target)) setExpanded(false);
  });
  document.addEventListener('keydown', event => {
    if (expanded && event.key === 'Escape') {
      event.preventDefault();
      setExpanded(false, true);
    }
  });
  if (smallScreen.addEventListener) {
    smallScreen.addEventListener('change', syncViewport);
  } else if (smallScreen.addListener) {
    smallScreen.addListener(syncViewport);
  }

  header.classList.add('has-menu');
  syncViewport();

  const anchors = Array.from(menu.querySelectorAll('a[href^="#"]'))
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(anchor => anchor.section);
  if (!anchors.length || typeof requestAnimationFrame !== 'function') return;

  let queued = false;
  let active;
  function updateLocation() {
    queued = false;
    const marker = Math.max(header.offsetHeight + 12, Math.min(210, window.innerHeight * 0.32));
    const match = anchors.find(({ section }) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= marker && rect.bottom > marker;
    });
    if (match === active) return;
    if (active) active.link.removeAttribute('aria-current');
    if (match) match.link.setAttribute('aria-current', 'location');
    active = match;
  }

  function scheduleLocationUpdate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(updateLocation);
  }

  window.addEventListener('scroll', scheduleLocationUpdate, { passive: true });
  window.addEventListener('resize', scheduleLocationUpdate);
  window.addEventListener('hashchange', scheduleLocationUpdate);
  window.addEventListener('pageshow', scheduleLocationUpdate);
  scheduleLocationUpdate();
})();
