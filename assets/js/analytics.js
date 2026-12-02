// ==========================================================================
// PostHog analytics for index.html
// --------------------------------------------------------------------------
// - One $pageview per page of the site (about, research, ...), plus
//   $pageleave, so PostHog can work out time on page.
// - Never runs on localhost. To test locally anyway, run this once in the
//   browser console and reload:   localStorage.setItem('analytics_test', '1')
//   (and localStorage.removeItem('analytics_test') to turn it back off).
// ==========================================================================
(function () {
  var POSTHOG_KEY = 'phc_CAVfDwCvKZwTEs4VAPtnYJMXmBUYA48fj533fQ5BacVd';
  var POSTHOG_HOST = 'https://us.i.posthog.com';

  function isLocal() {
    var h = location.hostname;
    return location.protocol === 'file:' || h === '' || h === 'localhost' || h === '0.0.0.0' ||
      h === '[::1]' || /^127\./.test(h) || /\.local$/.test(h);
  }
  function testOverride() {
    try { return localStorage.getItem('analytics_test') === '1'; } catch (err) { return false; }
  }
  if (isLocal() && !testOverride()) return;

  if (POSTHOG_KEY.indexOf('REPLACE_ME') !== -1 && window.console) {
    console.warn('analytics.js: POSTHOG_KEY is still the placeholder, PostHog will reject events.');
  }

  // --- PostHog loader ---------------------------------------------------------
  // Same idea as PostHog's standard snippet: window.posthog is a stub that
  // queues calls until array.js has loaded.
  var METHODS = ('capture register register_once unregister identify alias reset group ' +
    'opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing ' +
    'get_distinct_id get_session_id onFeatureFlags isFeatureEnabled getFeatureFlag ' +
    'reloadFeatureFlags setPersonProperties debug').split(' ');
  var ph = window.posthog || [];
  if (!ph.__SV) {
    window.posthog = ph;
    ph._i = [];
    ph.init = function (key, config, name) {
      var target = ph;
      if (name !== undefined) target = ph[name] = []; else name = 'posthog';
      target.people = target.people || [];
      METHODS.forEach(function (method) {
        target[method] = function () {
          target.push([method].concat(Array.prototype.slice.call(arguments, 0)));
        };
      });
      var script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = config.api_host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';
      var first = document.getElementsByTagName('script')[0];
      first.parentNode.insertBefore(script, first);
      ph._i.push([key, config, name]);
    };
    ph.__SV = 1;
  }

  ph.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    capture_pageview: false,            // sent by hand below, once per page of the site
    capture_pageleave: true,            // time on page
    disable_session_recording: true,    // no session replay
    // Clicks on links and buttons only. No 'change' or 'submit' events, so
    // nothing from form fields is ever captured.
    autocapture: {
      dom_event_allowlist: ['click'],
      element_allowlist: ['a', 'button']
    }
  });

  // index.html fires 'pagechange' whenever it shows a different page
  // (about, news, education, experience, research, talks, personal),
  // including the first one on load.
  var lastPage = null;
  document.addEventListener('pagechange', function (e) {
    var page = e.detail && e.detail.page;
    if (!page || page === lastPage) return;
    var props = { page: page };
    if (lastPage) props.prev_page = lastPage;
    lastPage = page;
    // Also a super property, so clicks and $pageleave say which page they were on.
    window.posthog.register({ page: page });
    window.posthog.capture('$pageview', props);
  });
})();
