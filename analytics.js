(() => {
  const websiteId = "566505a2-0db4-4dc0-9f96-84a6f3442990";
  const { hostname, pathname } = window.location;
  const onNetlify = hostname === "leenmustafa.netlify.app";
  const onGitHubPages = hostname === "leenmustafa02.github.io"
    && (pathname === "/portfolio" || pathname.startsWith("/portfolio/"));

  if (!websiteId || (!onNetlify && !onGitHubPages)) return;

  // Keep campaign attribution and strip other URL parameters and fragments.
  window.filterPortfolioAnalytics = (_type, payload) => {
    const url = new URL(payload.url, window.location.origin);
    const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_id", "utm_content", "utm_term"];

    for (const key of [...url.searchParams.keys()]) {
      if (!campaignKeys.includes(key)) url.searchParams.delete(key);
    }

    return {
      ...payload,
      url: url.href,
      referrer: payload.referrer?.split(/[?#]/, 1)[0] || "",
    };
  };

  const tracker = document.createElement("script");
  const analyticsHost = "https://leenmustafa.netlify.app/analytics";
  tracker.src = `${analyticsHost}/script.js`;
  tracker.async = true;
  tracker.dataset.websiteId = websiteId;
  tracker.dataset.hostUrl = analyticsHost;
  tracker.dataset.doNotTrack = "true";
  tracker.dataset.excludeHash = "true";
  tracker.dataset.beforeSend = "filterPortfolioAnalytics";
  document.head.append(tracker);

  // Umami sends these events with keepalive, so links keep their native behavior.
  function trackLink(event) {
    if (event.button > 1 || !(event.target instanceof Element)) return;
    const link = event.target.closest("a[data-analytics-event]");
    if (!link) return;

    const { analyticsEvent, analyticsItem } = link.dataset;
    const properties = { locale: document.documentElement.lang };
    if (analyticsItem) properties.item = analyticsItem;
    window.umami?.track(analyticsEvent, properties);
  }

  document.addEventListener("click", trackLink);
  document.addEventListener("auxclick", trackLink);
})();
