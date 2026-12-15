/* extras kit v1.5（文藝復興版）：展示迴廊導覽小人（立勛 Q 版 3D，義大利文藝復興服飾）。ES module；由 extras.js 以 import() 載入。
   設定：XCFG.guide = { three:'three.module.js 路徑', outfits:{區域:{...}}, works:[{img,full,zh,en,region,hat,cap}], walk,stop,open } */
let THREE;
const TAU = Math.PI * 2;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export async function mount(host, G){
  THREE = await import(new URL(G.three, location.href).href);
  return new Guide(host, G);
}
/* ---------- 材質 ---------- */
let grad = null;
function toon(c, o = {}){
  if (!grad){ const d = new Uint8Array([90, 90, 90, 255, 180, 180, 180, 255, 255, 255, 255, 255]); grad = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true; }
  return new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, o));
}
const S = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), toon(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
const Cy = (rt, rb, h, c, x = 0, y = 0, z = 0, seg = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), toon(c)); m.position.set(x, y, z); return m; };
const B = (w, h, d, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(c)); m.position.set(x, y, z); return m; };
const Co = (r, h, c, x = 0, y = 0, z = 0, seg = 20) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), toon(c)); m.position.set(x, y, z); return m; };
const T = (r, t, c, x = 0, y = 0, z = 0, arc = TAU) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 28, arc), toon(c)); m.position.set(x, y, z); return m; };
const Ca = (r, l, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), toon(c)); m.position.set(x, y, z); return m; };
const grp = (...a) => { const g = new THREE.Group(); a.forEach(x => x && g.add(x)); return g; };
function prism(w, h, d, c, y = 0){ const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); const m = new THREE.Mesh(g, toon(c)); m.position.y = y; return m; }

