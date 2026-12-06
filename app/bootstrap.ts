import './globals.css';
import './platform.css';
import './liquid-glass.css';
import './seo.css';
import './catalog-refinement.css';
import './catalog-hubs.css';
import './hero-banner.css';
import './themes.css';

// Let the readable, styled server response paint before evaluating React and
// the selected workspace. Hidden tabs cannot rely on animation-frame delivery.
let started = false;
const start = () => {
  if (started) return;
  started = true;
  void import('./main');
};
if (document.visibilityState === 'hidden') start();
else {
  requestAnimationFrame(() => requestAnimationFrame(start));
  // Keep enhancement available if frames are suspended after this check.
  setTimeout(start, 1000);
}
