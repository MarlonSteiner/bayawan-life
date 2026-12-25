// All artwork is drawn here as SVG, in a soft hand-inked isometric style.
import { GROUPS, CCW } from './data.js';

export const C = {
  ink: '#4a3428', cream: '#fdf6e6', wall: '#f5e4c8', wallSh: '#dfc6a0', roof: '#c4684b',
  glass: '#acdcea', glassSh: '#86c4d6', leaf: '#8dc26c', leafD: '#629e50', blossom: '#f7a9a4',
  water: '#93d7e2', waterD: '#69bccd', grass: '#c8de92', grassD: '#a9c873', stone: '#e0d8c7', stoneD: '#c9bea8',
  wood: '#b07650', woodD: '#8a5638', sun: '#ffcf6b',
};
const S = 0.5, K = 0.866;

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (amt < 0 ? c * amt : (255 - c) * amt))));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map((c) => c.toString(16).padStart(2, '0')).join('');
}

const pts = (a) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;

// ---------- isometric buildings ----------
// Returns { svg, w, h } where the sprite's anchor (ground contact) is at bottom-centre.
export function building(o) {
  const { w = 40, d = 40, h = 50, wall = C.wall, roof = C.roof, type = 'gable', rh = 16, win = 'house', accent = null, ink = C.ink } = o;
  const P = (x, y, z) => [(x - y) * K, (x + y) * S - z];
  const sh = o.wallSh || shade(wall, -0.16);
  const out = [];
  const L = (u0, v0, u1, v1, f, ex = '') => out.push(poly([P(u0, d, v0), P(u1, d, v0), P(u1, d, v1), P(u0, d, v1)], f, ex));
  const R = (u0, v0, u1, v1, f, ex = '') => out.push(poly([P(w, u0, v0), P(w, u1, v0), P(w, u1, v1), P(w, u0, v1)], f, ex));
  // shadow
  out.push(`<ellipse cx="${((w - d) * K) / 2}" cy="${((w + d) * S) / 2 + 4}" rx="${(w + d) * 0.62}" ry="${(w + d) * 0.3}" fill="${ink}" opacity=".13"/>`);
  // walls
  out.push(poly([P(0, d, 0), P(w, d, 0), P(w, d, h), P(0, d, h)], wall));
  out.push(poly([P(w, 0, 0), P(w, d, 0), P(w, d, h), P(w, 0, h)], sh));
  // windows
  const glassL = C.glass, glassR = C.glassSh, frame = C.cream;
  if (win === 'tower') {
    const fl = Math.max(2, Math.floor((h - 6) / 9));
    for (let r = 0; r < fl; r++) {
      const v0 = 5 + r * ((h - 8) / fl), v1 = v0 + ((h - 8) / fl) * 0.62;
      for (let u = 4; u + 5 <= w - 2; u += 8) L(u, v0, u + 5, v1, glassL);
      for (let u = 4; u + 5 <= d - 2; u += 8) R(u, v0, u + 5, v1, glassR);
    }
  } else if (win === 'mall') {
    L(3, 3, w - 3, h * 0.42, glassL); R(3, 3, d - 3, h * 0.42, glassR);
    L(4, h * 0.56, w - 4, h - 3, accent || C.roof);
  } else if (win === 'house') {
    const dw = Math.min(8, w * 0.22);
    L(w * 0.14, 0, w * 0.14 + dw, Math.min(15, h * 0.6), C.wood);
    if (w > 22) L(w * 0.52, h * 0.38, w * 0.52 + Math.min(11, w * 0.3), h * 0.38 + Math.min(10, h * 0.42), glassL, `stroke="${frame}" stroke-width="1.6"`);
    if (d > 16) R(d * 0.3, h * 0.38, d * 0.3 + Math.min(11, d * 0.36), h * 0.38 + Math.min(10, h * 0.42), glassR, `stroke="${frame}" stroke-width="1.6"`);
  } else if (win === 'stone') {
    for (let u = 3; u < w - 3; u += 9) L(u, h * 0.3, u + 4, h * 0.3 + 4, shade(wall, -0.12));
    L(w / 2 - 5, 0, w / 2 + 5, h * 0.7, C.ink, 'opacity=".7"');
  }
  // roofs
  if (type === 'gable') {
    const o2 = 3;
    out.push(poly([P(0, 0, h), P(w, 0, h), P(w, d / 2, h + rh), P(0, d / 2, h + rh)], shade(roof, -0.22)));
    out.push(poly([P(w, 0, h), P(w, d, h), P(w, d / 2, h + rh)], sh));
    out.push(poly([P(-o2, d + o2, h - 2), P(w + o2, d + o2, h - 2), P(w + o2, d / 2, h + rh), P(-o2, d / 2, h + rh)], roof));
    for (let k = 1; k < 3; k++) {
      const t = k / 3, yy = d + o2 - (d / 2 + o2) * t, zz = h - 2 + (rh + 2) * t;
      out.push(`<polyline points="${pts([P(-o2, yy, zz), P(w + o2, yy, zz)])}" fill="none" stroke="${shade(roof, -0.25)}" stroke-width="1.2"/>`);
    }
  } else if (type === 'flat' || type === 'antenna' || type === 'helipad') {
    out.push(poly([P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)], roof));
    out.push(poly([P(2.5, 2.5, h), P(w - 2.5, 2.5, h), P(w - 2.5, d - 2.5, h), P(2.5, d - 2.5, h)], shade(roof, -0.12), 'stroke="none"'));
    if (type === 'antenna') {
      const a = P(w / 2, d / 2, h), b = P(w / 2, d / 2, h + 16);
      out.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${ink}" stroke-width="2"/><circle cx="${b[0]}" cy="${b[1]}" r="2.6" fill="${accent || '#e2584f'}"/><circle class="blink" cx="${b[0]}" cy="${b[1]}" r="5" fill="#ff7a6b" opacity=".0" stroke="none"/>`);
    }
    if (type === 'helipad') {
      const c = P(w / 2, d / 2, h);
      out.push(`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${w * 0.3}" ry="${w * 0.17}" fill="none" stroke="${C.cream}" stroke-width="1.5"/>`);
    }
  } else if (type === 'cren') {
    out.push(poly([P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)], shade(wall, 0.15)));
    for (let u = 0; u < w; u += 8) {
      const b = [[u, d - 5], [u + 4, d - 5], [u + 4, d], [u, d]];
      out.push(poly([P(b[0][0], b[0][1], h + 5), P(b[1][0], b[1][1], h + 5), P(b[2][0], b[2][1], h + 5), P(b[3][0], b[3][1], h + 5)], shade(wall, 0.15)));
      out.push(poly([P(u, d, h), P(u + 4, d, h), P(u + 4, d, h + 5), P(u, d, h + 5)], wall));
    }
  } else if (type === 'dome') {
    out.push(poly([P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)], shade(wall, 0.1)));
    const c = P(w / 2, d / 2, h), r = Math.min(w, d) * 0.42;
    out.push(`<path d="M${c[0] - r},${c[1]} a${r},${r * 1.05} 0 0 1 ${2 * r},0 z" fill="${roof}"/>`);
    out.push(`<line x1="${c[0]}" y1="${c[1] - r * 1.05}" x2="${c[0]}" y2="${c[1] - r * 1.05 - 9}" stroke="${ink}" stroke-width="1.6"/><line x1="${c[0] - 3.5}" y1="${c[1] - r * 1.05 - 6}" x2="${c[0] + 3.5}" y2="${c[1] - r * 1.05 - 6}" stroke="${ink}" stroke-width="1.6"/>`);
  } else if (type === 'pagoda') {
    const o2 = 6;
    out.push(poly([P(-o2, -2, h), P(w + o2, -2, h), P(w + o2, d + 2, h), P(-o2, d + 2, h)], shade(roof, -0.15)));
    const a = P(-o2, d + 2, h), b = P(w + o2, d + 2, h), t1 = P(w * 0.15, d / 2, h + rh), t2 = P(w * 0.85, d / 2, h + rh);
    out.push(`<path d="M${a[0]},${a[1] - 5} Q${t1[0] - 4},${t1[1] + 6} ${t1[0]},${t1[1]} L${t2[0]},${t2[1]} Q${t2[0] + 4},${t2[1] + 6} ${b[0]},${b[1] - 5} L${b[0]},${b[1]} L${a[0]},${a[1]} z" fill="${roof}"/>`);
  }
  if (o.sign) {
    const c = P(w * 0.5, d, h * 0.78);
    out.push(`<rect x="${c[0] - o.sign.length * 3.4 - 4}" y="${c[1] - 6}" width="${o.sign.length * 6.8 + 8}" height="11" rx="3" fill="${C.cream}" transform="skewY(30) translate(0 ${-c[0] * 0.577})"/><text x="${c[0]}" y="${c[1] + 2.8}" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="8.5" fill="${ink}" stroke="none" transform="skewY(30) translate(0 ${-c[0] * 0.577})">${o.sign}</text>`);
  }
  const minX = -d * K - 8, maxX = w * K + 8, minY = -h - rh - 22, maxY = (w + d) * S + 10;
  return {
    w: maxX - minX, h: maxY - minY,
    svg: `<svg viewBox="${minX} ${minY} ${maxX - minX} ${maxY - minY}" xmlns="http://www.w3.org/2000/svg"><g stroke="${ink}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${out.join('')}</g></svg>`,
  };
}

