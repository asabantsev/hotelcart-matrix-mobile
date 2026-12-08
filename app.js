// The hotel’s tour button takes visitors to the prices on the same page.
const matrix = document.getElementById('matrix');
const hotel = document.getElementById('hotel');
const hotelHeader = document.getElementById('hotel-header');
const matrixHeader = document.getElementById('matrix-header');
const tourPanel = hotel.querySelector('[class*="__floatingPanel"]');
const showMoreRooms = document.getElementById('show-more-rooms');

showMoreRooms.addEventListener('click', () => {
  const remainingRooms = document.querySelectorAll('#room-results > article[hidden]');
  for (const room of remainingRooms) room.hidden = false;
  showMoreRooms.hidden = true;
  remainingRooms[0].tabIndex = -1;
  remainingRooms[0].focus({ preventScroll: true });
  updateViewport();
});

function updateViewport() {
  const bounds = matrix.getBoundingClientRect();
  const visibleHeader = hotelHeader.hidden ? matrixHeader : hotelHeader;
  const headerBottom = visibleHeader.getBoundingClientRect().bottom;
  const inMatrix = bounds.top <= headerBottom + 1 && bounds.bottom > headerBottom + 1;
  hotelHeader.hidden = inMatrix;
  matrixHeader.hidden = !inMatrix;
  tourPanel.hidden = bounds.top < window.innerHeight && bounds.bottom > headerBottom;
}

function jumpTo(section) {
  history.replaceState(null, '', '#' + section.id);
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
  section.scrollIntoView();
  updateViewport();
}

tourPanel.querySelector('button').addEventListener('click', () => jumpTo(matrix));
window.addEventListener('scroll', updateViewport, { passive: true });
window.addEventListener('resize', updateViewport);
updateViewport();

// Restore dragging on the saved Swiper tracks without changing the markup,
// visible slides, or their initial positions from the source page.
for (const carousel of document.querySelectorAll('.swiper')) {
  const track = carousel.querySelector(':scope > .swiper-wrapper');
  if (!track || track.children.length < 2) continue;
  let drag;
  let moved = false;
  const translate = () => new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;

  function moveTo(offset, smooth) {
    const min = Math.min(0, carousel.clientWidth - track.scrollWidth);
    track.style.transitionDuration = smooth ? '200ms' : '0ms';
    track.style.transform = 'translate3d(' + Math.max(min, Math.min(0, offset)) + 'px, 0, 0)';
  }

  carousel.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { x: event.clientX, start: translate() };
    moved = false;
  });
  carousel.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const distance = event.clientX - drag.x;
    if (!moved && Math.abs(distance) < 6) return;
    if (!moved) carousel.setPointerCapture(event.pointerId);
    moved = true;
    moveTo(drag.start + distance, false);
  });

  function stopDrag() {
    drag = undefined;
  }
  carousel.addEventListener('pointerup', stopDrag);
  carousel.addEventListener('pointercancel', stopDrag);
  carousel.addEventListener('pointerleave', stopDrag);
  carousel.addEventListener('dragstart', (event) => event.preventDefault());

  const step = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
  carousel.addEventListener('click', (event) => {
    if (moved) {
      moved = false;
      event.stopImmediatePropagation();
      return;
    }
    const previous = event.target.closest('[class*="__navigationPrevMobile"], .swiper-button-prev');
    const next = event.target.closest('[class*="__navigationNextMobile"], .swiper-button-next');
    if (previous || next) moveTo(translate() + step() * (previous ? 1 : -1), true);
  }, { capture: true });
}
