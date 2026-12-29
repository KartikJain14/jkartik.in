// Replays and heatmaps come from Umami's recorder, a second script of 62 KB. It is asked for after the page has loaded, and only
// while "Replays" or "Heatmaps" is switched on for this website in Umami; with both off it is never downloaded.
// It begins only once the counter has had an answer, so it follows the same rule: jkartik.in, and no browser with umami.disabled.
// Never recorded: a browser that asks not to be tracked, or one that saves data. What someone types reaches Umami as stars, and
// an element with class="rr-block" is left out of the recording altogether; use it wherever typed text is shown again.
const src = import.meta.env.PROD ? import.meta.env.PUBLIC_UMAMI_SRC : '';
const id = import.meta.env.PUBLIC_UMAMI_WEBSITE_ID;

type Asks = Navigator & { globalPrivacyControl?: boolean; connection?: { saveData?: boolean; effectiveType?: string } };
const { doNotTrack, globalPrivacyControl, connection } = navigator as Asks;
const off = () => { try { return !!localStorage.getItem('umami.disabled'); } catch { return false; } };

async function record() {
  try {
    const home = new URL('.', src).href;
    const on = await fetch(`${home}api/websites/${id}/recorder`, { credentials: 'omit' }).then((r) => r.json());
    if (!on.enabled) return;
    const script = document.createElement('script');
    script.src = `${home}recorder.js`;
    script.dataset.websiteId = id;
    document.head.append(script);
  } catch {}
}

if (src && id && location.hostname === 'jkartik.in' && doNotTrack !== '1' && !globalPrivacyControl && !connection?.saveData && !/2g/.test(connection?.effectiveType ?? '') && !off()) {
  const soon = () => ('requestIdleCallback' in window ? requestIdleCallback(record, { timeout: 2000 }) : setTimeout(record, 600));
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
}