export function tree(blossom = true, s = 1) {
  const dots = blossom ? [[-9, -40], [8, -46], [12, -30], [-4, -27], [-14, -31], [2, -52]]
    .map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="2.3" fill="${C.blossom}"/><circle r="1" fill="#fff6" stroke="none"/></g>`).join('') : '';
  const svg = `<svg viewBox="-30 -66 60 72" xmlns="http://www.w3.org/2000/svg"><g stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round">
    <ellipse cx="0" cy="2" rx="16" ry="5" fill="${C.ink}" opacity=".13" stroke="none"/>
    <path d="M-4,2 L-3,-18 L3,-18 L4,2 Z" fill="${C.wood}"/>
    <path d="M-20,-24 C-30,-30 -24,-46 -14,-46 C-14,-60 6,-64 12,-54 C24,-56 28,-40 20,-32 C26,-22 12,-14 4,-18 C-2,-12 -18,-14 -20,-24 Z" fill="${C.leaf}"/>
    <path d="M-12,-22 C-6,-18 4,-18 10,-22" fill="none" stroke="${C.leafD}" stroke-width="1.4"/>
    ${dots}</g></svg>`;
  return { svg, w: 60 * s, h: 72 * s };
}

// The Philippine flag on a tall pole, waving: blue over red, a white triangle with the golden sun and three stars.
export function flagpole(s = 1) {
  const star = (x, y, r) => {
    const p = Array.from({ length: 10 }, (_, k) => {
      const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r;
      return `${(x + Math.cos(a) * rr).toFixed(2)},${(y + Math.sin(a) * rr).toFixed(2)}`;
    }).join(' ');
    return `<polygon points="${p}" fill="#fcd116" stroke="none"/>`;
  };
  const rays = Array.from({ length: 8 }, (_, k) => {
    const a = (k * Math.PI) / 4;
    return `<path d="M${(11 + Math.cos(a) * 5.4).toFixed(2)},${(18 + Math.sin(a) * 5.4).toFixed(2)} L${(11 + Math.cos(a) * 8.6).toFixed(2)},${(18 + Math.sin(a) * 8.6).toFixed(2)}" stroke="#fcd116" stroke-width="2.2" stroke-linecap="round"/>`;
  }).join('');
  const W = 72, H = 36, T = H * 0.866;
  const svg = `<svg viewBox="-16 -150 100 156" xmlns="http://www.w3.org/2000/svg" overflow="visible">
    <defs>
      <clipPath id="ph-flag-clip"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath>
      <linearGradient id="ph-flag-sheen" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".28"/>
        <stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".72" stop-color="${C.ink}" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    <ellipse cx="2" cy="2" rx="16" ry="5" fill="${C.ink}" opacity=".14"/>
    <g stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round">
      <path d="M-10,2 L-7,-6 L9,-6 L12,2 Z" fill="${C.stone}"/>
      <rect x="-1.6" y="-146" width="3.6" height="141" fill="#e9e4da"/>
      <circle cx="0.2" cy="-148" r="3.6" fill="#f2c443"/>
    </g>
    <g transform="translate(2 -144)">
      <g>
        <animateTransform attributeName="transform" type="skewY" values="0;5;-2;3;0" dur="3.2s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="scale" values="1 1;.93 1;.98 1;.95 1;1 1" dur="3.2s" repeatCount="indefinite" additive="sum"/>
        <g clip-path="url(#ph-flag-clip)">
          <rect x="0" y="0" width="${W}" height="${H / 2}" fill="#0038a8"/>
          <rect x="0" y="${H / 2}" width="${W}" height="${H / 2}" fill="#ce1126"/>
          <polygon points="0,0 ${T.toFixed(2)},${H / 2} 0,${H}" fill="#fff"/>
          <circle cx="11" cy="18" r="4.4" fill="#fcd116"/>${rays}
          ${star(3.6, 3.8, 2.3)}${star(3.6, 32.2, 2.3)}${star(T - 4.6, 18, 2.3)}
          <rect x="-${W}" y="0" width="${W * 2}" height="${H}" fill="url(#ph-flag-sheen)">
            <animate attributeName="x" values="-${W};0" dur="1.6s" repeatCount="indefinite"/></rect>
        </g>
        <rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
      </g>
    </g></svg>`;
  return { svg, w: 100 * s, h: 156 * s };
}

export function palm(s = 1) {
  const svg = `<svg viewBox="-34 -84 68 90" xmlns="http://www.w3.org/2000/svg"><g stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="2" cy="2" rx="14" ry="4.5" fill="${C.ink}" opacity=".13" stroke="none"/>
    <path d="M-3,2 C-2,-24 2,-46 8,-62 L13,-60 C8,-44 4,-22 4,2 Z" fill="${C.wood}"/>
    <path d="M-1,-14 L5,-15 M0,-28 L6,-28 M2,-42 L8,-41" stroke="${C.woodD}" stroke-width="1.3"/>
    <path d="M10,-62 C0,-74 -18,-72 -28,-60 C-16,-66 -4,-64 10,-62 Z" fill="${C.leaf}"/>
    <path d="M10,-62 C20,-76 34,-72 34,-56 C26,-66 18,-64 10,-62 Z" fill="${C.leaf}"/>
    <path d="M10,-62 C2,-56 -8,-44 -10,-34 C-2,-46 4,-54 10,-62 Z" fill="${C.leafD}"/>
    <path d="M10,-62 C20,-56 26,-46 26,-36 C20,-46 16,-54 10,-62 Z" fill="${C.leafD}"/>
    <path d="M10,-62 C6,-76 12,-84 20,-82 C14,-76 12,-70 10,-62 Z" fill="${C.leaf}"/>
    <circle cx="8" cy="-60" r="3" fill="#a5683f"/><circle cx="13" cy="-59" r="3" fill="#a5683f"/></g></svg>`;
  return { svg, w: 68 * s, h: 90 * s };
}

// A Tawo-Tawo: the scarecrow of Bayawan's fiesta, in a checked shirt and a salakot hat.
export function tawotawo(s = 1, shirt = '#e2584f') {
  const straw = '#e0b64e';
  const svg = `<svg viewBox="-36 -98 72 104" xmlns="http://www.w3.org/2000/svg"><g stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="0" cy="2" rx="14" ry="4.5" fill="${C.ink}" opacity=".13" stroke="none"/>
    <path d="M-2,2 L-2,-58 L2,-58 L2,2 Z" fill="${C.wood}"/>
    <path d="M-29,-50 L29,-50 L29,-46 L-29,-46 Z" fill="${C.wood}"/>
    <path d="M-29,-48 l-5,-5 M-29,-48 l-6,0 M-29,-48 l-5,5 M29,-48 l5,-5 M29,-48 l6,0 M29,-48 l5,5" stroke="${straw}" stroke-width="2.2"/>
    <path d="M-25,-53 L25,-53 L23,-42 L12,-42 L12,-21 L-12,-21 L-12,-42 L-23,-42 Z" fill="${shirt}"/>
    <path d="M-6,-52 L-6,-22 M6,-52 L6,-22 M-11,-33 L11,-33 M-22,-47 L22,-47" stroke="#fdf6e6" stroke-width="1.6" opacity=".7"/>
    <path d="M-9,-21 l-2,7 M-4,-21 l-1,8 M3,-21 l1,8 M8,-21 l2,7" stroke="${straw}" stroke-width="2.2"/>
    <circle cx="0" cy="-62" r="10.5" fill="#ecd39f"/>
    ${face(0, -61, 0.55)}
    <path d="M-19,-69 Q0,-94 19,-69 Q0,-64 -19,-69 Z" fill="#d1a76b"/>
    <path d="M-12,-72 Q0,-80 12,-72" fill="none" stroke="#b08850" stroke-width="1.3"/></g></svg>`;
  return { svg, w: 72 * s, h: 104 * s };
}

// ---------- tokens ----------
const face = (x, y, s = 1, blush = '#f59b9b') => `
  <g transform="translate(${x} ${y}) scale(${s})" stroke="none">
    <g class="eyes"><ellipse cx="-7" cy="0" rx="2.3" ry="2.9" fill="${C.ink}"/><ellipse cx="7" cy="0" rx="2.3" ry="2.9" fill="${C.ink}"/>
    <circle cx="-6.3" cy="-1" r=".8" fill="#fff"/><circle cx="7.7" cy="-1" r=".8" fill="#fff"/></g>
    <ellipse cx="-12" cy="5" rx="3.6" ry="2.2" fill="${blush}" opacity=".85"/><ellipse cx="12" cy="5" rx="3.6" ry="2.2" fill="${blush}" opacity=".85"/>
    <path d="M-3,4 Q0,7 3,4" fill="none" stroke="${C.ink}" stroke-width="1.6" stroke-linecap="round"/></g>`;

const JEEP_SIGN = (x) => `<text x="${x}" y="25.6" text-anchor="middle" font-size="5.6" font-weight="800" font-family="Fredoka,sans-serif" fill="${C.ink}" stroke="none">BAYAWAN</text>`;
// Vehicles are drawn facing right. Played clockwise they drive right to left on screen, so the token mirrors them.
const VEHICLES = new Set(CCW ? [] : ['jeepney', 'trike']);

const TOKEN_ART = {
  jeepney: `
    <path d="M10,34 Q10,26 18,26 L66,26 Q72,26 72,32 L72,36 L10,36 Z" fill="#eef0f2"/>
    <rect x="22" y="19" width="34" height="8" rx="3" fill="#f2c443"/>${JEEP_SIGN(39)}
    <path d="M12,36 L72,36 L72,46 L88,52 Q92,54 92,60 L92,74 L12,74 Q8,74 8,70 L8,40 Q8,36 12,36 Z" fill="#e2584f"/>
    <path d="M8,58 L92,58 L92,63 L8,63 Z" fill="#f2c443"/><path d="M8,63 L92,63 L92,67 L8,67 Z" fill="#4a86d6"/>
    <rect x="13" y="40" width="11" height="12" rx="3" fill="${C.glass}"/><rect x="27" y="40" width="11" height="12" rx="3" fill="${C.glass}"/>
    <rect x="41" y="40" width="11" height="12" rx="3" fill="${C.glass}"/><rect x="55" y="40" width="13" height="12" rx="3" fill="${C.glass}"/>
    <path d="M74,40 L84,47 L74,47 Z" fill="${C.glass}"/>
    <path d="M86,46 l3,-8 l2,3 l2,-2 l-1,7 z" fill="#d9dde2"/>
    <circle cx="89" cy="56" r="3" fill="#fff7c2"/>
    <circle cx="27" cy="75" r="9" fill="#4b4444"/><circle cx="27" cy="75" r="3.5" fill="#d9dde2"/>
    <circle cx="74" cy="75" r="9" fill="#4b4444"/><circle cx="74" cy="75" r="3.5" fill="#d9dde2"/>`,
  puspin: `
    <path d="M70,70 C88,66 90,46 80,40" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>
    <path d="M70,70 C88,66 90,46 80,40" fill="none" stroke="#f3a24f" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M28,82 C20,82 20,58 30,48 L70,48 C80,58 80,82 72,82 Z" fill="#f3a24f"/>
    <path d="M36,82 C36,70 64,70 64,82 Z" fill="#fde7c8"/>
    <path d="M22,32 L24,8 L40,20 Z" fill="#f3a24f"/><path d="M78,32 L76,8 L60,20 Z" fill="#f3a24f"/>
    <path d="M27,24 L28,14 L35,20 Z" fill="#f7b9b0" stroke="none"/><path d="M73,24 L72,14 L65,20 Z" fill="#f7b9b0" stroke="none"/>
    <ellipse cx="50" cy="38" rx="30" ry="24" fill="#f3a24f"/>
    <path d="M43,15 L45,23 M50,14 L50,22 M57,15 L55,23" stroke="#c97a2e" stroke-width="2.4"/>
    ${face(50, 38, 1.05)}
    <path d="M44,44 l-14,-2 M44,46 l-13,3 M56,44 l14,-2 M56,46 l13,3" stroke="${C.ink}" stroke-width="1" opacity=".6"/>`,
  halohalo: `
    <path d="M24,40 L76,40 L68,82 Q67,86 62,86 L38,86 Q33,86 32,82 Z" fill="#eaf6fb" opacity=".95"/>
    <path d="M28,62 L72,62 L68,82 Q67,86 62,86 L38,86 Q33,86 32,82 Z" fill="#9b7ed8"/>
    <path d="M26,52 L74,52 L72,62 L28,62 Z" fill="#e2584f"/>
    <circle cx="34" cy="57" r="2" fill="#f2c443" stroke="none"/><circle cx="46" cy="58" r="2" fill="#7cc06a" stroke="none"/><circle cx="60" cy="56" r="2" fill="#f2c443" stroke="none"/>
    <path d="M22,42 C22,24 78,24 78,42 Z" fill="#fff"/>
    <rect x="34" y="20" width="16" height="11" rx="2.5" fill="#f8cf55"/><path d="M34,22 L50,22" stroke="#c98f2a" stroke-width="2"/>
    <circle cx="61" cy="24" r="10" fill="#8d6cc9"/>
    <path d="M70,8 L64,40" stroke="${C.ink}" stroke-width="3"/><path d="M70,8 L64,40" stroke="#f2c443" stroke-width="1.4"/>
    ${face(50, 72, 0.9, '#f7b0cc')}`,
  mangga: `
    <path d="M72,22 C70,14 78,8 86,10 C82,16 80,20 72,22 Z" fill="#7cc06a"/>
    <path d="M60,22 L64,14" stroke="${C.ink}" stroke-width="3"/>
    <path d="M30,30 C46,12 82,20 82,50 C82,74 64,88 44,86 C22,84 14,62 22,46 C26,38 26,36 30,30 Z" fill="#f6c443"/>
    <path d="M30,34 C40,24 56,22 62,26" fill="none" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/>
    <path d="M66,74 C74,66 78,58 78,50" fill="none" stroke="#e79a2e" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    ${face(50, 56, 1.05)}`,
  pandesal: `
    <path d="M14,64 C10,40 30,26 50,26 C70,26 90,40 86,64 C84,78 70,84 50,84 C30,84 16,78 14,64 Z" fill="#d8955a"/>
    <path d="M22,48 C28,34 44,30 50,30 C62,30 76,36 80,48 C68,42 32,42 22,48 Z" fill="#f0d3a0"/>
    <g fill="#fff3d6" stroke="none"><circle cx="34" cy="38" r="1.5"/><circle cx="44" cy="35" r="1.3"/><circle cx="58" cy="35" r="1.5"/><circle cx="68" cy="39" r="1.3"/><circle cx="51" cy="39" r="1.2"/></g>
    <path d="M20,70 C36,78 64,78 80,70 L82,76 C64,86 36,86 18,76 Z" fill="#33a99b"/>
    <path d="M70,74 L78,88 L84,84 L76,72" fill="#33a99b"/>
    ${face(50, 58, 1.05)}`,
  trike: `
    <path d="M8,40 Q8,30 18,30 L46,30 Q52,30 52,36 L52,40 Z" fill="#f2c443"/>
    <path d="M10,40 L52,40 L52,72 L10,72 Q6,72 6,68 L6,44 Q6,40 10,40 Z" fill="#4a86d6"/>
    <rect x="14" y="44" width="14" height="12" rx="3" fill="${C.glass}"/><rect x="31" y="44" width="15" height="12" rx="3" fill="${C.glass}"/>
    <path d="M6,62 L52,62 L52,66 L6,66 Z" fill="#fff"/>
    <path d="M52,58 L72,58 L84,48" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
    <path d="M60,52 Q66,44 76,46 L74,58 L58,58 Z" fill="#e2584f"/>
    <path d="M82,44 l8,-4" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="86" cy="54" r="2.8" fill="#fff7c2"/>
    <circle cx="20" cy="76" r="8.5" fill="#4b4444"/><circle cx="20" cy="76" r="3" fill="#d9dde2"/>
    <circle cx="80" cy="74" r="10" fill="#4b4444"/><circle cx="80" cy="74" r="3.6" fill="#d9dde2"/>`,
};

export function tokenSVG(id, opts = {}) {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="tok-svg">
    ${opts.shadow === false ? '' : `<ellipse cx="50" cy="90" rx="34" ry="7" fill="${C.ink}" opacity=".18"/>`}
    <g stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${VEHICLES.has(id)
      ? `<g transform="matrix(-1 0 0 1 100 0)">${TOKEN_ART[id].replace(JEEP_SIGN(39), '')}</g>${id === 'jeepney' ? JEEP_SIGN(61) : ''}`
      : TOKEN_ART[id]}</g></svg>`;
}