/* ---------- 立勛 Q 版小人 ---------- */
function makeHero(){
  const root = new THREE.Group();
  const skin = '#FAD3B8';
  const P = {};
  // 腿
  P.legL = grp(Ca(.11, .2, '#3A3352', 0, -.16, 0), S(.13, '#6B4A2A', 0, -.34, .05, 1, .6, 1.4)); P.legL.position.set(-.13, .5, 0);
  P.legR = grp(Ca(.11, .2, '#3A3352', 0, -.16, 0), S(.13, '#6B4A2A', 0, -.34, .05, 1, .6, 1.4)); P.legR.position.set(.13, .5, 0);
  // 身體
  P.body = new THREE.Group(); P.body.position.y = .82;
  P.torso = Ca(.27, .3, '#FFFFFF', 0, 0, 0); P.body.add(P.torso);
  P.vestL = B(.2, .5, .5, '#3D8FD8', -.15, -.02, 0); P.vestR = B(.2, .5, .5, '#3D8FD8', .15, -.02, 0);
  P.vestL.scale.set(1, 1, 1.12); P.vestR.scale.set(1, 1, 1.12);
  P.body.add(P.vestL, P.vestR);
  P.sash = T(.285, .045, '#F6C46E', 0, -.2, 0); P.sash.rotation.x = Math.PI / 2; P.body.add(P.sash);
  P.scarf = T(.16, .05, '#1B5E2E', 0, .3, .02); P.scarf.rotation.x = Math.PI / 2; P.body.add(P.scarf);
  P.dots = new THREE.Group(); P.body.add(P.dots);
  // 手
  const arm = side => { const g = grp(Ca(.08, .22, '#FFFFFF', 0, -.16, 0), S(.09, skin, 0, -.34, 0)); g.position.set(side * .36, 1.03, 0); g.rotation.z = side * .18; return g; };
  P.armL = arm(-1); P.armR = arm(1);
  // 頭
  P.head = new THREE.Group(); P.head.position.y = 1.55;
  P.head.add(S(.52, skin, 0, 0, 0, 1, .95, .96));
  P.head.add(S(.09, skin, -.51, -.02, 0), S(.09, skin, .51, -.02, 0));
  for (const s of [-1, 1]){
    P.head.add(S(.06, '#2B2430', s * .17, -.02, .46, 1, 1.25, .6));
    P.head.add(S(.018, '#FFFFFF', s * .17 + .02, .02, .5));
    const ring = T(.13, .016, '#C9CED6', s * .18, -.01, .5); P.head.add(ring);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.125, 24), new THREE.MeshBasicMaterial({ color: '#EAF4FF', transparent: true, opacity: .25 })); lens.position.set(s * .18, -.01, .505); P.head.add(lens);
    const tm = B(.32, .02, .02, '#C9CED6', s * .4, .02, .3); tm.rotation.y = s * 1.2; P.head.add(tm);
    P.head.add(B(.12, .025, .03, '#5E5A5A', s * .17, .14, .47));
    P.head.add(S(.075, '#8FC878', s * .3, -.15, .4, 1, .6, .4));
  }
  P.head.add(B(.07, .02, .02, '#C9CED6', 0, 0, .51));
  const smile = T(.1, .02, '#B5523B', 0, -.17, .47, Math.PI); smile.rotation.z = Math.PI; P.head.add(smile);
  P.head.add(S(.04, '#F2B89A', 0, -.07, .5));
  // 捲髮（灰白相間）
  const hairC = ['#5E5A5A', '#7D7877', '#A7A2A0', '#6A6564'];
  let k = 0;
  for (let i = 0; i < 70; i++){
    const u = (i * 0.618034) % 1, v = i / 70;
    const th = u * TAU, ph = Math.acos(1 - v * 1.25);
    const x = Math.sin(ph) * Math.cos(th), y = Math.cos(ph), z = Math.sin(ph) * Math.sin(th);
    if (z > .35 && y < .62) continue;
    if (y < -.05) continue;
    P.head.add(S(.13 + (i % 3) * .02, hairC[k++ % 4], x * .52, y * .5 + .05, z * .5));
  }
  P.hat = new THREE.Group(); P.hat.position.y = .47; P.head.add(P.hat);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.45, 24), new THREE.MeshBasicMaterial({ color: '#1F3A1B', transparent: true, opacity: .16 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .01;
  root.add(P.legL, P.legR, P.body, P.armL, P.armR, P.head, shadow);
  root.userData.P = P;
  return root;
}
function setOutfit(hero, o){
  const P = hero.userData.P;
  P.torso.material.color.set(o.shirt); P.armL.children[0].material.color.set(o.shirt); P.armR.children[0].material.color.set(o.shirt);
  for (const v of [P.vestL, P.vestR]){ v.visible = !!o.vest; if (o.vest) v.material.color.set(o.vest); }
  P.sash.visible = !!o.sash; if (o.sash) P.sash.material.color.set(o.sash);
  P.scarf.visible = !!o.scarf; if (o.scarf) P.scarf.material.color.set(o.scarf);
  for (const l of [P.legL, P.legR]){ l.children[0].material.color.set(o.pants); l.children[1].material.color.set(o.shoes || '#6B4A2A'); }
  P.dots.clear();
  (o.dots || []).forEach((c, i) => { const a = -.9 + i * .45; P.dots.add(S(.045, c, Math.sin(a) * .3, -.05 + (i % 2) * .16, Math.cos(a) * .3)); });
}
/* ---------- 地標帽子／配件 ---------- */
const columns = (n, r, h, c, rad, y, zf = 1) => { const g = new THREE.Group(); for (let i = 0; i < n; i++){ const a = i / n * TAU; g.add(Cy(r, r, h, c, Math.cos(a) * rad, y, Math.sin(a) * rad * zf, 10)); } return g; };
const rowCols = (xs, z, r, h, c, y) => grp(...xs.map(x => Cy(r, r * 1.1, h, c, x, y, z, 10)));
export const HATS = {
  frame(){ const G = '#C9A227'; const g = grp(B(.56, .07, .1, G, 0, .72), B(.56, .07, .1, G, 0, .1), B(.07, .62, .1, G, -.245, .41), B(.07, .62, .1, G, .245, .41), B(.43, .56, .04, '#6B5B3A', 0, .41, -.01), S(.075, '#E7D3A0', 0, .5, .03, 1, 1.1, .5), B(.2, .1, .02, '#4E6B3A', 0, .27, .02)); const sm = T(.09, .014, '#8A5A3A', 0, .46, .06, Math.PI); sm.rotation.z = Math.PI; g.add(sm); return g; },
  longtable(){ const g = grp(B(.92, .05, .34, '#FFFFFF', 0, .3), B(.05, .27, .05, '#C9B48A', -.4, .15, .1), B(.05, .27, .05, '#C9B48A', .4, .15, .1), B(.05, .27, .05, '#C9B48A', -.4, .15, -.1), B(.05, .27, .05, '#C9B48A', .4, .15, -.1)); for (let i = 0; i < 13; i++) g.add(S(i === 6 ? .06 : .045, i === 6 ? '#C9A227' : '#FAD3B8', -.4 + i * .0667, .42, -.06 + (i % 2) * .02)), g.add(B(.05, .09, .04, ['#3F88C5', '#E4572E', '#F3C13A', '#2A9D8F'][i % 4], -.4 + i * .0667, .35, -.06)); return g; },
  rockcave(){ return grp(Cy(.42, .46, .06, '#6E6656', 0, .03), Co(.28, .62, '#8A7F6A', -.2, .34), Co(.22, .5, '#A39A84', .22, .28), Co(.2, .42, '#7A705C', .02, .24, -.22), S(.16, '#2B2A25', 0, .14, .22, 1, 1, .5)); },
  shell(){ const g = new THREE.Group(); for (let i = 0; i < 7; i++){ const a = -1.2 + i * .4; const f = grp(S(.12, i % 2 ? '#F3E3C3' : '#E6CFA0', 0, .26, 0, .5, 1.7, .3)); f.position.y = .1; f.rotation.z = a; g.add(f); } g.add(S(.08, '#D9B77A', 0, .1), S(.05, '#F3F0E4', .3, .08, .12)); return g; },
  orangegrove(){ const g = grp(Cy(.04, .05, .3, '#6B4A2A', 0, .15), S(.34, '#3E7D3A', 0, .5, 0, 1, .85, 1), S(.2, '#2F6B34', .22, .62, .1)); [[-.2, .45, .26], [.18, .38, .3], [.05, .66, .28], [-.28, .6, .1], [.3, .5, .16]].forEach(p => g.add(S(.07, '#F28C28', p[0], p[1], p[2]))); [[.1, .72, .2], [-.12, .3, .3]].forEach(p => g.add(S(.03, '#FFFFFF', p[0], p[1], p[2]))); return g; },
  archway(){ const C = '#F1EBDD'; return grp(B(.92, .06, .42, '#E4DCC8', 0, .03), B(.72, .06, .32, '#EFE7D4', 0, .09), Cy(.06, .07, .52, C, -.3, .38, 0, 12), Cy(.06, .07, .52, C, .3, .38, 0, 12), T(.3, .06, C, 0, .64, 0, Math.PI), S(.05, '#FAD3B8', -.06, .24, .1), S(.05, '#FAD3B8', .06, .24, .1), B(.06, .14, .04, '#3F88C5', -.06, .15, .1), B(.06, .14, .04, '#C0392B', .06, .15, .1)); },
  curtain(){ const g = grp(B(.82, .04, .04, '#C9A227', 0, .74), B(.2, .62, .08, '#4E8F4A', -.28, .42), B(.2, .62, .08, '#4E8F4A', .28, .42), S(.04, '#C9A227', -.28, .09, .06), S(.04, '#C9A227', .28, .09, .06), S(.06, '#FAD3B8', -.07, .1, .12), S(.06, '#FAD3B8', .07, .1, .12), S(.14, '#FFFFFF', 0, .06, .1, 1.6, .5, .8)); g.children[1].rotation.z = .08; g.children[2].rotation.z = -.08; return g; },
  hands(){ const a = Ca(.05, .26, '#FAD3B8', -.2, .32); a.rotation.z = Math.PI / 2; const b = Ca(.05, .26, '#FAD3B8', .22, .34); b.rotation.z = Math.PI / 2; return grp(Cy(.36, .4, .08, '#6F9E4D', 0, .04), a, b, S(.03, '#FFE08A', .01, .33, 0), S(.02, '#FFE08A', .02, .42, 0), S(.02, '#FFE08A', 0, .25, 0)); },
  poplar(){ const w = T(.38, .04, '#3F88C5', 0, .03, 0); w.rotation.x = Math.PI / 2; return grp(Cy(.4, .42, .04, '#8DB874', 0, .02), w, Cy(.03, .04, .26, '#6B4A2A', 0, .15), S(.16, '#4E8A3C', 0, .6, 0, .8, 2.5, .8), S(.07, '#6BBF59', .08, .45, .1)); },
  barrelvault(){ const g = grp(B(.76, .05, .92, '#C9B48A', 0, .025), B(.05, .12, .8, '#E9E1CE', -.3, .09), B(.05, .12, .8, '#E9E1CE', .3, .09)); for (let i = 0; i < 4; i++) g.add(T(.3, .035, '#E9E1CE', 0, .15, -.3 + i * .2, Math.PI)); g.add(B(.05, .05, .8, '#E9E1CE', 0, .46)); return g; },
  lapdog(){ const g = grp(B(.62, .12, .42, '#C0392B', 0, .06), S(.17, '#F2E8D5', 0, .25, 0, 1.4, .9, 1), S(.1, '#F2E8D5', .22, .34, 0), S(.05, '#D9B88A', .22, .42, .08, .6, 1.4, .6), S(.05, '#D9B88A', .22, .42, -.08, .6, 1.4, .6), S(.05, '#F2E8D5', -.26, .33, 0, 1, 1.6, 1), S(.025, '#1B1B1B', .31, .33, 0)); return g; },
  sling(){ const loop = T(.2, .02, '#8A6A3A', 0, .4, 0); const s1 = Ca(.015, .3, '#8A6A3A', 0, .75, 0); return grp(B(.54, .1, .4, '#F4F1EA', 0, .05), loop, s1, S(.07, '#8F9AA5', 0, .22, 0)); },
  pyramid(){ return grp(B(.86, .08, .5, '#EDE6D6', 0, .04), prism(.7, .6, .32, '#F4F1EA', .08), S(.08, '#F4F1EA', 0, .74), B(.56, .08, .14, '#E4DCCB', 0, .18, .2)); },
  marbleblock(){ const b = B(.6, .46, .46, '#F4F1EA', 0, .26); b.rotation.y = .3; const c = Co(.03, .26, '#9AA0A8', .34, .42, .12); c.rotation.z = -.7; const m = Cy(.06, .06, .16, '#8B5A2B', -.3, .58, 0, 12); m.rotation.z = Math.PI / 2; const hd = Cy(.014, .014, .3, '#8B5A2B', -.3, .5, 0, 8); hd.rotation.z = .5; return grp(b, c, m, hd, B(.2, .16, .2, '#E4DCCB', .18, .52, .1), S(.03, '#FFFFFF', .42, .1, .2), S(.02, '#FFFFFF', .5, .06, .1)); },
  bronzehat(){ const f = Ca(.025, .36, '#4E8A3C', .38, .4, 0); f.rotation.z = -.7; return grp(Cy(.52, .52, .04, '#A9794A', 0, .04), S(.3, '#B98852', 0, .12, 0, 1, .7, 1), (() => { const t = T(.3, .025, '#6B4A2A', 0, .1, 0); t.rotation.x = Math.PI / 2; return t; })(), f, S(.05, '#5CA04A', .3, .1, .26), S(.05, '#5CA04A', -.3, .1, .26)); }
};
function beret(c){ const dark = new THREE.Color(c).multiplyScalar(.7); const g = grp(S(.5, c, 0, .02, 0, 1, .42, 1), S(.04, dark, 0, .24, 0), (() => { const t = T(.44, .05, dark, 0, -.08, 0); t.rotation.x = Math.PI / 2; return t; })(), Ca(.025, .3, '#C9A227', .3, .22, .14)); g.children[3].rotation.z = -1.1; g.rotation.z = .1; return g; }
/* ---------- 走廊 ---------- */
function labelTex(a, b){
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d');
  x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(4, 4, 504, 88, 40); x.fill(); x.lineWidth = 6; x.strokeStyle = '#8FC878'; x.stroke();
  x.fillStyle = '#1F3A1B'; x.textAlign = 'center'; x.font = '800 36px system-ui, "Noto Sans TC", sans-serif'; x.fillText(a, 256, 48);
  x.font = '500 22px system-ui, sans-serif'; x.fillStyle = '#2F4D2A'; x.fillText(b, 256, 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function floorTex(){
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#EADFC4'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#C9B48A'; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
class Guide {
  constructor(host, G){
    this.G = G; this.host = host; this.works = G.works; this.N = this.works.length;
    this.SP = 4.2; this.walkSpeed = G.walkSpeed || 1.9; this.tStop = G.stop || 1; this.tOpen = G.open || 3;
    host.innerHTML = `<div class="gstage" role="img" aria-label="${G.alt || ''}"><canvas></canvas><div class="ghud"><b class="gnum"></b><span class="gname"></span><small class="gdress"></small></div><div class="gzoom" hidden><figure><img alt=""><figcaption></figcaption></figure></div></div>
    <div class="xbtnrow gctl" style="justify-content:center"><button type="button" class="xbtn alt" data-g="prev" aria-label="上一件 Previous">◀ 上一件 Prev</button><button type="button" class="xbtn" data-g="pause" aria-pressed="false">⏸ 暫停 Pause</button><button type="button" class="xbtn alt" data-g="next" aria-label="下一件 Next">下一件 Next ▶</button></div>`;
    this.cv = host.querySelector('canvas'); this.zoom = host.querySelector('.gzoom');
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: this.cv, antialias: true, preserveDrawingBuffer: !!G.capture });
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.outputColorSpace = THREE.SRGBColorSpace;
    const sc = this.scene = new THREE.Scene(); sc.background = new THREE.Color('#EEF7E3'); sc.fog = new THREE.Fog('#EEF7E3', 14, 30);
    this.cam = new THREE.PerspectiveCamera(36, 1, .1, 80);
    sc.add(new THREE.HemisphereLight('#FFFFFF', '#8FC878', 1.6)); const d = new THREE.DirectionalLight('#FFFFFF', 1.5); d.position.set(3, 8, 6); sc.add(d);
    const L = this.N * this.SP + 20;
    const ft = floorTex(); ft.repeat.set(L / 1.2, 6 / 1.2);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(L, 6), new THREE.MeshLambertMaterial({ map: ft })); floor.rotation.x = -Math.PI / 2; floor.position.set(L / 2 - 10, 0, 1); sc.add(floor);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(L, 5), new THREE.MeshLambertMaterial({ color: '#EFE7D0', emissive: '#E6DCBC', emissiveIntensity: .5 })); wall.position.set(L / 2 - 10, 2.5, -2); sc.add(wall);
    sc.add(Object.assign(B(L, .3, .1, '#8FC878', L / 2 - 10, .15, -1.95)));
    sc.add(Object.assign(B(L, .08, .1, '#C9A227', L / 2 - 10, 3.9, -1.95)));
    // 迴廊：壁柱＋半圓拱（每件作品一個壁龕）
    const BC = ['#3F88C5', '#E4572E', '#F3C13A', '#2A9D8F'];
    for (let i = -1; i <= this.N; i++){
      const px = i * this.SP + this.SP / 2;
      sc.add(Cy(.17, .2, 3.9, '#F4EEDC', px, 2.0, -1.88, 14), B(.5, .16, .3, '#E4DCC8', px, .08, -1.85), B(.5, .2, .3, '#E4DCC8', px, 3.95, -1.85));
    }
    for (let i = 0; i < this.N; i++){
      const arch = T(1.5, .06, BC[i % 4], i * this.SP, 3.35, -1.93, Math.PI); sc.add(arch);
    }
    const tl = new THREE.TextureLoader();
    this.frames = this.works.map((w, i) => {
      const x = i * this.SP, g = new THREE.Group(); g.position.set(x, 2.05, -1.9);
      g.add(B(2.5, 1.95, .08, '#FFFFFF', 0, 0, 0), B(2.62, 2.07, .05, BC[i % 4], 0, 0, -.03));
      const mount = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.72), new THREE.MeshBasicMaterial({ color: '#F6F0DE' })); mount.position.z = .045; g.add(mount);
      const mat = new THREE.MeshBasicMaterial({ color: '#F3EDDA' }); const pic = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); pic.position.z = .05; pic.scale.set(2.3, 1.72, 1); g.add(pic);
      tl.load(w.img, t => { t.colorSpace = THREE.SRGBColorSpace; const a = t.image.width / t.image.height, fa = 2.3 / 1.72; const pw = a > fa ? 2.3 : 1.72 * a, ph = a > fa ? 2.3 / a : 1.72; pic.scale.set(pw * .96, ph * .96, 1); mat.map = t; mat.color.set('#FFFFFF'); mat.needsUpdate = true; });
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .34), new THREE.MeshBasicMaterial({ map: labelTex(w.zh, w.en || ''), transparent: true })); lab.position.set(0, -1.28, .06); g.add(lab);
      const lamp = grp(Cy(.03, .03, .35, '#5E5A5A', 0, 1.35, .25), Co(.18, .16, '#E3B341', 0, 1.15, .4)); g.add(lamp);
      sc.add(g); return g;
    });
    this.hero = makeHero(); this.hero.position.set(-3, 0, .2); sc.add(this.hero);
    this.curRegion = null; this.curHat = null;
    this.i = 0; this.phase = 'walk'; this.pt = 0; this.paused = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.walkT = 0; this.pop = 0;
    this.dress(0, true);
    this.hero.position.x = this.targetX(0) - 3.2;
    this.camX = this.hero.position.x + 1;
    host.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => this.cmd(b.dataset.g)));
    this.zoom.addEventListener('click', () => { if (this.phase === 'open') { this.pt = this.tOpen; } });
    this.pbtn = host.querySelector('[data-g="pause"]'); this.syncBtn();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(this.cv.parentElement); this.resize();
    this.last = performance.now(); this.raf = requestAnimationFrame(t => this.tick(t));
    this.hud();
    window.__xguide = this;
  }
  targetX(i){ return i * this.SP - 1.55; }
  dress(i, now){
    const w = this.works[i], o = this.G.outfits[w.region];
    if (w.region !== this.curRegion){ setOutfit(this.hero, o); this.curRegion = w.region; }
    if (w.hat !== this.curHat || o.cap !== this.curCap){ const H = this.hero.userData.P.hat; H.clear(); H.add(beret(o.cap || '#9E2A2B')); const f = HATS[w.hat]; if (f){ const h = f(); h.scale.setScalar(.8 * (w.hatScale || 1)); h.position.y = .17; H.add(h); this.hatObj = h; } this.curHat = w.hat; this.curCap = o.cap; this.pop = now ? 1 : 0; }
  }
  hud(){
    const w = this.works[this.i], o = this.G.outfits[w.region];
    this.host.querySelector('.gnum').textContent = `${this.i + 1}／${this.N}`;
    this.host.querySelector('.gname').textContent = w.zh;
    this.host.querySelector('.gdress').textContent = `${o.zh}${w.hatZh ? '＋' + w.hatZh : ''}`;
  }
  cmd(c){
    if (c === 'pause'){ this.paused = !this.paused; this.syncBtn(); return; }
    this.closeZoom(true);
    this.i = (this.i + (c === 'next' ? 1 : -1) + this.N) % this.N;
    this.hero.position.x = this.targetX(this.i) - 2.2; this.phase = 'walk'; this.pt = 0; this.dress(this.i, true); this.hud();
  }
  syncBtn(){ this.pbtn.setAttribute('aria-pressed', this.paused); this.pbtn.textContent = this.paused ? '▶ 繼續 Play' : '⏸ 暫停 Pause'; this.host.querySelector('.gstage').classList.toggle('paused', this.paused); }
  openZoom(){ const w = this.works[this.i]; const im = this.zoom.querySelector('img'); im.src = w.full || w.img; im.alt = w.cap || w.zh; this.zoom.querySelector('figcaption').textContent = w.cap ? `${w.zh}｜${w.cap}` : w.zh; this.zoom.hidden = false; requestAnimationFrame(() => this.zoom.classList.add('on')); }
  closeZoom(fast){ this.zoom.classList.remove('on'); if (fast) this.zoom.hidden = true; else setTimeout(() => { if (!this.zoom.classList.contains('on')) this.zoom.hidden = true; }, 380); }
  resize(){ const el = this.cv.parentElement; const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h < 1.1 ? 46 : 36; this.cam.updateProjectionMatrix(); }
  tick(t){
    if (this.dead) return;
    const dt = Math.min(.05, (t - this.last) / 1000); this.last = t;
    if (!this.manual) this.frame(dt);
    this.raf = requestAnimationFrame(tt => this.tick(tt));
  }
  advance(dt){ this.frame(dt); }
  frame(dt){
    if (!this.paused) this.step(dt);
    this.pose(this.paused ? 0 : dt);
    const nar = this.cam.aspect < 1.1;
    const hx = this.hero.position.x; this.camX += (hx + (nar ? .8 : 1.1) - this.camX) * Math.min(1, dt * 3);
    this.cam.position.set(this.camX, nar ? 2.2 : 2.1, nar ? 7.4 : 6.6); this.cam.lookAt(this.camX, 1.55, -.6);
    this.renderer.render(this.scene, this.cam);
  }
  step(dt){
    this.pt += dt;
    const H = this.hero, tx = this.targetX(this.i);
    if (this.phase === 'walk'){
      const dx = tx - H.position.x;
      if (Math.abs(dx) < .03){ H.position.x = tx; this.phase = 'stop'; this.pt = 0; }
      else { H.position.x += Math.sign(dx) * Math.min(Math.abs(dx), this.walkSpeed * dt); this.walkT += dt * 9; }
    } else if (this.phase === 'stop'){ if (this.pt >= this.tStop){ this.phase = 'open'; this.pt = 0; this.openZoom(); } }
    else if (this.phase === 'open'){ if (this.pt >= this.tOpen){ this.phase = 'close'; this.pt = 0; this.closeZoom(); } }
    else if (this.phase === 'close'){ if (this.pt >= .45){ this.i = (this.i + 1) % this.N; if (this.i === 0) H.position.x = this.targetX(0) - 3.2; this.dress(this.i, true); this.hud(); this.phase = 'walk'; this.pt = 0; } }
  }
  pose(dt){
    const P = this.hero.userData.P, walking = this.phase === 'walk' && !this.paused;
    const sw = walking ? Math.sin(this.walkT) : 0; const point0 = this.phase === 'stop' || this.phase === 'open';
    P.legL.rotation.x = sw * .6; P.legR.rotation.x = -sw * .6;
    P.armL.rotation.x = -sw * .5; P.armR.rotation.x = point0 ? 0 : sw * .5;
    const bob = walking ? Math.abs(Math.sin(this.walkT)) * .06 : 0;
    P.body.position.y = .82 + bob; P.head.position.y = 1.55 + bob;
    const face = this.phase === 'walk' ? Math.PI / 2 : .35;
    this.hero.rotation.y += (face - this.hero.rotation.y) * Math.min(1, (dt || .016) * 6);
    const point = this.phase === 'stop' || this.phase === 'open';
    P.armR.rotation.z += ((point ? 2.1 : .18) - P.armR.rotation.z) * Math.min(1, (dt || .016) * 6);
    P.head.rotation.z = walking ? Math.sin(this.walkT * .5) * .05 : 0;
    if (this.pop > 0){ this.pop = Math.max(0, this.pop - (dt || 0) * 2.2); const s = 1 + Math.sin(this.pop * Math.PI) * .35; P.hat.scale.setScalar(s); }
    if (this.hatObj && this.hatObj.userData.smoke && dt){ this.hatObj.userData.smoke.forEach((s, k) => { s.position.y += dt * .25; if (s.position.y > 1.5) s.position.y = .95; s.scale.setScalar(.8 + (s.position.y - .95)); }); }
  }
  destroy(){ this.dead = true; cancelAnimationFrame(this.raf); try { this.ro.disconnect(); } catch (e) {} this.renderer.dispose(); if (window.__xguide === this) window.__xguide = null; }
}
