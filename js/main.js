/* Boot. Files only define things; this starts them in a fixed order. The pages wait for the catalogue and the saved cart / session. */
(function (App) {
  'use strict';
  const { $, api, store, errorBox } = App;
  App.start(['countdown', 'overlays', 'header', 'tabbar', 'pattern']);
  let started = false;
  function boot() {
    $('#main').innerHTML = '<div class="blank" role="status"><span class="spinner" aria-hidden="true"></span><span class="sr">در حال بارگذاری…</span></div>';
    return api.catalog.list()
      .then((list) => { App.setCatalog(list); return store.restore(); })
      .then(() => {
        if (started) return; started = true;
        App.start(['cards', 'search', 'compare', 'advisor', 'popups', 'cart', 'account', 'router']);
        App.syncBadges(); App.scheduleWelcome(); App.emit('ready');
      })
      .catch((err) => {
        if (!(err instanceof api.ApiError)) throw err;   // a real bug: let it surface
        $('#main').innerHTML = '<div class="blank" id="catalog-err"></div>';
        errorBox($('#catalog-err'), 'فهرست فرش‌ها بارگذاری نشد. ' + api.message(err), boot);
      });
  }
  boot();
})(window.App);
