// --- Hikes map (personal page) ---------------------------------------------------
// The hike list lives in personal.html (window.HIKES). Each entry: lat, lng, name,
// notes, photo. A missing photo just leaves the popup without a picture.
(function () {
  const el = document.getElementById('hikes-map');
  if (!el || !window.L || !window.HIKES) return;
  const map = L.map(el, { scrollWheelZoom: false });
  // CARTO's map tiles (built on OpenStreetMap data). Unlike OpenStreetMap's own
  // servers they also load when the page is opened straight from a file.
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    subdomains: 'abcd',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  }).addTo(map);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pts = [];
  HIKES.forEach((h) => {
    const m = L.circleMarker([h.lat, h.lng], { radius: 8, color: '#FFFFFF', weight: 2, fillColor: '#2D5238', fillOpacity: 1 }).addTo(map);
    const photo = h.photo ? `<img src="${esc(h.photo)}" alt="${esc(h.name)}" onerror="this.remove()">` : '';
    m.bindPopup(`<div class="hike-pop">${photo}<b>${esc(h.name)}</b>${esc(h.notes || '')}</div>`, { maxWidth: 220 });
    m.on('popupopen', () => m.setStyle({ fillColor: '#C08A2E' }));
    m.on('popupclose', () => m.setStyle({ fillColor: '#2D5238' }));
    pts.push([h.lat, h.lng]);
  });
  map.fitBounds(pts, { padding: [24, 24] });
})();
