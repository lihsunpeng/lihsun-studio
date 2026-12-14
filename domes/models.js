// Parametric church builder for Dome Evolution 02-20.
// Proportions come from each spec's real dimensions (metres); the whole
// model is scaled so its longest horizontal extent fits the stage, while
// internal ratios (facade W/H, dome Ø/total H, drum, towers) stay true.
// Frame-line tracing: facade outline, gable slope, dome silhouette and
// opening rhythm follow the front photo of each church (see panel notes).

export function makeBuilder(THREE, M, helpers) {
  const { mesh, box, cyl, prism, archPanel, std } = helpers;
  const mat = c => std({ color: c, roughness: .88 });
  const glassM = M.glass, goldM = M.gold, darkM = M.dark;

  function domeAssembly(s, u, cx, baseY, cz, phase2) {
    const g = new THREE.Group(); g.position.set(cx, baseY, cz);
    const R = s.domeD / 2 * u, drumH = (s.drumH || s.domeD * .32) * u;
    const bodyM = mat(s.c.body), trimM = mat(s.c.trim), domeM = mat(s.c.dome);
    // drum with windows + pilasters
    const seg = s.dome === 'octPoint' || s.plan === 'octagon' ? 8 : 36;
    const drum = cyl(R, R * 1.03, drumH, s.drumMarble ? M.marble : bodyM, 0, drumH / 2, 0, seg);
    if (s.oval) drum.scale.z = .72;
    g.add(drum);
    const nWin = s.drumWin || 12;
    for (let i = 0; i < nWin; i++) {
      const a = i / nWin * Math.PI * 2;
      const zz = Math.cos(a) * R * (s.oval ? .72 : 1);
      const w = archPanel(R * .3, drumH * .62, glassM, Math.sin(a) * R, drumH * .18, zz, a);
      g.add(w);
      const p = box(R * .09, drumH * .96, R * .09, trimM,
        Math.sin(a + Math.PI / nWin) * R * 1.01, drumH / 2, Math.cos(a + Math.PI / nWin) * R * (s.oval ? .72 : 1) * 1.01);
      g.add(p);
    }
    const cor = cyl(R * 1.09, R * 1.09, drumH * .14, trimM, 0, drumH, 0, seg);
    if (s.oval) cor.scale.z = .72;
    g.add(cor);
    // dome shell
    const domeH = (s.domeH || s.domeD * .62) * u;
    let shell;
    if (s.dome === 'bell') {
      const pts = [];
      for (let i = 0; i <= 14; i++) { const t = i / 14, a = t * Math.PI / 2;
        pts.push(new THREE.Vector2(Math.max(.02, R * Math.cos(a) * (1 + .16 * Math.sin(t * Math.PI))), domeH * Math.sin(a) ** .82)); }
      shell = mesh(new THREE.LatheGeometry(pts, 36), domeM, 0, drumH, 0);
    } else {
      shell = mesh(new THREE.SphereGeometry(R, seg === 8 ? 8 : 40, 22, 0, Math.PI * 2, 0, Math.PI / 2),
        s.domeTile ? M.terra : domeM, 0, drumH, 0);
      shell.scale.y = domeH / R;
      if (seg === 8) shell.rotation.y = Math.PI / 8;
    }
    if (s.oval) shell.scale.z = .72;
    g.add(shell);
    // ribs
    const ribs = s.ribs || 0;
    for (let i = 0; i < ribs; i++) {
      const a = i / ribs * Math.PI * 2;
      const rib = mesh(new THREE.TorusGeometry(R * 1.005, Math.max(.035, R * .028), 8, 26, Math.PI / 2),
        s.ribGold ? goldM : trimM, 0, drumH, 0);
      rib.rotation.y = a; rib.scale.y = domeH / R; if (s.oval) rib.scale.z = .72;
      g.add(rib);
    }
    // lantern
    const ly = drumH + domeH;
    if (s.dome === 'spiral') { // Sant'Ivo: stacked shrinking tiers + spiral finial
      let y = ly, r = R * .42;
      for (let i = 0; i < 5; i++) {
        g.add(cyl(r, r * 1.12, R * .3, bodyM, 0, y + R * .15, 0, 12));
        g.add(mesh(new THREE.ConeGeometry(r * 1.25, R * .34, 12), domeM, 0, y + R * .44, 0));
        y += R * .36; r *= .78;
      }
      const pts = [];
      for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 5;
        pts.push(new THREE.Vector3(Math.cos(a) * R * .16 * (1 - t * .6), y + t * R * .72, Math.sin(a) * R * .16 * (1 - t * .6))); }
      g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, R * .05, 8), goldM, 0, 0, 0));
      g.add(mesh(new THREE.SphereGeometry(R * .13, 12, 10), goldM, 0, y + R * .84, 0));
    } else if (s.lantern !== false) {
      const lr = R * (s.lanternR || .2), lh = R * (s.lanternH || .55);
      g.add(cyl(lr * 1.25, lr * 1.4, lh * .22, trimM, 0, ly + lh * .1, 0, 18));
      g.add(cyl(lr, lr, lh * .62, s.drumMarble ? M.marble : bodyM, 0, ly + lh * .5, 0, 14));
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2;
        g.add(archPanel(lr * .62, lh * .5, glassM, Math.sin(a) * lr, ly + lh * .24, Math.cos(a) * lr, a)); }
      g.add(mesh(new THREE.ConeGeometry(lr * 1.5, lh * .62, 18), s.lanternGold ? goldM : domeM, 0, ly + lh * 1.05, 0));
      g.add(mesh(new THREE.SphereGeometry(lr * .34, 12, 10), goldM, 0, ly + lh * 1.44, 0));
      g.add(box(lr * .14, lh * .5, lr * .14, goldM, 0, ly + lh * 1.68, 0));
      g.add(box(lr * .72, lr * .14, lr * .14, goldM, 0, ly + lh * 1.76, 0));
    }
    if (phase2) phase2.push(g);
    return g;
  }

  function tower(s, u, x, z, hM, wM, phase2, opts = {}) {
    const t = new THREE.Group(); t.position.set(x, 0, z);
    const h = hM * u, w = wM * u, bodyM = mat(s.c.body), trimM = mat(s.c.trim);
    t.add(box(w, h * .78, w, opts.marble ? M.marble : bodyM, 0, h * .39, 0));
    if (opts.stripes) for (let i = 1; i < 6; i++)
      t.add(box(w * 1.03, h * .035, w * 1.03, mat(0x4E8D7C), 0, h * .13 * i, 0));
    t.add(box(w * 1.14, h * .05, w * 1.14, trimM, 0, h * .8, 0));
    t.add(box(w * .94, h * .13, w * .94, opts.marble ? M.marble : bodyM, 0, h * .875, 0));
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(a =>
      t.add(archPanel(w * .42, h * .1, darkM, Math.sin(a) * w * .48, h * .83, Math.cos(a) * w * .48, a)));
    if (opts.pyramid) {
      const cone = mesh(new THREE.ConeGeometry(w * .78, h * .16, 4), mat(s.c.dome), 0, h * 1.02, 0);
      cone.rotation.y = Math.PI / 4; t.add(cone);
    } else if (opts.spire !== false) {
      t.add(mesh(new THREE.ConeGeometry(w * .62, h * .18, 14), mat(s.c.dome), 0, h * 1.03, 0));
      t.add(mesh(new THREE.SphereGeometry(w * .12, 10, 8), goldM, 0, h * 1.15, 0));
    }
    if (phase2) phase2.push(t);
    return t;
  }

  function facade(s, u, wM, hM, z, opts = {}) {
    const f = new THREE.Group(); f.position.z = z;
    const w = wM * u, h = hM * u, bodyM = mat(s.c.body), trimM = mat(s.c.trim);
    f.add(box(w, h, .5, opts.marble ? M.marble : bodyM, 0, h / 2, 0));
    if (opts.stripes) for (let i = 1; i < 5; i++)
      f.add(box(w * 1.01, h * .045, .54, mat(0x4E8D7C), 0, h * .19 * i, 0));
    if (opts.pediment !== false) {
      const ped = prism(w * (opts.pedW || .72), h * (opts.pedH || .2), .56, trimM, 0, h, 0);
      f.add(ped);
    }
    if (opts.attic) f.add(box(w * .96, h * .2, .54, bodyM, 0, h * 1.08, 0));
    // pilasters / columns rhythm from frame lines
    const n = opts.pilasters || 5;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + w * (i + .5) / n;
      f.add(box(w * .055, h * .92, .16, trimM, x, h * .46, .3));
      f.add(box(w * .085, h * .05, .2, trimM, x, h * .94, .3));
    }
    f.add(box(w * 1.02, h * .055, .6, trimM, 0, h * .985, 0));
    f.add(box(w * 1.02, h * .045, .6, trimM, 0, h * .55, 0));
    // doors + windows
    const doors = opts.doors || 3;
    for (let i = 0; i < doors; i++) {
      const x = doors === 1 ? 0 : -w * .3 + i * w * .3;
      f.add(archPanel(w * .13, h * .4, darkM, x, 0, .27));
      f.add(archPanel(w * .1, h * .24, glassM, x, h * .62, .27));
    }
    if (opts.rose) {
      const rose = cyl(w * .11, w * .11, .12, glassM, 0, h * .74, .3, 24);
      rose.rotation.x = Math.PI / 2; f.add(rose);
      const ring = mesh(new THREE.TorusGeometry(w * .11, w * .018, 8, 28), trimM, 0, h * .74, .34);
      f.add(ring);
    }
    if (opts.curve) { // Baroque undulating facade: convex centre bay
      const bay = cyl(w * .3, w * .3, h * .96, bodyM, 0, h * .48, .1, 24);
      bay.scale.z = .42; f.add(bay);
    }
    return f;
  }

  function build(s) {
    const root = new THREE.Group();
    const phase2 = [];
    const estH = (s.wallH || s.H * .42) * 1.25 + (s.drumH || 0) + (s.domeH || 0) + s.domeD * (s.dome === 'spiral' ? .9 : .38);
    const u = 12.6 / Math.max(s.L, s.W, estH * 1.02, s.H * .8); // metres -> stage units
    const L = s.L * u, W = s.W * u, bodyM = mat(s.c.body), trimM = mat(s.c.trim), roofM = mat(s.c.roof);
    const wallH = (s.wallH || s.H * .42) * u;
    // steps
    for (let i = 0; i < 3; i++)
      root.add(box(W * 1.14 - i * .4, .16, L * 1.06 - i * .4, M.stone, 0, .08 + i * .14, 0));

    if (s.plan === 'round') { // Tempietto: circular colonnade
      const R = W / 2;
      root.add(cyl(R * 1.16, R * 1.22, .5, M.stone, 0, .65, 0, 36));
      root.add(cyl(R * .62, R * .66, wallH, bodyM, 0, .9 + wallH / 2, 0, 28));
      const n = s.columns || 16;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2;
        root.add(cyl(R * .055, R * .065, wallH, trimM, Math.sin(a) * R * .92, .9 + wallH / 2, Math.cos(a) * R * .92, 12));
        root.add(box(R * .16, wallH * .07, R * .16, trimM, Math.sin(a) * R * .92, .9 + wallH * .97, Math.cos(a) * R * .92)); }
      root.add(cyl(R * 1.02, R * 1.02, wallH * .14, trimM, 0, .9 + wallH * 1.06, 0, 36));
      root.add(cyl(R * .94, R * .94, wallH * .1, bodyM, 0, .9 + wallH * 1.18, 0, 36));
      root.add(domeAssembly(s, u, 0, .9 + wallH * 1.22, 0, phase2));
    } else if (s.plan === 'greek' || s.plan === 'central') {
      const armW = W * (s.armRatio || .52), armL = L / 2;
      root.add(box(armW, wallH, L, bodyM, 0, .42 + wallH / 2, 0));
      root.add(box(W, wallH, armW, bodyM, 0, .42 + wallH / 2, 0));
      const r1 = prism(armW * 1.04, wallH * .3, L * .96, roofM, 0, .42 + wallH, 0); root.add(r1);
      const r2 = prism(armW * 1.04, wallH * .3, W * .96, roofM, 0, .42 + wallH, 0);
      r2.rotation.y = Math.PI / 2; root.add(r2);
      // corner chapels
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        if (s.cornerTowers) return;
        root.add(box(W * .2, wallH * .78, L * .2, bodyM, sx * W * .38, .42 + wallH * .39, sz * L * .38));
        root.add(mesh(new THREE.SphereGeometry(W * .13, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          mat(s.c.dome), sx * W * .38, .42 + wallH * .78, sz * L * .38));
      });
      root.add(facade(s, u, s.facadeW || s.W * (s.armRatio || .52), s.facadeH || s.H * .4, L / 2, s.facadeOpts || {}));
      root.add(domeAssembly(s, u, 0, .42 + wallH * 1.18, s.domeZ ? s.domeZ * u : 0, phase2));
    } else if (s.plan === 'octagon' || s.plan === 'oval') {
      const seg = s.plan === 'octagon' ? 8 : 40;
      const body = cyl(W / 2, W / 2 * 1.03, wallH, bodyM, 0, .42 + wallH / 2, 0, seg);
      if (s.plan === 'oval') body.scale.z = L / W;
      if (seg === 8) body.rotation.y = Math.PI / 8;
      root.add(body);
      const n = s.plan === 'octagon' ? 8 : 12;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (seg === 8 ? Math.PI / 8 : 0);
        const rr = W / 2 * 1.005, zz = Math.cos(a) * rr * (s.plan === 'oval' ? L / W : 1);
        root.add(archPanel(W * .11, wallH * .58, glassM, Math.sin(a) * rr, .42 + wallH * .2, zz, a)); }
      const cor = cyl(W / 2 * 1.06, W / 2 * 1.06, wallH * .1, trimM, 0, .42 + wallH, 0, seg);
      if (s.plan === 'oval') cor.scale.z = L / W;
      if (seg === 8) cor.rotation.y = Math.PI / 8;
      root.add(cor);
      if (s.portico) { // Salute / Sant'Andrea entrance portico
        const pz = L / 2;
        for (let i = -2; i <= 2; i++)
          root.add(cyl(W * .028, W * .033, wallH * .92, trimM, i * W * .13, .42 + wallH * .46, pz + W * .1, 12));
        root.add(prism(W * .72, wallH * .24, W * .2, trimM, 0, .42 + wallH * .94, pz + W * .08));
        for (let i = 0; i < 4; i++)
          root.add(box(W * .8 - i * .3, .15, .5, M.stone, 0, .1 + i * .13, pz + W * .22 - i * .12));
      }
      if (s.volutes) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8;
        const v = mesh(new THREE.TorusGeometry(W * .085, W * .032, 10, 22, Math.PI * 1.5), trimM,
          Math.sin(a) * W * .52, .42 + wallH * 1.12, Math.cos(a) * W * .52);
        v.rotation.y = a; root.add(v);
        root.add(mesh(new THREE.SphereGeometry(W * .045, 12, 10), trimM,
          Math.sin(a) * W * .52, .42 + wallH * 1.34, Math.cos(a) * W * .52)); }
      if (s.facadeOpts && s.facadeOpts.curve && !s.portico)
        root.add(facade(s, u, s.W * .92, s.H * .52, L / 2 - .2, s.facadeOpts));
      root.add(domeAssembly(s, u, 0, .42 + wallH * 1.05, 0, phase2));
    } else { // basilica
      const aisleH = wallH * .68;
      root.add(box(W, aisleH, L, bodyM, 0, .42 + aisleH / 2, 0));
      root.add(box(W * (s.naveRatio || .58), wallH * .62, L * .97, bodyM, 0, .42 + aisleH + wallH * .3, -L * .01));
      root.add(prism(W * (s.naveRatio || .58) * 1.06, wallH * .3, L * .94, roofM, 0, .42 + aisleH + wallH * .6, -L * .01));
      [-1, 1].forEach(sg => { const r = box(W * .26, .09, L * .98, roofM, sg * W * .4, .42 + aisleH + wallH * .08, 0);
        r.rotation.z = sg < 0 ? .34 : -.34; root.add(r); });
      const nBays = s.bays || 7;
      for (let i = 0; i < nBays; i++) { const z = L / 2 - L * (i + .5) / nBays;
        [-1, 1].forEach(sg => {
          root.add(archPanel(L / nBays * .52, aisleH * .72, s.aisleGlass ? glassM : mat(s.c.panel || s.c.trim),
            sg * W / 2, .5, z, sg * Math.PI / 2));
          root.add(box(.16, aisleH, .22, trimM, sg * W / 2, .42 + aisleH / 2, z - L / nBays / 2));
        }); }
      if (s.transept) root.add(box(W * 1.24, aisleH * 1.1, L * .2, bodyM, 0, .42 + aisleH * .55, -L * .28));
      if (s.apse) { const ap = cyl(W * .3, W * .3, aisleH * .9, bodyM, 0, .42 + aisleH * .45, -L / 2, 24);
        ap.scale.z = .7; root.add(ap); }
      root.add(facade(s, u, s.facadeW || s.W, s.facadeH || s.H * .42, L / 2, s.facadeOpts || {}));
      root.add(domeAssembly(s, u, 0, .42 + aisleH + wallH * .62, (s.domeZ ?? -s.L * .26) * u, phase2));
    }

    // towers
    if (s.towers) {
      const tw = s.towerW || s.W * .13, th = s.towerH || s.H * .8;
      const tx=s.W*(s.towerXR||.44), tz=s.towerZ ?? s.L*.44;
      const positions = s.towers === 1 ? [[s.towerX || 0, s.towerZ ?? s.L * .32]]
        : [[-tx, tz], [tx, tz]];
      if (s.towers === 4) positions.push([-tx, -s.L * .44], [tx, -s.L * .44]);
      positions.forEach(([x, z]) => root.add(tower(s, u, x * u, z * u, th, tw, phase2, s.towerOpts || {})));
    }
    if (s.campanile) // Florence: free-standing marble campanile
      root.add(tower(s, u, s.campanile.x * u, s.campanile.z * u, s.campanile.h, s.campanile.w, phase2,
        { marble: true, stripes: true, pyramid: false, spire: false }));
    if (s.spiralCols) { // Karlskirche Trajan columns
      [-1, 1].forEach(sg => {
        const cx = sg * W * .42, cz = L * .42, ch = s.H * .62 * u;
        const col = new THREE.Group(); col.position.set(cx, 0, cz);
        col.add(box(W * .13, ch * .12, W * .13, trimM, 0, ch * .06, 0));
        col.add(cyl(W * .045, W * .055, ch * .76, mat(0xE8DCC2), 0, ch * .5, 0, 18));
        const pts = [];
        for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * Math.PI * 10;
          pts.push(new THREE.Vector3(Math.cos(a) * W * .052, ch * .14 + t * ch * .72, Math.sin(a) * W * .052)); }
        col.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, W * .012, 6), mat(0xB99B6E), 0, 0, 0));
        col.add(box(W * .12, ch * .05, W * .12, trimM, 0, ch * .9, 0));
        col.add(mesh(new THREE.SphereGeometry(W * .05, 12, 10), goldM, 0, ch * .99, 0));
        root.add(col); phase2.push(col);
      });
    }
    root.userData.phase2 = phase2;
    root.userData.u = u;
    return root;
  }
  return { build };
}
