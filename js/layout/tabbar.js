/* Phones: the bottom bar's gold star. It travels to the current tab, or to the tab whose panel is open, a fifth of a turn per tab. */
(function (App) {
  'use strict';
  const { $, $$ } = App;
  App.init('tabbar', () => {
    const bar = $('.tabbar'), tabs = $$('a, button', bar);
    let was = 0, turn = 0;
    function sync() {
      const opens = (id) => App.stack.includes(id) || (id === 'account' && App.stack.includes('auth'));   // signed out, the account tab opens the sign-in panel
      const panel = tabs.findIndex((t) => t.dataset.open && opens(t.dataset.open)), n = panel < 0 ? tabs.findIndex((t) => t.hasAttribute('aria-current')) : panel;
      tabs.forEach((t, i) => t.classList.toggle('is-here', i === n));
      bar.style.setProperty('--on', n < 0 ? 0 : 1);
      if (n < 0) return;
      turn -= (n - was) * 72; was = n;
      bar.style.setProperty('--i', n); bar.style.setProperty('--turn', `${turn}deg`);
    }
    App.on('page', sync); App.on('layers', sync); sync();
  });
})(window.App);