// ---------- tile icons ----------
const flatIcon = (body, vb = '0 0 60 50') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><g stroke="${C.ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;

export function tileIcon(look, group) {
  const g = group ? GROUPS[group].color : C.roof;
  switch (look) {
    case 'stall': return building({ w: 30, d: 22, h: 14, roof: g, rh: 10, win: 'house' }).svg;
    case 'church': return building({ w: 30, d: 26, h: 26, roof: g, type: 'dome', win: 'stone', wall: '#efe0c4' }).svg;
    case 'fort': return building({ w: 44, d: 18, h: 16, type: 'cren', win: 'stone', wall: '#d8c7a6' }).svg;
    case 'arch': return building({ w: 36, d: 10, h: 22, roof: g, type: 'pagoda', rh: 10, win: 'stone', wall: '#e9c9a3' }).svg;
    case 'shop': return building({ w: 28, d: 26, h: 28, roof: g, rh: 14, win: 'house' }).svg;
    case 'cafe': return building({ w: 30, d: 26, h: 22, roof: g, type: 'flat', win: 'house' }).svg;
    case 'mall': return building({ w: 50, d: 34, h: 22, roof: shade(g, 0.35), type: 'flat', win: 'mall', accent: g }).svg;
    case 'store': return building({ w: 52, d: 32, h: 20, roof: '#e9e1d2', type: 'flat', win: 'mall', accent: g }).svg;
    case 'tower': return building({ w: 22, d: 22, h: 62, wall: '#e6eef0', wallSh: '#c9d8dd', roof: g, type: 'antenna', win: 'tower', accent: g }).svg;
    case 'villa': return building({ w: 34, d: 30, h: 18, roof: g, rh: 12, win: 'house', wall: '#fbf1de' }).svg;
    case 'market': return building({ w: 48, d: 30, h: 14, roof: g, rh: 9, win: 'house', wall: '#fbf1de' }).svg;
    case 'hall': return building({ w: 46, d: 26, h: 30, wall: '#fbf1de', roof: shade(g, 0.3), type: 'flat', win: 'tower' }).svg;
    case 'hut': return flatIcon(`
      <path d="M2,44 q5,-3 10,0 t10,0 t10,0 t10,0 t10,0 t10,0" fill="none" stroke="${C.waterD}"/>
      <path d="M15,42 L15,30 M35,42 L35,30" stroke-width="2.4"/>
      <rect x="11" y="20" width="28" height="12" fill="#ecd39f"/><rect x="22" y="23" width="7" height="9" fill="${C.wood}"/>
      <path d="M7,22 L25,8 L43,22 Z" fill="#c9a065"/><path d="M13,18 L37,18" stroke="#b08850" stroke-width="1.3"/>
      <path d="M40,36 Q48,41 58,34 L42,34 Z" fill="${g}"/>`);
    case 'beach': return flatIcon(`
      <path d="M2,8 L58,8 L58,26 Q30,33 2,26 Z" fill="${C.water}"/>
      <path d="M10,16 q4,-3 8,0 M34,14 q4,-3 8,0" fill="none" stroke="#fff" stroke-width="1.8"/>
      <path d="M2,26 Q30,33 58,26 L58,46 L2,46 Z" fill="#f5e2b0"/>
      <path d="M26,42 L32,20" stroke-width="2"/><path d="M19,24 Q31,8 45,18 Z" fill="${g}"/>
      <rect x="38" y="36" width="12" height="5" rx="2" fill="#fdf6e6"/>`);
    case 'falls': return flatIcon(`
      <path d="M4,44 Q8,20 20,12 L40,12 Q52,20 56,44 Z" fill="#a9c873"/>
      <circle cx="12" cy="18" r="7" fill="${C.leaf}"/><circle cx="49" cy="19" r="7" fill="${C.leaf}"/>
      <path d="M24,12 L36,12 L37,40 L23,40 Z" fill="${C.water}"/>
      <path d="M27.5,15 L27.5,36 M32.5,14 L32.5,38" stroke="#fff" stroke-width="1.8"/>
      <ellipse cx="30" cy="42" rx="17" ry="5" fill="${C.water}"/>
      <path d="M18,42 q3,-3 6,0 M36,42 q3,-3 6,0" fill="none" stroke="#fff" stroke-width="1.6"/>`);
    case 'falls7': return flatIcon(`
      <path d="M2,46 L2,30 L12,30 L12,22 L22,22 L22,13 L38,13 L38,22 L48,22 L48,30 L58,30 L58,46 Z" fill="${C.stoneD}"/>
      <circle cx="8" cy="22" r="6" fill="${C.leaf}"/><circle cx="52" cy="22" r="6" fill="${C.leaf}"/><circle cx="30" cy="8" r="6" fill="${C.leaf}"/>
      <path d="M25,13 L35,13 L35,22 L40,22 L40,30 L44,30 L44,40 L16,40 L16,30 L20,30 L20,22 L25,22 Z" fill="${C.water}"/>
      <path d="M20,22 L40,22 M16,30 L44,30" stroke="#fff" stroke-width="1.8"/>
      <ellipse cx="30" cy="42" rx="20" ry="5" fill="${C.water}"/>
      <path d="M17,42 q3,-3 6,0 M37,42 q3,-3 6,0" fill="none" stroke="#fff" stroke-width="1.6"/>`);
    case 'fallsjungle': return flatIcon(`
      <path d="M14,46 Q16,16 24,10 L36,10 Q44,16 46,46 Z" fill="#a08a72"/>
      <path d="M26,10 L34,10 L35,40 L25,40 Z" fill="${C.water}"/>
      <path d="M28.5,13 L28.5,37 M31.5,12 L31.5,38" stroke="#fff" stroke-width="1.6"/>
      <ellipse cx="30" cy="42" rx="14" ry="4.5" fill="${C.water}"/>
      <path d="M2,8 Q14,8 20,24 Q10,20 2,24 Z" fill="${C.leafD}"/><path d="M2,26 Q14,24 18,40 Q8,34 2,40 Z" fill="${C.leaf}"/>
      <path d="M58,6 Q46,8 40,24 Q50,20 58,24 Z" fill="${C.leaf}"/><path d="M58,26 Q46,26 42,42 Q52,36 58,42 Z" fill="${C.leafD}"/>
      <path d="M4,16 L16,20 M4,33 L15,36 M56,15 L44,20 M56,34 L45,38" stroke-width="1.3"/>`);
    case 'fallsgrotto': return flatIcon(`
      <path d="M2,46 Q4,10 22,6 L38,6 Q56,10 58,46 Z" fill="${C.stoneD}"/>
      <circle cx="9" cy="16" r="6" fill="${C.leaf}"/><circle cx="51" cy="14" r="6" fill="${C.leaf}"/>
      <path d="M26,6 L34,6 L34,38 L26,38 Z" fill="${C.water}"/><path d="M30,8 L30,36" stroke="#fff" stroke-width="1.8"/>
      <path d="M40,40 L40,28 Q46,20 52,28 L52,40 Z" fill="#8a7a6a"/>
      <path d="M43.5,40 L44.5,30 L47.5,30 L48.5,40 Z" fill="#fff" stroke-width="1.4"/><circle cx="46" cy="28.5" r="2.2" fill="#fff" stroke-width="1.4"/>
      <path d="M44,33 L48,33" stroke="#7fb4e6" stroke-width="1.6"/>
      <ellipse cx="28" cy="42" rx="17" ry="4.5" fill="${C.water}"/>
      <path d="M16,42 q3,-3 6,0 M32,42 q3,-3 6,0" fill="none" stroke="#fff" stroke-width="1.6"/>`);
    case 'fallswide': return flatIcon(`
      <path d="M2,40 L2,14 Q30,4 58,14 L58,40 Z" fill="#a9c873"/>
      <circle cx="7" cy="12" r="5" fill="${C.leaf}"/><circle cx="53" cy="12" r="5" fill="${C.leaf}"/>
      <path d="M9,12 Q30,6 51,12 L52,38 L8,38 Z" fill="${C.water}"/>
      <path d="M15,13 L15,34 M22,11 L22,36 M30,10 L30,35 M38,11 L38,36 M45,13 L45,34" stroke="#fff" stroke-width="1.6"/>
      <path d="M2,38 L58,38 L58,48 L2,48 Z" fill="${C.water}"/>
      <path d="M8,43 q4,-3 8,0 M26,43 q4,-3 8,0 M44,43 q4,-3 8,0" fill="none" stroke="#fff" stroke-width="1.6"/>`);
    case 'reserve': return flatIcon(`
      <path d="M2,36 L58,36 L58,48 L2,48 Z" fill="${C.water}"/>
      <path d="M8,42 q4,-3 8,0 M40,44 q4,-3 8,0" fill="none" stroke="#fff" stroke-width="1.6"/>
      <path d="M12,30 Q10,38 6,42 M14,30 L14,42 M16,30 Q18,38 22,42" fill="none" stroke="${C.woodD}" stroke-width="1.8"/>
      <path d="M40,28 Q38,38 34,42 M42,28 L42,42 M44,28 Q46,38 50,42" fill="none" stroke="${C.woodD}" stroke-width="1.8"/>
      <ellipse cx="14" cy="22" rx="12" ry="9" fill="${C.leafD}"/><ellipse cx="42" cy="20" rx="14" ry="10" fill="${C.leaf}"/>
      <ellipse cx="28" cy="26" rx="8" ry="6" fill="${C.leaf}"/>
      <path d="M24,8 q3,-3 6,0 q3,-3 6,0" fill="none" stroke-width="1.8"/>`);
    case 'pedicab': return flatIcon(`
      <path d="M4,26 Q4,16 14,16 L28,16 L28,26 Z" fill="${g}"/>
      <path d="M4,26 L28,26 L28,38 L6,38 Q4,38 4,36 Z" fill="#fdf6e6"/>
      <rect x="9" y="28" width="13" height="5" rx="2" fill="${g}"/>
      <path d="M28,34 L40,34 L46,22 M36,34 L40,22 L46,22 M38,20 L44,20 M46,22 L48,16 L53,16" fill="none" stroke-width="2.4"/>
      <circle cx="16" cy="41" r="6" fill="#4b4444"/><circle cx="16" cy="41" r="2.2" fill="#d9dde2"/>
      <circle cx="50" cy="38" r="8" fill="none" stroke="#4b4444" stroke-width="2.6"/><circle cx="36" cy="38" r="2" fill="#4b4444"/>`);
    case 'netcafe': return flatIcon(`
      <rect x="4" y="16" width="52" height="30" fill="#fdf6e6"/><rect x="2" y="6" width="56" height="10" rx="2" fill="${g}"/>
      <text x="30" y="14" text-anchor="middle" font-size="8" font-weight="800" font-family="Fredoka,sans-serif" fill="${C.ink}" stroke="none">NET</text>
      <rect x="10" y="20" width="18" height="13" rx="2" fill="#4b4444"/><rect x="12" y="22" width="14" height="9" rx="1" fill="#7fdb9a"/>
      <path d="M19,33 L19,37 M14,37 L24,37" stroke-width="2"/>
      <rect x="33" y="20" width="18" height="13" rx="2" fill="#4b4444"/><rect x="35" y="22" width="14" height="9" rx="1" fill="#ffb36b"/>
      <path d="M42,33 L42,37 M37,37 L47,37" stroke-width="2"/>
      <path d="M4,41 L56,41" stroke-width="2"/>`);
    case 'conv': return flatIcon(`
      <rect x="4" y="14" width="52" height="32" fill="#fdf6e6"/>
      <rect x="2" y="6" width="56" height="9" rx="2" fill="#fff"/>
      <path d="M3,9 L57,9" stroke="#f3a24f" stroke-width="2.4"/><path d="M3,12 L57,12" stroke="#5fb46a" stroke-width="2.4"/>
      <rect x="8" y="19" width="20" height="17" rx="1.5" fill="${C.glass}"/><rect x="32" y="19" width="10" height="27" fill="${C.glass}"/><rect x="42" y="19" width="10" height="27" fill="${C.glass}"/>
      <path d="M10,24 L26,24 M10,29 L26,29" stroke-width="1.4"/><circle cx="14" cy="22" r="1.4" fill="#e2584f" stroke="none"/><circle cx="21" cy="27" r="1.4" fill="#f2c443" stroke="none"/>
      <text x="18" y="44" text-anchor="middle" font-size="7" font-weight="800" font-family="Fredoka,sans-serif" fill="#e2584f" stroke="none">24H</text>`);
    case 'fastfood': return flatIcon(`
      <rect x="4" y="18" width="52" height="28" fill="#e2584f"/><path d="M2,18 L58,18 L54,10 L6,10 Z" fill="#f2c443"/>
      <rect x="8" y="23" width="26" height="15" rx="2" fill="${C.glass}"/><rect x="39" y="23" width="13" height="23" fill="${C.glass}"/>
      <path d="M10,38 L32,38" stroke-width="1.4"/>
      <path d="M16,34 Q15,28 21,28 L27,28 Q32,28 31,34 Z" fill="#d8955a"/><rect x="15.5" y="34" width="16" height="2.6" rx="1.2" fill="#7cc06a" stroke-width="1.2"/>`);
    case 'school': return flatIcon(`
      <path d="M8,46 L8,20 M8,20 L8,4" stroke-width="2"/>
      <path d="M8,5 L22,5 L22,15 L8,15 Z" fill="#fff"/><path d="M8,5 L22,5 L22,10 L8,10 Z" fill="#4a6db0"/><path d="M8,10 L22,10 L22,15 L8,15 Z" fill="#e2584f"/><path d="M8,5 L15,10 L8,15 Z" fill="#fff"/>
      <circle cx="10.6" cy="10" r="1.3" fill="#f2c443" stroke="none"/>
      <rect x="16" y="22" width="40" height="24" fill="#fbf1de"/><path d="M13,23 L36,13 L59,23 Z" fill="${g}"/>
      <rect x="20" y="27" width="8" height="7" rx="1" fill="${C.glass}"/><rect x="44" y="27" width="8" height="7" rx="1" fill="${C.glass}"/>
      <rect x="31" y="30" width="10" height="16" fill="${C.wood}"/><path d="M36,30 L36,46" stroke-width="1.3"/>
      <rect x="20" y="38" width="8" height="5" rx="1" fill="${C.glass}"/><rect x="44" y="38" width="8" height="5" rx="1" fill="${C.glass}"/>
      <path d="M2,46 L58,46" stroke-width="2.4"/>`);
    case 'talipapa': return flatIcon(`
      <path d="M10,46 L10,14 M50,46 L50,14" stroke-width="2"/>
      <path d="M4,16 L56,16 L52,8 L8,8 Z" fill="${g}"/><path d="M4,16 Q10,20 17,16 Q23,20 30,16 Q37,20 43,16 Q49,20 56,16" fill="${g}"/>
      <rect x="6" y="30" width="48" height="6" fill="${C.wood}"/><path d="M10,36 L10,46 M50,36 L50,46" stroke-width="2.4"/>
      <path d="M12,28 Q18,22 24,28 Q18,32 12,28 Z M24,28 L28,25 L28,31 Z" fill="${C.glassSh}"/><circle cx="15" cy="27" r="0.9" fill="${C.ink}" stroke="none"/>
      <path d="M32,28 Q38,22 44,28 Q38,32 32,28 Z M44,28 L48,25 L48,31 Z" fill="${C.glassSh}"/><circle cx="35" cy="27" r="0.9" fill="${C.ink}" stroke="none"/>
      <rect x="26" y="40" width="10" height="6" rx="1" fill="#fdf6e6"/><circle cx="20" cy="42" r="3" fill="#e2584f"/><circle cx="43" cy="42" r="3" fill="${C.leaf}"/>`);
    case 'campus': return building({ w: 50, d: 30, h: 28, wall: '#f3ead8', roof: shade(g, 0.25), type: 'flat', win: 'tower', accent: g }).svg;
    case 'bank': return flatIcon(`
      <path d="M4,18 L30,4 L56,18 Z" fill="${g}"/><rect x="6" y="18" width="48" height="5" fill="#fdf6e6"/>
      <circle cx="30" cy="12.5" r="4" fill="#f2c443" stroke-width="1.4"/>
      <rect x="9" y="23" width="6" height="17" fill="#fdf6e6"/><rect x="19" y="23" width="6" height="17" fill="#fdf6e6"/>
      <rect x="35" y="23" width="6" height="17" fill="#fdf6e6"/><rect x="45" y="23" width="6" height="17" fill="#fdf6e6"/>
      <rect x="27" y="27" width="6" height="13" fill="${C.wood}"/>
      <rect x="4" y="40" width="52" height="6" fill="#e0d8c7"/>`);
    case 'square': return flatIcon(`
      <ellipse cx="30" cy="40" rx="28" ry="7" fill="${C.stone}"/>
      <path d="M2,10 Q16,18 30,10 Q44,18 58,10" fill="none" stroke-width="1.4"/>
      ${[[8, 12.4], [16, 14.2], [24, 12.4], [36, 12.4], [44, 14.2], [52, 12.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff7c2" stroke-width="1.2"/>`).join('')}
      <path d="M14,40 L14,24 M46,40 L46,24" stroke-width="2"/>
      <path d="M4,26 Q14,16 24,26 Z" fill="${g}"/><path d="M36,26 Q46,16 56,26 Z" fill="#e2584f"/>
      <rect x="24" y="30" width="12" height="7" rx="1.5" fill="${C.wood}"/><path d="M26,30 L26,26 M34,30 L34,26 M24,26 L36,26" stroke-width="1.6"/>`);
    case 'hotel': return flatIcon(`
      <rect x="12" y="10" width="36" height="36" fill="#f3ead8"/><rect x="10" y="4" width="40" height="7" rx="2" fill="${g}"/>
      <text x="30" y="9.6" text-anchor="middle" font-size="5.6" font-weight="800" font-family="Fredoka,sans-serif" fill="#fff" stroke="none">HOTEL</text>
      ${[14, 22, 30].map((y) => [16, 26, 36].map((x) => `<rect x="${x}" y="${y}" width="7" height="5" rx="1" fill="${C.glass}" stroke-width="1.4"/>`).join('')).join('')}
      <rect x="25" y="38" width="10" height="8" fill="${C.glass}"/><path d="M20,38 L40,38" stroke-width="2.4"/>
      <circle cx="6" cy="40" r="5" fill="${C.leaf}"/><circle cx="54" cy="40" r="5" fill="${C.leaf}"/>`);
    case 'cave': return flatIcon(`
      <path d="M4,44 Q8,8 30,7 Q52,8 56,44 Z" fill="${C.stoneD}"/>
      <circle cx="13" cy="15" r="6" fill="${C.leaf}"/><circle cx="48" cy="13" r="5" fill="${C.leaf}"/>
      <path d="M18,44 Q20,20 30,19 Q40,20 42,44 Z" fill="#5a4236"/>
      <path d="M25,44 Q30,40 35,44 L42,49 L18,49 Z" fill="${C.water}"/>`);
    case 'pool': return flatIcon(`
      <rect x="5" y="22" width="50" height="22" rx="7" fill="${C.water}"/>
      <path d="M11,32 q4,-3 8,0 t8,0 t8,0 t8,0" fill="none" stroke="#fff" stroke-width="1.8"/>
      <path d="M45,6 L45,22 M52,6 L52,22" stroke-width="2"/>
      <path d="M45,9 C31,9 36,24 22,25" fill="none" stroke="${g}" stroke-width="5"/>
      <circle cx="18" cy="37" r="4.5" fill="none" stroke="#e2584f" stroke-width="3"/>`);
    case 'hill': return flatIcon(`
      <circle cx="44" cy="14" r="7" fill="${C.sun}"/>
      <path d="M2,44 Q16,12 30,26 Q42,6 58,44 Z" fill="${C.leaf}"/>
      <path d="M30,26 Q35,35 27,44" fill="none" stroke="${C.leafD}"/>
      <path d="M12,44 L12,36 M18,44 L18,34" stroke-width="2"/><circle cx="12" cy="33" r="3.5" fill="${C.leafD}"/><circle cx="18" cy="31" r="3.5" fill="${C.leafD}"/>`);
    case 'bridge': return flatIcon(`
      <path d="M2,38 Q30,46 58,38 L58,48 L2,48 Z" fill="${C.water}"/>
      <path d="M5,31 Q30,10 55,31" fill="none" stroke="${g}" stroke-width="4"/>
      <path d="M13,31 L13,25 M21,31 L21,20 M30,31 L30,18 M39,31 L39,20 M47,31 L47,25" stroke-width="1.6"/>
      <path d="M3,32 L57,32" stroke-width="3.2"/><path d="M8,32 L8,44 M52,32 L52,44" stroke-width="3"/>`);
    case 'spring': return flatIcon(`
      <circle cx="9" cy="17" r="7" fill="${C.leaf}"/><circle cx="51" cy="15" r="8" fill="${C.leaf}"/>
      <ellipse cx="30" cy="33" rx="25" ry="12" fill="${C.stone}"/>
      <ellipse cx="30" cy="32" rx="18" ry="7.5" fill="${C.water}"/>
      <path d="M26,30 q4,-3 8,0" fill="none" stroke="#fff" stroke-width="1.8"/>
      <circle cx="21" cy="33" r="1.6" fill="#fff" stroke="none"/><circle cx="39" cy="32" r="1.6" fill="#fff" stroke="none"/>`);
    case 'stadium': return flatIcon(`
      <ellipse cx="30" cy="28" rx="27" ry="17" fill="#fdf6e6"/>
      <ellipse cx="30" cy="29" rx="21" ry="12" fill="${g}"/>
      <ellipse cx="30" cy="29" rx="14" ry="6.5" fill="${C.grass}"/>
      <path d="M30,22.5 L30,35.5" stroke="#fff" stroke-width="1.4"/>`);
    case 'boulevard': return flatIcon(`
      <circle cx="30" cy="22" r="10" fill="${C.sun}"/>
      <path d="M2,22 L58,22 L58,34 L2,34 Z" fill="${C.water}"/>
      <path d="M8,28 q4,-3 8,0 M36,28 q4,-3 8,0" fill="none" stroke="#fff" stroke-width="1.6"/>
      <rect x="2" y="34" width="56" height="10" fill="${C.stone}"/>
      <path d="M2,34 L58,34" stroke-width="2.4"/><path d="M8,39 L14,39 M24,39 L30,39 M40,39 L46,39" stroke="${C.stoneD}"/>
      <path d="M12,34 L12,14 M48,34 L48,14" stroke-width="2"/><circle cx="12" cy="13" r="2.8" fill="#fff7c2"/><circle cx="48" cy="13" r="2.8" fill="#fff7c2"/>`);
    case 'park': return flatIcon(`
      <ellipse cx="30" cy="40" rx="27" ry="8" fill="${C.grass}"/>
      <path d="M14,38 L14,30" /><circle cx="14" cy="24" r="9" fill="${C.leaf}"/><circle cx="11" cy="21" r="1.8" fill="${C.blossom}" stroke="none"/><circle cx="17" cy="26" r="1.8" fill="${C.blossom}" stroke="none"/>
      <path d="M46,38 L46,28" /><circle cx="46" cy="21" r="10" fill="${C.leaf}"/><circle cx="43" cy="18" r="1.8" fill="${C.blossom}" stroke="none"/><circle cx="50" cy="23" r="1.8" fill="${C.blossom}" stroke="none"/>
      <ellipse cx="30" cy="40" rx="7" ry="3" fill="${C.water}"/><path d="M30,38 C28,32 32,32 30,28" fill="none" stroke="${C.waterD}"/>
      <rect x="25" y="16" width="10" height="4" rx="2" fill="${g}"/>`);
    case 'bus': return flatIcon(`
      <path d="M4,46 L56,46" stroke-width="3"/>
      <rect x="5" y="10" width="50" height="28" rx="5" fill="#f2c443"/>
      <rect x="9" y="14" width="9" height="9" rx="2" fill="${C.glass}"/><rect x="21" y="14" width="9" height="9" rx="2" fill="${C.glass}"/><rect x="33" y="14" width="9" height="9" rx="2" fill="${C.glass}"/>
      <rect x="45" y="14" width="7" height="14" rx="2" fill="${C.glass}"/>
      <path d="M5,30 L45,30" stroke="#e2584f" stroke-width="3"/>
      <circle cx="16" cy="39" r="5" fill="#4b4444"/><circle cx="44" cy="39" r="5" fill="#4b4444"/>
      <circle cx="53" cy="34" r="1.8" fill="#fff7c2"/>`);
    case 'moto': return flatIcon(`
      <rect x="5" y="20" width="13" height="9" rx="3" fill="#d8b98a"/>
      <path d="M14,38 L22,29 L38,29 L45,38" fill="none" stroke-width="3"/>
      <path d="M26,23 L29,11 L36,11 L38,23 Z" fill="#4a86d6"/><circle cx="33" cy="7" r="5" fill="#f2c443"/>
      <path d="M17,28 Q18,23 24,23 L39,23 Q43,23 43,28 Z" fill="#e2584f"/>
      <path d="M45,38 L41,16 M37,15 L46,14" fill="none" stroke-width="3"/><circle cx="45" cy="23" r="2.4" fill="#fff7c2"/>
      <circle cx="14" cy="38" r="7" fill="#4b4444"/><circle cx="14" cy="38" r="2.6" fill="#d9dde2"/>
      <circle cx="45" cy="38" r="7" fill="#4b4444"/><circle cx="45" cy="38" r="2.6" fill="#d9dde2"/>`);
    case 'trike': return flatIcon(`<g stroke-width="3">${TOKEN_ART.trike}</g>`, '0 16 100 74');
    case 'fiesta': return flatIcon(`
      <path d="M3,8 Q30,20 57,8" fill="none" stroke-width="1.6"/>
      ${[[9, 10.5, '#e2584f'], [18, 13.6, '#f2c443'], [27, 14.8, '#4a86d6'], [36, 14.6, '#5fb46a'], [45, 13, '#ee93b4'], [53, 10, '#f3a24f']]
        .map(([x, y, c]) => `<path d="M${x - 3.5},${y} L${x + 3.5},${y} L${x},${y + 8} Z" fill="${c}" stroke-width="1.4"/>`).join('')}
      <circle cx="30" cy="34" r="11" fill="#f2c443"/><text x="30" y="39" text-anchor="middle" font-size="14" font-weight="800" font-family="Fredoka,sans-serif" fill="${C.ink}" stroke="none">₱</text>`);
    case 'train': return flatIcon(`
      <path d="M10,44 L50,44" stroke-width="3"/><path d="M14,48 L18,44 M24,48 L28,44 M34,48 L38,44 M44,48 L48,44" stroke-width="1.6"/>
      <rect x="12" y="8" width="36" height="32" rx="8" fill="#eef0f2"/>
      <rect x="16" y="13" width="28" height="12" rx="3" fill="${C.glass}"/>
      <path d="M12,30 L48,30" stroke="#9b7ed8" stroke-width="4"/>
      <circle cx="19" cy="35" r="2.4" fill="#fff7c2"/><circle cx="41" cy="35" r="2.4" fill="#fff7c2"/>
      <rect x="24" y="4" width="12" height="5" rx="2" fill="#f2c443"/>`);
    case 'boat': return flatIcon(`
      <path d="M4,40 Q12,36 20,40 T36,40 T52,40" fill="none" stroke="${C.waterD}" stroke-width="2.4"/>
      <path d="M8,30 L52,30 L46,40 L14,40 Z" fill="#fdf6e6"/>
      <path d="M8,30 L52,30 L50,33 L10,33 Z" fill="#4a86d6"/>
      <rect x="16" y="16" width="28" height="14" rx="4" fill="#e2584f"/>
      <rect x="20" y="19" width="8" height="6" rx="1.5" fill="${C.glass}"/><rect x="32" y="19" width="8" height="6" rx="1.5" fill="${C.glass}"/>
      <path d="M30,16 L30,8 L38,11 L30,13" fill="#f2c443"/>`);
    case 'bolt': return flatIcon(`
      <circle cx="30" cy="24" r="19" fill="#fff4c2"/>
      <path d="M33,6 L18,28 L28,28 L24,44 L42,20 L31,20 Z" fill="#f2c443"/>`);
    case 'drop': return flatIcon(`
      <circle cx="30" cy="25" r="19" fill="#dff3f7"/>
      <path d="M30,6 C22,18 16,26 16,32 C16,40 22,45 30,45 C38,45 44,40 44,32 C44,26 38,18 30,6 Z" fill="${C.water}"/>
      <path d="M23,32 C23,37 26,40 30,40" fill="none" stroke="#fff" stroke-width="2.4"/>`);
    case 'swerte': return flatIcon(`
      <rect x="14" y="6" width="32" height="40" rx="6" fill="#f6b84b" transform="rotate(-8 30 26)"/>
      <rect x="14" y="6" width="32" height="40" rx="6" fill="#ffd36e"/>
      <circle cx="30" cy="26" r="10" fill="#f6b84b"/><circle cx="30" cy="26" r="6.5" fill="none" stroke="#fff3c4" stroke-width="1.6"/>
      <text x="30" y="30.5" text-anchor="middle" font-size="12" font-weight="800" font-family="Fredoka,sans-serif" fill="${C.ink}" stroke="none">₱</text>`);
    case 'bayanihan': return flatIcon(`
      <rect x="10" y="8" width="40" height="36" rx="6" fill="#7fcfc4"/>
      <path d="M18,26 L30,14 L42,26 Z" fill="#c9a065"/><rect x="21" y="26" width="18" height="10" fill="#f0d7a8"/>
      <rect x="27" y="29" width="6" height="7" fill="${C.wood}"/>
      <path d="M20,36 L18,42 M26,36 L25,42 M34,36 L35,42 M40,36 L42,42" stroke-width="2.2"/>
      <path d="M44,12 c-2,-3 -6,-1 -4,2 l4,4 l4,-4 c2,-3 -2,-5 -4,-2z" fill="#f28c8c" stroke-width="1.4"/>`);
    case 'tax': return flatIcon(`
      <path d="M16,6 L44,6 L44,44 L40,41 L36,44 L32,41 L28,44 L24,41 L20,44 L16,41 Z" fill="#fdf6e6"/>
      <path d="M22,16 L38,16 M22,23 L38,23 M22,30 L32,30" stroke-width="2"/>
      <circle cx="40" cy="36" r="9" fill="#f2c443"/><text x="40" y="40" text-anchor="middle" font-size="11" font-weight="800" font-family="Fredoka,sans-serif" fill="${C.ink}" stroke="none">₱</text>`);
    case 'toll': return flatIcon(`
      <rect x="8" y="16" width="16" height="26" rx="2" fill="#fdf6e6"/><rect x="5" y="10" width="22" height="7" rx="2" fill="#e2584f"/>
      <rect x="11" y="21" width="10" height="7" rx="1.5" fill="${C.glass}"/>
      <path d="M24,30 L56,30" stroke-width="5" stroke="${C.ink}"/><path d="M26,30 L54,30" stroke-width="2.6" stroke="#fff"/>
      <path d="M30,30 L34,30 M40,30 L44,30 M50,30 L54,30" stroke="#e2584f" stroke-width="2.6"/>`);
  }
  return '';
}

// ---------- corners ----------
export function cornerSVG(type) {
  const wrap = (b) => `<svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg"><g stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${b}</g></svg>`;
  const T = (x, y, s, txt, fill = C.ink, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="${s}" fill="${fill}" stroke="none" ${extra}>${txt}</text>`;
  if (type === 'start') return wrap(`
    <rect x="0" y="0" width="140" height="140" fill="#ffe7a8" stroke="none"/>
    <g opacity=".5" stroke="none" fill="#ffd36e">${Array.from({ length: 12 }, (_, k) => `<path d="M70,70 L${70 + 110 * Math.cos((k * 30 - 4) * Math.PI / 180)},${70 + 110 * Math.sin((k * 30 - 4) * Math.PI / 180)} L${70 + 110 * Math.cos((k * 30 + 8) * Math.PI / 180)},${70 + 110 * Math.sin((k * 30 + 8) * Math.PI / 180)} Z"/>`).join('')}</g>
    ${CCW ? `<circle cx="70" cy="50" r="24" fill="#ffcf6b"/>${face(70, 50, 1.15)}
    ${T(70, 95, 25, 'SUGOD', C.ink)}
    ${T(70, 112, 11.5, 'collect ₱2,000 sweldo', C.ink, 'font-weight="600"')}
    <path d="M10,129 L60,129" stroke="#e2584f" stroke-width="7"/><path d="M50,120 L64,129 L50,138" fill="none" stroke="#e2584f" stroke-width="7"/>`
    : `<circle cx="70" cy="56" r="24" fill="#ffcf6b"/>${face(70, 56, 1.15)}
    ${T(70, 102, 25, 'SUGOD', C.ink)}
    ${T(70, 120, 11.5, 'collect ₱2,000 sweldo', C.ink, 'font-weight="600"')}
    <path d="M14,132 L14,84" stroke="#e2584f" stroke-width="7"/><path d="M5,94 L14,80 L23,94" fill="none" stroke="#e2584f" stroke-width="7"/>`}`);
  if (type === 'jail') return wrap(`
    <rect x="0" y="0" width="140" height="140" fill="#f7efe0" stroke="none"/>
    <rect x="34" y="0" width="106" height="106" fill="#f6b2a0" stroke="none"/>
    <rect x="40" y="6" width="94" height="94" rx="10" fill="#e6dccb"/>
    <path d="M44,34 L130,34 L124,16 L50,16 Z" fill="#7fcbe0"/>
    <path d="M58,16 L56,34 M72,16 L71,34 M86,16 L86,34 M100,16 L101,34 M114,16 L116,34" stroke="#5aa9be" stroke-width="1.6"/>
    <rect x="49" y="9" width="76" height="13" rx="2.5" fill="#fdf6e6"/>
    ${T(87, 19, 9, 'VULCANIZING', '#e2584f')}
    ${[86, 78, 70].map((y) => `<ellipse cx="56" cy="${y}" rx="11" ry="5.5" fill="#4b4444"/><ellipse cx="56" cy="${y - 1}" rx="4.5" ry="2" fill="#8d8f93"/>`).join('')}
    <g transform="translate(70 38) scale(.44)">${TOKEN_ART.trike}</g>
    <circle cx="120" cy="78" r="12" fill="#4b4444"/><circle cx="120" cy="78" r="4.5" fill="#d9dde2"/>
    <rect x="110" y="68" width="8" height="5" rx="1.5" fill="#f2c443" transform="rotate(-30 114 70)"/>
    ${T(17, 70, 11, 'JUST PASSING', C.ink, 'transform="rotate(90 17 70)"')}
    ${T(87, 126, 11, 'JUST PASSING')}`);
  if (type === 'parking') return wrap(`
    <rect x="0" y="0" width="140" height="140" fill="#d9efd0" stroke="none"/>
    <ellipse cx="70" cy="72" rx="50" ry="17" fill="#fdf6e6"/>
    <path d="M44,40 L46,70 Q47,78 58,78 L66,78 Q76,78 77,70 L79,40 Z" fill="#fdf6e6"/>
    <path d="M47,48 L76,48 L75,66 L48,66 Z" fill="#9b5e3c" stroke="none"/>
    <path d="M79,48 C92,48 92,64 78,64" fill="none" stroke-width="4"/>
    <path d="M54,32 C50,26 58,22 54,16 M64,32 C60,26 68,22 64,16" fill="none" stroke="#b9a693"/>
    <path d="M86,72 L88,84 L106,84 L108,72 Z" fill="#fdf6e6"/><path d="M90,72 L91,84 M97,72 L97,84 M104,72 L103,84" stroke="#e0d3bd" stroke-width="1.4"/>
    <path d="M84,72 Q97,58 110,72 Z" fill="#fff"/><path d="M92,64 Q97,60 102,64" fill="none" stroke="#f2c443" stroke-width="3.4"/>
    ${T(70, 112, 22, 'PAINIT')}
    ${T(70, 128, 11, 'free rest stop', C.ink, 'font-weight="600"')}`);
  return wrap(`
    <rect x="0" y="0" width="140" height="140" fill="#ffd9cf" stroke="none"/>
    <path d="M40,74 Q36,46 52,30 Q70,16 88,30 Q104,46 100,74 Q70,80 40,74 Z" fill="#4b4444"/>
    <path d="M46,70 Q44,50 56,38 Q70,28 84,38 Q96,50 94,70" fill="none" stroke="#6d6a6a" stroke-width="2" stroke-dasharray="5 5"/>
    <ellipse cx="70" cy="54" rx="13" ry="12" fill="#d9dde2"/>
    ${face(70, 53, 0.6)}
    <path d="M104,22 L92,36" stroke="#9aa0a6" stroke-width="3.4"/><path d="M100,18 L108,26" stroke-width="3.4"/>
    <path d="M106,44 q6,-5 12,0 M108,56 q7,-5 14,0" fill="none" stroke="#b9a693" stroke-width="3"/>
    ${T(70, 102, 24, 'NA-FLAT!', '#e2584f', 'stroke="#4a3428" stroke-width="3.5" paint-order="stroke"')}
    ${T(70, 121, 11, 'go to the vulcanizing', C.ink, 'font-weight="600"')}`);
}

// ---------- logo ----------
export function logoSVG() {
  return `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg" class="logo-svg">
    <defs><linearGradient id="lg-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd36e"/><stop offset="1" stop-color="#f6915a"/></linearGradient></defs>
    <circle cx="300" cy="44" r="26" fill="url(#lg-sun)" stroke="${C.ink}" stroke-width="3"/>
    <g font-family="Fredoka, Nunito, sans-serif" font-weight="700" text-anchor="middle">
      <text x="180" y="86" font-size="76" fill="${C.ink}" stroke="${C.ink}" stroke-width="14" stroke-linejoin="round">Bayawan</text>
      <text x="180" y="80" font-size="76" fill="#fff8e8" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">Bayawan</text>
    </g>
    <g transform="translate(180 112)">
      <path d="M-104,-14 L104,-14 L94,4 L104,22 L-104,22 L-94,4 Z" fill="#e2584f" stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M-86,-14 L86,-14 L86,22 L-86,22 Z" fill="#e2584f" stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M-86,10 L86,10" stroke="#f2c443" stroke-width="4"/><path d="M-86,16 L86,16" stroke="#4a86d6" stroke-width="4"/>
      <text x="0" y="5" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="21" letter-spacing="12" fill="#fff">LIFE</text>
    </g></svg>`;
}

// ---------- card faces ----------
export function deckArt(deck) {
  return deck === 'swerte'
    ? `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><g stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round">
        <circle cx="60" cy="40" r="30" fill="#ffe08a"/>
        <circle cx="60" cy="40" r="19" fill="#f6b84b"/><circle cx="60" cy="40" r="13" fill="none" stroke="#fff3c4" stroke-width="2.4"/>
        <text x="60" y="48.5" text-anchor="middle" font-size="23" font-weight="800" font-family="Fredoka,sans-serif" fill="${C.ink}" stroke="none">₱</text>
        <circle cx="22" cy="18" r="4" fill="#f7a9a4"/><circle cx="100" cy="62" r="5" fill="#93d7e2"/><circle cx="100" cy="16" r="3" fill="#8dc26c"/></g></svg>`
    : `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><g stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
        <path d="M34,40 L60,16 L86,40 Z" fill="#d1a76b"/><path d="M40,34 L80,34" stroke="#b08850"/>
        <rect x="40" y="40" width="40" height="18" fill="#f3dcb0"/><rect x="55" y="44" width="10" height="14" fill="${C.wood}"/>
        <path d="M44,58 L40,70 M54,58 L52,70 M66,58 L68,70 M76,58 L80,70" stroke-width="3"/>
        <circle cx="40" cy="72" r="3" fill="${C.ink}"/><circle cx="52" cy="72" r="3" fill="${C.ink}"/><circle cx="68" cy="72" r="3" fill="${C.ink}"/><circle cx="80" cy="72" r="3" fill="${C.ink}"/>
        <path d="M98,22 c-3,-5 -10,-2 -7,3 l7,7 l7,-7 c3,-5 -4,-8 -7,-3z" fill="#f28c8c" stroke-width="2"/></g></svg>`;
}

// ---------- the board centre: a hand-drawn map of Bayawan, from the Sulu Sea to the hills ----------
export function centerMapSVG() {
  const W = 720;
  const blossomTree = (x, y, r) => `<g transform="translate(${x} ${y})"><ellipse cx="4" cy="${r * 0.7}" rx="${r}" ry="${r * 0.45}" fill="${C.ink}" opacity=".12" stroke="none"/>
    <circle r="${r}" fill="${C.leaf}"/><path d="M${-r * 0.5},${r * 0.35} Q0,${r * 0.6} ${r * 0.5},${r * 0.35}" fill="none" stroke="${C.leafD}" stroke-width="1.5"/>
    ${[[-0.45, -0.3], [0.3, -0.45], [0.4, 0.15], [-0.15, 0.2], [0, -0.1]].map(([a, b]) => `<circle cx="${a * r}" cy="${b * r}" r="${r * 0.13}" fill="${C.blossom}" stroke="none"/>`).join('')}</g>`;
  const trees = [[150, 120, 18], [190, 100, 14], [420, 120, 15], [380, 170, 12], [500, 660, 18], [470, 610, 14], [300, 640, 16], [345, 664, 12],
    [460, 96, 13], [690, 420, 15], [210, 560, 15], [420, 560, 12], [680, 680, 14], [96, 690, 12]]
    .map(([x, y, r]) => blossomTree(x, y, r)).join('');
  const waves = Array.from({ length: 14 }, (_, k) => {
    const x = 18 + (k % 3) * 34, y = 60 + k * 46;
    return `<path d="M${x},${y} q6,-5 12,0 t12,0" fill="none" stroke="#fff" stroke-width="2.4" opacity=".75"/>`;
  }).join('');
  const lily = [[96, 200], [70, 520], [120, 610]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0,0 m-9,0 a9,6 0 1 0 18,0 a9,6 0 1 0 -18,0 M0,0 L8,-3" fill="#8dc26c"/><circle cx="-3" cy="-2" r="2.6" fill="#f7a9a4" stroke="none"/></g>`).join('');
  return `<svg viewBox="0 0 ${W} ${W}" xmlns="http://www.w3.org/2000/svg" class="center-map">
  <defs>
    <pattern id="grassdots" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M6,8 l2,-4 l2,4 M18,20 l2,-4 l2,4" fill="none" stroke="${C.grassD}" stroke-width="1.3" stroke-linecap="round"/></pattern>
    <pattern id="cane" width="12" height="16" patternUnits="userSpaceOnUse"><path d="M6,15 L6,3 M6,9 l-4,-4 M6,6 l4,-4" fill="none" stroke="#6fa955" stroke-width="1.4" stroke-linecap="round"/></pattern>
    <pattern id="rice" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M3,7 l1,-4 l1,4" fill="none" stroke="#6fa955" stroke-width="1.2" stroke-linecap="round"/></pattern>
    <linearGradient id="bay" x1="0" x2="1"><stop offset="0" stop-color="#7fcfdc"/><stop offset="1" stop-color="#a4dfe7"/></linearGradient>
    <linearGradient id="glow" x1="0" x2="1"><stop offset="0" stop-color="#ffb37a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb37a" stop-opacity="0"/></linearGradient>
  </defs>
  <g stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <rect x="0" y="0" width="${W}" height="${W}" fill="${C.grass}" stroke="none"/>
    <rect x="0" y="0" width="${W}" height="${W}" fill="url(#grassdots)" stroke="none"/>
    <!-- the Sulu Sea on the west -->
    <path d="M0,0 L118,0 C150,90 112,170 132,250 C150,330 104,410 126,500 C146,590 100,650 130,720 L0,720 Z" fill="url(#bay)"/>
    <path d="M0,330 L120,330 L100,400 L0,400 Z" fill="url(#glow)" stroke="none" opacity=".8"/>
    ${waves}${lily}
    <!-- Bayawan Boulevard along the shore -->
    <path d="M118,0 C150,90 112,170 132,250 C150,330 104,410 126,500 C146,590 100,650 130,720" fill="none" stroke="${C.stone}" stroke-width="16"/>
    <path d="M118,0 C150,90 112,170 132,250 C150,330 104,410 126,500 C146,590 100,650 130,720" fill="none" stroke="${C.stoneD}" stroke-width="1.6" stroke-dasharray="3 9"/>
    <!-- hills in the north-east, with a waterfall -->
    <path d="M500,0 L720,0 L720,92 C690,108 664,78 634,94 C604,108 566,86 530,74 C512,66 504,40 500,0 Z" fill="#9fca78"/>
    <path d="M548,48 C580,30 612,52 640,36 M600,72 C630,58 670,74 700,58 M660,26 C680,16 700,26 716,18" fill="none" stroke="${C.leafD}" stroke-width="1.8"/>
    <ellipse cx="638" cy="62" rx="22" ry="12" fill="${C.water}"/><path d="M630,60 q4,-3 8,0 t8,0" fill="none" stroke="#fff" stroke-width="1.8"/>
    <!-- sugarcane fields -->
    <rect x="514" y="114" width="96" height="86" rx="12" fill="#bfe08a"/><rect x="514" y="114" width="96" height="86" rx="12" fill="url(#cane)" stroke="none"/>
    <rect x="622" y="128" width="88" height="78" rx="12" fill="#bfe08a"/><rect x="622" y="128" width="88" height="78" rx="12" fill="url(#cane)" stroke="none"/>
    <!-- Bayawan River from the east into the sea -->
    <path d="M128,300 C220,280 260,240 340,250 C420,262 470,226 540,232 C610,238 660,200 720,206 L720,252 C660,248 620,282 545,276 C470,270 430,306 340,296 C262,288 228,330 132,346 Z" fill="${C.water}"/>
    <path d="M250,276 q8,-5 16,0 M430,262 q8,-5 16,0 M600,240 q8,-5 16,0" fill="none" stroke="#fff" stroke-width="2.2"/>
    <!-- roads -->
    <path d="M150,470 C300,430 420,470 560,420 C620,398 670,360 720,350" fill="none" stroke="${C.stone}" stroke-width="30"/>
    <path d="M150,470 C300,430 420,470 560,420 C620,398 670,360 720,350" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="10 12"/>
    <path d="M470,0 C455,90 500,150 480,236" fill="none" stroke="${C.stone}" stroke-width="26"/>
    <path d="M470,0 C455,90 500,150 480,236" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="10 12"/>
    <path d="M440,720 C450,640 410,560 430,452" fill="none" stroke="${C.stone}" stroke-width="26"/>
    <path d="M440,720 C450,640 410,560 430,452" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="10 12"/>
    <!-- rice paddies south of the river -->
    ${[[516, 292, 58, 36], [580, 290, 58, 34], [644, 286, 64, 36], [508, 336, 60, 36], [574, 332, 58, 34]]
      .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#bde3a0"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="url(#rice)" stroke="none"/>`).join('')}
    <!-- the city stadium -->
    <ellipse cx="585" cy="545" rx="76" ry="45" fill="#fdf6e6"/>
    <ellipse cx="585" cy="547" rx="62" ry="34" fill="#e2847a"/>
    <ellipse cx="585" cy="547" rx="46" ry="21" fill="#9fd27a"/>
    <path d="M585,526 L585,568" stroke="#fff" stroke-width="1.8"/><circle cx="585" cy="547" r="7" fill="none" stroke="#fff" stroke-width="1.8"/>
    <!-- bridge -->
    <path d="M462,226 L500,224 L502,282 L464,284 Z" fill="${C.wood}"/><path d="M466,240 L498,238 M466,268 L499,266" stroke="${C.woodD}"/>
    <!-- plaza -->
    <ellipse cx="330" cy="390" rx="104" ry="58" fill="${C.stone}"/>
    <ellipse cx="330" cy="390" rx="84" ry="44" fill="#ebe4d3" stroke="${C.stoneD}" stroke-dasharray="4 6"/>
    ${trees}
  </g></svg>`;
}

// Things that move around the board centre: Ceres buses, habal-habal and tricycles on the roads, bangkas
// on the sea and the river, birds, butterflies, drifting petals and cloud shadows. Same 720 x 720 map coordinates as above.
export function centerLifeSVG() {
  const ink = C.ink;
  const R1 = 'M150,470 C300,430 420,470 560,420 C620,398 670,360 720,350';
  const R2 = 'M470,-20 C455,90 500,150 480,236';
  const R3 = 'M440,740 C450,640 410,560 430,452';
  const fade = (dur, begin) => `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.9;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
  // something driving along a path; back = drives the path in reverse
  const drive = (art, path, dur, begin, { back = false, dx = 0, dy = 0 } = {}) => `<g transform="translate(${dx} ${dy})"><g opacity="0">
      <animateMotion path="${path}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" rotate="${back ? 'auto-reverse' : 'auto'}" ${back ? 'keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ''}/>
      ${fade(dur, begin)}<g transform="scale(1.5)">${art}</g></g></g>`;
  const jeep = (body, roof = '#fdf6e6') => `<g stroke="${ink}" stroke-width="1.6" stroke-linejoin="round">
      <rect x="-12" y="-5" width="26" height="13" rx="3" fill="${ink}" opacity=".15" stroke="none"/>
      <rect x="-14" y="-7" width="27" height="13" rx="3.5" fill="${body}"/>
      <rect x="-10" y="-4.5" width="15" height="8" rx="2" fill="${roof}"/>
      <path d="M-7,-4.5 v8 M-3,-4.5 v8 M1,-4.5 v8" stroke="${body}" stroke-width="1.4"/>
      <rect x="7" y="-5" width="4" height="9" rx="1.5" fill="${C.glass}"/><circle cx="13" cy="-4" r="1.3" fill="#fff7c2" stroke="none"/><circle cx="13" cy="3" r="1.3" fill="#fff7c2" stroke="none"/></g>`;
  const trike = (body) => `<g stroke="${ink}" stroke-width="1.5" stroke-linejoin="round">
      <rect x="-9" y="-6" width="12" height="12" rx="3" fill="${body}"/><rect x="3" y="-2.5" width="9" height="5" rx="2" fill="#4b4444"/>
      <circle cx="12" cy="0" r="1.6" fill="#fff7c2" stroke="none"/></g>`;
  const bangka = `<g stroke="${ink}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-22,0 l-10,-5 M-22,0 l-10,5" stroke="#fff" stroke-width="2" opacity=".85"/>
      <path d="M-7,-12 L9,-12 M-7,12 L9,12" stroke="${C.wood}" stroke-width="2.6"/>
      <path d="M-3,-3 L-3,-12 M5,-3 L5,-12 M-3,3 L-3,12 M5,3 L5,12" stroke="${C.woodD}"/>
      <path d="M-18,0 Q-6,-8 18,0 Q-6,8 -18,0 Z" fill="#f2c443"/><path d="M-10,0 L10,0" stroke="#e2584f" stroke-width="2"/>
      <g><animateTransform attributeName="transform" type="rotate" values="-6;6;-6" dur="3.2s" repeatCount="indefinite"/>
        <path d="M-2,-1 L-2,-15 L8,-3 Z" fill="#fdf6e6"/></g></g>`;
  const bus = `<g stroke="${ink}" stroke-width="1.6" stroke-linejoin="round">
      <rect x="-18" y="-5" width="36" height="13" rx="3" fill="${ink}" opacity=".15" stroke="none"/>
      <rect x="-20" y="-7" width="38" height="14" rx="3.5" fill="#f2c443"/>
      <rect x="-16" y="-4" width="26" height="8" rx="2" fill="#fdf6e6"/><path d="M-16,0 L10,0" stroke="#e2584f" stroke-width="1.4"/>
      <rect x="12" y="-5.5" width="4" height="11" rx="1.5" fill="${C.glass}"/>
      <circle cx="17.5" cy="-4.5" r="1.3" fill="#fff7c2" stroke="none"/><circle cx="17.5" cy="4.5" r="1.3" fill="#fff7c2" stroke="none"/></g>`;
  const moto = (helmet) => `<g stroke="${ink}" stroke-width="1.4" stroke-linejoin="round">
      <ellipse cx="1" cy="0" rx="10" ry="3" fill="#4b4444"/><path d="M8,-5 L8,5" stroke-width="2"/>
      <circle cx="-7" cy="0" r="3.2" fill="#f3a24f"/><circle cx="-1" cy="0" r="3.6" fill="${helmet}"/>
      <circle cx="11" cy="0" r="1.3" fill="#fff7c2" stroke="none"/></g>`;
  const ferry = `<g stroke="${ink}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M-20,0 l-9,-4 M-20,0 l-9,4" stroke="#fff" stroke-width="2" opacity=".85"/>
      <path d="M-16,-7 L10,-7 Q18,0 10,7 L-16,7 Z" fill="#fdf6e6"/><rect x="-11" y="-4" width="14" height="8" rx="2" fill="#4a86d6"/>
      <path d="M-8,-4 v8 M-4,-4 v8 M0,-4 v8" stroke="#fdf6e6" stroke-width="1.2"/></g>`;
  const bird = (k) => `<g transform="translate(${[0, 16, 10][k]} ${[0, 12, -14][k]})">
      <path d="M-7,6 Q-3,2 0,6 Q3,2 7,6" fill="none" stroke="${ink}" stroke-width="2" opacity=".14" transform="translate(10 26)"/>
      <path fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" d="M-8,0 Q-4,-6 0,0 Q4,-6 8,0">
        <animate attributeName="d" values="M-8,0 Q-4,-6 0,0 Q4,-6 8,0;M-8,0 Q-4,4 0,0 Q4,4 8,0;M-8,0 Q-4,-6 0,0 Q4,-6 8,0" dur="${0.5 + k * 0.07}s" repeatCount="indefinite"/></path></g>`;
  const butterfly = (color, path, dur, begin) => `<g><animateMotion path="${path}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" rotate="auto"/>
      <g stroke="${ink}" stroke-width="1.2"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 .25;1 1" dur=".32s" repeatCount="indefinite"/>
        <path d="M0,0 C-4,-9 -10,-8 -8,-2 Z M0,0 C4,-9 10,-8 8,-2 Z" fill="${color}" transform="rotate(90)"/>
        <path d="M0,0 C-4,9 -10,8 -8,2 Z M0,0 C4,9 10,8 8,2 Z" fill="${color}" transform="rotate(90)"/></g>
        <ellipse rx="4" ry="1.4" fill="${ink}" stroke="none"/></g></g>`;
  const petal = (x, dur, begin) => `<g opacity="0"><animateMotion path="M${x},-20 C${x + 60},140 ${x - 40},300 ${x + 70},460 C${x + 140},560 ${x + 60},660 ${x + 120},760" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      ${fade(dur, begin)}<g><animateTransform attributeName="transform" type="rotate" values="0;360" dur="${dur / 4}s" repeatCount="indefinite"/>
      <ellipse rx="5" ry="3" fill="${C.blossom}" stroke="${ink}" stroke-width="1"/></g></g>`;
  const plop = (x, y, begin) => `<g transform="translate(${x} ${y})" fill="none" stroke="#fff" stroke-width="2">
      ${[0, 0.35].map((d) => `<ellipse rx="2" ry="1" opacity="0"><animate attributeName="rx" values="2;20" dur="2s" begin="${begin + d}s" repeatCount="indefinite"/><animate attributeName="ry" values="1;8" dur="2s" begin="${begin + d}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2s" begin="${begin + d}s" repeatCount="indefinite"/></ellipse>`).join('')}</g>`;
  const sparkle = (x, y, begin) => `<path d="M${x - 6},${y} q3,-3 6,0 t6,0" fill="none" stroke="#fff" stroke-width="2" opacity="0"><animate attributeName="opacity" values="0;.9;0" dur="2.6s" begin="${begin}s" repeatCount="indefinite"/></path>`;
  return `<svg viewBox="0 0 720 720" xmlns="http://www.w3.org/2000/svg" class="center-life" overflow="hidden">
    <!-- cloud shadows -->
    <g fill="${ink}" opacity=".07">
      <ellipse rx="110" ry="46"><animateMotion path="M-160,140 L880,560" dur="64s" begin="-20s" repeatCount="indefinite"/></ellipse>
      <ellipse rx="80" ry="34"><animateMotion path="M-140,520 L880,40" dur="80s" begin="-55s" repeatCount="indefinite"/></ellipse>
    </g>
    ${sparkle(260, 266, 0)}${sparkle(560, 246, 1.1)}${sparkle(640, 224, 2)}${sparkle(380, 286, 1.6)}
    ${plop(60, 160, 0)}${plop(40, 430, 3.1)}${plop(80, 640, 5.7)}
    ${drive(bangka, 'M62,-40 C104,150 40,330 86,470 C112,580 60,660 76,770', 52, -10)}
    ${drive(bangka, 'M66,140 C120,240 30,420 96,600', 60, -36)}
    ${drive(ferry, 'M740,229 C660,224 610,259 515,255', 22, -4)}
    ${drive(bus, R1, 16, -2, { dy: -9 })}
    ${drive(moto('#e2584f'), R1, 11, -6, { back: true, dy: 9 })}
    ${drive(jeep('#f2c443', '#fff'), R1, 18, -9, { back: true, dy: 9 })}
    ${drive(trike('#4a86d6'), R1, 23, -15, { dy: -9 })}
    ${drive(moto('#4a86d6'), R2, 8, -3, { back: true, dx: 8 })}
    ${drive(jeep('#9b7ed8'), R3, 10, -6, { back: true, dx: -8 })}
    ${drive(trike('#e2584f'), R3, 12, -1, { dx: 8 })}
    ${drive(bus, R3, 14, -9, { dx: 8 })}
    ${butterfly('#f2c443', 'M600,96 C640,70 680,120 640,150 C600,180 560,130 600,96 Z', 7, 0)}
    ${butterfly('#f7a9a4', 'M300,610 C340,590 360,650 320,670 C280,690 250,630 300,610 Z', 8, -3)}
    ${butterfly('#a4dfe7', 'M640,440 C680,420 700,480 660,500 C620,520 600,460 640,440 Z', 9, -5)}
    ${petal(160, 24, 0)}${petal(380, 28, -9)}${petal(540, 22, -15)}${petal(260, 30, -21)}
    <g><animateMotion path="M-120,640 L1500,-560" dur="34s" begin="-6s" repeatCount="indefinite"/>${bird(0)}${bird(1)}${bird(2)}</g>
  </svg>`;
}

