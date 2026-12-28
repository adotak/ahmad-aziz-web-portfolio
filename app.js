// The main switch cuts the power: projects that need a connection go dark.
const main = document.getElementById('power');
const bar = document.getElementById('outage-bar');
const status = document.getElementById('status');
const hint = document.getElementById('hint');
const theme = document.querySelector('meta[name="theme-color"]');

function setPower(on) {
  document.documentElement.classList.toggle('power-cut', !on);
  main.setAttribute('aria-checked', String(on));
  bar.hidden = on;
  theme.content = on ? '#bcd8cb' : '#13233a';
  hint.textContent = on
    ? 'Flip the main switch to see what still works.'
    : 'The lit switches still work. Press one to see how.';
  status.textContent = on ? 'Power is back.' : `Power cut. ${bar.querySelector('p').textContent}`;
}

main.addEventListener('click', () => setPower(main.getAttribute('aria-checked') !== 'true'));
document.getElementById('restore').addEventListener('click', () => {
  setPower(true);
  main.focus({ preventScroll: true });
});
