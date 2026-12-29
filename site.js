// Clips: play only while on screen, and not by themselves for people who
// asked their device for less motion.
{
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clips = document.querySelectorAll('video');
const hero = document.getElementById('hero'), still = document.getElementById('still');
let paused = calm;
const label = () => { if (still) { still.textContent = paused ? 'Play video' : 'Pause video'; still.setAttribute('aria-pressed', paused); } };
const seen = new IntersectionObserver(list => { for (const {target: v, isIntersecting: on} of list) {
  if (!on) v.pause();
  else if (v == hero ? !paused : !calm) v.play().catch(() => {});
} }, {threshold: .15});
for (const v of clips) { if (calm) { v.autoplay = false; v.pause(); } seen.observe(v); }
if (still) still.onclick = () => { paused = !paused; label(); if (paused) hero.pause(); else hero.play().catch(() => {}); };
label();
document.querySelector('.pick [aria-current]')?.scrollIntoView({block: 'nearest', inline: 'center'});
}