// Standing paper-cutout sprites placed on the board centre (board coordinates).
export function centerSprites() {
  const B = (o, x, y, s = 1) => ({ ...building(o), x, y, s });
  const T = (spr, x, y) => ({ ...spr, x, y, s: 1 });
  const hut = (roof = '#c9a065') => ({ w: 26, d: 22, h: 15, wall: '#ecd39f', roof, rh: 13, win: 'house' });
  return [
    // the sugar mill in the cane fields north of the river
    B({ w: 9, d: 9, h: 78, wall: '#d9cbbb', roof: '#8a7464', type: 'flat', win: 'none' }, 728, 290),
    B({ w: 44, d: 32, h: 26, wall: '#efe4d4', roof: '#9b8a7a', type: 'flat', win: 'house' }, 700, 318),
    { ...T(tawotawo(1, '#4a86d6'), 790, 250), anim: 'sway soft' },
    // nipa huts and a Tawo-Tawo in the rice paddies
    B(hut(), 690, 488), B(hut('#b9905a'), 842, 462),
    { ...T(tawotawo(), 770, 470), anim: 'sway soft' },
    // houses on the north bank
    B({ w: 30, d: 28, h: 26, roof: '#ee93b4', rh: 14, win: 'house' }, 560, 230),
    B({ w: 28, d: 24, h: 22, roof: '#f3a24f', rh: 12, win: 'house' }, 600, 200),
    // St. Thomas of Villanova church with its bell tower, and City Hall by the plaza
    B({ w: 14, d: 14, h: 54, wall: '#efe0c4', roof: '#c4684b', type: 'dome', win: 'stone' }, 330, 262),
    B({ w: 30, d: 42, h: 30, wall: '#efe0c4', roof: '#c4684b', rh: 16, win: 'stone' }, 372, 286),
    B({ w: 52, d: 26, h: 28, wall: '#fbf1de', roof: '#5fb46a', type: 'flat', win: 'tower' }, 332, 372),
    // Puregold by the south road
    B({ w: 64, d: 40, h: 28, roof: '#eaf6fb', type: 'flat', win: 'mall', accent: '#5fb46a' }, 380, 760),
    // palms along the boulevard
    { ...T(palm(), 300, 520), anim: 'sway' }, { ...T(palm(), 300, 640), anim: 'sway' }, { ...T(palm(), 290, 780), anim: 'sway' },
    { ...T(palm(), 292, 420), anim: 'sway' }, { ...T(palm(), 284, 220), anim: 'sway' },
    { ...T(tree(), 820, 690), anim: 'sway soft' }, { ...T(tree(), 520, 820), anim: 'sway soft' },
    { svg: logoSVG(), w: 300, h: 125, x: 470, y: 555, s: 1, logo: true, anim: 'bob' },
    // the flagpole on its own lawn south of the stadium, clear of the sign from every side
    { ...flagpole(), x: 700, y: 800, s: 1 },
  ];
}

export function icon(name) {
  const I = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>',
    follow: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    trade: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M6 10v10h12V10"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m17 9 5 6M22 9l-5 6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    speed: '<path d="M4 6l7 6-7 6V6ZM13 6l7 6-7 6V6Z"/>',
    bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    log: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    building: '<path d="M4 21V8l6-4v17M10 21V10h10v11M14 14h2M14 17h2"/>',
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="ic">${I[name] || ''}</svg>`;
}
