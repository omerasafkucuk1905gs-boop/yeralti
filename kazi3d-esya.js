// =====================================================================================
// YERALTI 2 — 3B dünyada ENVANTER EŞYALARI, ARAÇLAR, GÖL ve YARATIKLAR
// - Her eşyanın gerçeğe benzeyen 3B modeli: elinde görünür, envanter kutularında resmi çizilir.
// - Eşyalar ait oldukları yerde kullanılır: yer üstü (uçan araba, F-16, bomba arabası, kızak, roket, yumurta, koyun kafesi),
//   gölde (olta, sörf, denizaltı), her yerde (ray, istasyon, robot, sandık, yatak, akvaryum, portal, drone...).
// - Yaratıklar: mağaralarda ve gece yüzeyde zombiler; kazma, balta, yay ve lazerle yenilir. Kamp ateşine yaklaşmazlar.
// Ana dosya: kazi3d.js (bu dosya onun kancalarına bağlanır).
// =====================================================================================
const K3X = { icons: new Map(), iconBusy: new Set(), handId: null, mobs: [], sheep: [], shots: [], mount: null, fish: null, spawnT: 3, atkCd: 0, robotN: 0, pets: [] };

// ---------- küçük yardımcılar ----------
function k3xM(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.65 }, o || {})); }
function k3xBox(w, h, d, m, x = 0, y = 0, z = 0) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; }
function k3xCyl(rt, rb, h, m, x = 0, y = 0, z = 0, seg = 14) { const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); c.position.set(x, y, z); return c; }
function k3xSph(r, m, x = 0, y = 0, z = 0) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); s.position.set(x, y, z); return s; }
function k3xBlockMat(key, fb) { const m = K3.mats && K3.mats[key]; if (!m) return k3xM(fb); const c = m.clone(); c.vertexColors = false; return c; } // dünyadaki bloğun dokusu (köşe gölgesi olmadan)
const K3X_TOOLS = new Set(['pick', 'axe', 'brush', 'rod', 'shield']); // sap ile tutulan aletler (kürek gibi sallanır)
const WOOD = () => k3xM('#8a5a2e', { roughness: 0.75 }), IRON = () => k3xM('#a9b2ba', { metalness: 0.85, roughness: 0.3 }), GLASS = (c, o) => k3xM(c, { transparent: true, opacity: o || 0.55, roughness: 0.05, metalness: 0.1 });

// ---------- gerçeğe benzeyen eşya modelleri ----------
function k3xModel(id) {
  const g = new THREE.Group();
  const add = (...m) => { for (const x of m) g.add(x); return g; };
  switch (id) {
    case 'pick': { // kazma: sap + iki yana uzanan sivri çelik baş
      let col = '#9aa3ab'; try { const p = curPick(); if (p && p.color) col = p.color; } catch (e) { /* varsayılan */ }
      const head = k3xM(col, { metalness: 0.8, roughness: 0.3 });
      add(k3xCyl(0.03, 0.035, 1.0, WOOD(), 0, 0.5, 0));
      for (const s of [-1, 1]) { const a = k3xBox(0.42, 0.07, 0.07, head, s * 0.2, 1.0, 0); a.rotation.z = s * -0.18; g.add(a); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 6), head); tip.rotation.z = s * -Math.PI / 2 - s * 0.18; tip.position.set(s * 0.45, 0.955, 0); g.add(tip); }
      add(k3xBox(0.1, 0.1, 0.09, head, 0, 1.0, 0)); return g;
    }
    case 'axe': { add(k3xCyl(0.03, 0.035, 0.95, WOOD(), 0, 0.47, 0)); const h = IRON(); const sh = new THREE.Shape(); sh.moveTo(0, -0.08); sh.lineTo(0.22, -0.16); sh.quadraticCurveTo(0.27, 0, 0.22, 0.16); sh.lineTo(0, 0.08); sh.closePath(); const b = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), h); b.position.set(0.02, 0.88, -0.02); g.add(b); return add(k3xBox(0.07, 0.12, 0.07, h, -0.03, 0.88, 0)); }
    case 'brush': { add(k3xCyl(0.025, 0.03, 0.5, WOOD(), 0, 0.25, 0)); add(k3xBox(0.16, 0.06, 0.06, k3xM('#6d4c41'), 0, 0.52, 0)); for (let i = 0; i < 7; i++) add(k3xBox(0.012, 0.1, 0.04, k3xM('#f5deb3'), -0.07 + i * 0.023, 0.6, 0)); return g; }
    case 'rod': { add(k3xCyl(0.012, 0.025, 1.6, k3xM('#5d4037'), 0, 0.8, 0)); add(k3xCyl(0.045, 0.045, 0.05, IRON(), 0.05, 0.25, 0)); add(k3xCyl(0.03, 0.03, 0.18, k3xM('#212121'), 0, 0.12, 0)); return g; }
    case 'shield': { const d = k3xCyl(0.34, 0.34, 0.05, k3xM('#8d6e63'), 0, 0.5, 0, 24); d.rotation.x = Math.PI / 2; g.add(d); const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 6, 24), IRON()); r.position.y = 0.5; g.add(r); return add(k3xSph(0.07, IRON(), 0, 0.5, 0.03)); }
    case 'ladder': { const w = WOOD(); add(k3xBox(0.05, 1, 0.05, w, -0.2, 0.5, 0), k3xBox(0.05, 1, 0.05, w, 0.2, 0.5, 0)); for (let k = 0; k < 4; k++) add(k3xBox(0.4, 0.04, 0.04, w, 0, 0.15 + k * 0.24, 0)); return g; }
    case 'potion': case 'bhPotion': { const liq = id === 'potion' ? '#e53935' : '#7e57c2'; add(k3xSph(0.18, GLASS('#e3f2fd', 0.35), 0, 0.2, 0), k3xSph(0.16, k3xM(liq, { emissive: liq, emissiveIntensity: 0.35 }), 0, 0.18, 0), k3xCyl(0.05, 0.06, 0.14, GLASS('#e3f2fd', 0.4), 0, 0.42, 0), k3xCyl(0.045, 0.04, 0.06, k3xM('#a1887f'), 0, 0.52, 0)); return g; }
    case 'food': { const b = k3xSph(0.2, k3xM('#c68b4e', { roughness: 0.9 }), 0, 0.12, 0); b.scale.set(1.5, 0.75, 0.9); g.add(b); for (let i = -1; i <= 1; i++) { const c = k3xBox(0.03, 0.02, 0.16, k3xM('#8d5a2b'), i * 0.1, 0.27, 0); c.rotation.y = 0.5; g.add(c); } return g; }
    case 'lighter': return add(k3xBox(0.16, 0.24, 0.07, k3xM('#d32f2f', { metalness: 0.3 }), 0, 0.12, 0), k3xBox(0.16, 0.06, 0.07, IRON(), 0, 0.27, 0), k3xCyl(0.02, 0.02, 0.06, k3xM('#ff9800', { emissive: '#ff6d00', emissiveIntensity: 1.5 }), 0.03, 0.33, 0));
    case 'lapis': case 'tpStone': { const c = id === 'lapis' ? '#2f5fd0' : '#18ffff'; return add(new THREE.Mesh(new THREE.OctahedronGeometry(0.22), k3xM(c, { metalness: 0.3, roughness: 0.15, emissive: c, emissiveIntensity: 0.35 })).translateY(0.25)); }
    case 'firework': { add(k3xCyl(0.07, 0.07, 0.35, k3xM('#e53935'), 0, 0.3, 0)); add(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 12), k3xM('#fdd835')).translateY(0.54)); add(k3xCyl(0.01, 0.01, 0.4, WOOD(), 0, -0.05, 0)); for (let i = 0; i < 3; i++) add(k3xBox(0.075, 0.01, 0.075, k3xM('#ffffff'), 0, 0.2 + i * 0.1, 0)); return g; }
    case 'chest': { const m = k3ChestModel(); m.scale.setScalar(0.5); return add(m); }
    case 'bed': return add(k3xBox(0.5, 0.12, 0.9, WOOD(), 0, 0.06, 0), k3xBox(0.48, 0.1, 0.8, k3xM('#c62828'), 0, 0.17, 0.05), k3xBox(0.4, 0.08, 0.18, k3xM('#fafafa'), 0, 0.2, -0.34));
    case 'tnt': return add(k3xBox(0.4, 0.4, 0.4, k3xBlockMat('tnt', '#c62828'), 0, 0.2, 0));
    case 'egg': { const e = k3xSph(0.2, k3xM('#f3e5ab', { roughness: 0.5 }), 0, 0.24, 0); e.scale.y = 1.3; g.add(e); for (let i = 0; i < 6; i++) add(k3xSph(0.035, k3xM('#8e24aa'), Math.cos(i) * 0.17, 0.18 + (i % 3) * 0.1, Math.sin(i) * 0.17)); return g; }
    case 'rocket': { add(k3xCyl(0.12, 0.12, 0.7, k3xM('#eceff1', { metalness: 0.4 }), 0, 0.45, 0)); add(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 16), k3xM('#e53935')).translateY(0.92)); for (let i = 0; i < 3; i++) { const f = k3xBox(0.02, 0.22, 0.14, k3xM('#e53935'), Math.cos(i * 2.1) * 0.12, 0.18, Math.sin(i * 2.1) * 0.12); f.rotation.y = -i * 2.1; g.add(f); } return add(k3xSph(0.05, GLASS('#4fc3f7', 0.8), 0, 0.6, 0.11)); }
    case 'oxygen': return add(k3xCyl(0.1, 0.1, 0.5, k3xM('#1e88e5', { metalness: 0.5 }), 0, 0.25, 0), k3xSph(0.1, k3xM('#1e88e5', { metalness: 0.5 }), 0, 0.5, 0), k3xCyl(0.03, 0.03, 0.1, IRON(), 0, 0.62, 0));
    case 'seed': { const s = k3xSph(0.18, k3xM('#a1887f', { roughness: 1 }), 0, 0.17, 0); s.scale.y = 1.1; g.add(s); for (let i = 0; i < 5; i++) add(k3xSph(0.03, k3xM('#8bc34a'), (i - 2) * 0.04, 0.36, 0)); return add(k3xCyl(0.07, 0.1, 0.06, k3xM('#6d4c41'), 0, 0.32, 0)); }
    case 'sub': { const b = k3xSph(0.2, k3xM('#fdd835', { metalness: 0.3 }), 0, 0.2, 0); b.scale.set(2, 0.9, 0.9); g.add(b); add(k3xBox(0.14, 0.14, 0.1, k3xM('#fbc02d'), 0.05, 0.38, 0)); for (const x of [-0.2, 0, 0.2]) add(k3xSph(0.045, GLASS('#4fc3f7', 0.9), x, 0.22, 0.17)); return g; }
    case 'sled': { const w = WOOD(); add(k3xBox(0.35, 0.04, 0.8, w, 0, 0.12, 0)); for (const s of [-0.15, 0.15]) { add(k3xBox(0.03, 0.1, 0.8, IRON(), s, 0.05, 0)); add(k3xBox(0.03, 0.12, 0.03, IRON(), s, 0.1, -0.42)); } return g; }
    case 'surf': { const b = k3xSph(0.3, k3xM('#29b6f6', { roughness: 0.3 }), 0, 0.03, 0); b.scale.set(0.6, 0.08, 2.2); g.add(b); const st = k3xSph(0.3, k3xM('#ffffff'), 0, 0.045, 0); st.scale.set(0.1, 0.08, 2.1); return add(st); }
    case 'campfire': { const l = k3xM('#5d4037'); for (let k = 0; k < 3; k++) { const c = k3xCyl(0.05, 0.05, 0.5, l, 0, 0.06, 0); c.rotation.z = Math.PI / 2; c.rotation.y = k * Math.PI / 3; g.add(c); } return add(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 8), k3xM('#ff9100', { emissive: '#ff6d00', emissiveIntensity: 1.8 })).translateY(0.28)); }
    case 'tent': { const sh = new THREE.Shape(); sh.moveTo(-0.35, 0); sh.lineTo(0.35, 0); sh.lineTo(0, 0.55); sh.closePath(); const t = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: false }), k3xM('#43a047', { side: THREE.DoubleSide })); t.position.z = -0.35; return add(t); }
    case 'spyglass': { const b = k3xM('#c9a227', { metalness: 0.9, roughness: 0.25 }); for (let i = 0; i < 3; i++) { const c = k3xCyl(0.06 - i * 0.012, 0.06 - i * 0.012, 0.25, b, 0, 0, 0.2 - i * 0.22); c.rotation.x = Math.PI / 2; g.add(c); } g.position.y = 0.1; return g; }
    case 'bow': { const a = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.025, 6, 20, Math.PI), WOOD()); a.rotation.z = -Math.PI / 2; a.position.y = 0.5; g.add(a); return add(k3xBox(0.008, 0.9, 0.008, k3xM('#eeeeee'), 0, 0.5, 0)); }
    case 'blaster': return add(k3xBox(0.12, 0.12, 0.42, k3xM('#eceff1', { metalness: 0.5 }), 0, 0.2, 0), k3xBox(0.08, 0.16, 0.08, k3xM('#455a64'), 0, 0.08, 0.1), k3xCyl(0.035, 0.035, 0.12, k3xM('#00e5ff', { emissive: '#00e5ff', emissiveIntensity: 1.5 }), 0, 0.2, -0.25).rotateX(Math.PI / 2));
    case 'rail': { add(k3xBox(0.05, 0.05, 1, IRON(), -0.2, 0.06, 0), k3xBox(0.05, 0.05, 1, IRON(), 0.2, 0.06, 0)); for (let k = 0; k < 4; k++) add(k3xBox(0.55, 0.04, 0.1, WOOD(), 0, 0.02, -0.375 + k * 0.25)); return g; }
    case 'station': return add(k3xBox(0.8, 0.12, 0.5, k3xM('#90a4ae'), 0, 0.06, 0), k3xCyl(0.03, 0.03, 0.9, IRON(), -0.3, 0.55, 0), k3xBox(0.45, 0.25, 0.04, k3xM('#ffb300', { emissive: '#ff8f00', emissiveIntensity: 0.4 }), -0.05, 0.95, 0));
    case 'robot': return add(k3xBox(0.4, 0.4, 0.3, k3xM('#ff7043', { metalness: 0.4 }), 0, 0.45, 0), k3xBox(0.28, 0.22, 0.24, k3xM('#90a4ae', { metalness: 0.5 }), 0, 0.78, 0), k3xSph(0.04, k3xM('#00e5ff', { emissive: '#00e5ff', emissiveIntensity: 2 }), -0.07, 0.8, 0.12), k3xSph(0.04, k3xM('#00e5ff', { emissive: '#00e5ff', emissiveIntensity: 2 }), 0.07, 0.8, 0.12), k3xBox(0.1, 0.25, 0.1, IRON(), -0.14, 0.12, 0), k3xBox(0.1, 0.25, 0.1, IRON(), 0.14, 0.12, 0), k3xBox(0.08, 0.3, 0.08, IRON(), -0.26, 0.45, 0), k3xBox(0.08, 0.3, 0.08, IRON(), 0.26, 0.45, 0));
    case 'cage': { const m = IRON(); add(k3xBox(0.5, 0.04, 0.5, m, 0, 0.02, 0), k3xBox(0.5, 0.04, 0.5, m, 0, 0.5, 0)); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) add(k3xBox(0.02, 0.48, 0.02, m, -0.24 + i * 0.16, 0.26, j ? 0.24 : -0.24)); return g; }
    case 'aquarium': { add(k3xBox(0.6, 0.4, 0.35, GLASS('#b3e5fc', 0.35), 0, 0.22, 0), k3xBox(0.56, 0.28, 0.31, GLASS('#29b6f6', 0.5), 0, 0.17, 0), k3xBox(0.62, 0.04, 0.37, k3xM('#37474f'), 0, 0.02, 0)); const f = k3xSph(0.05, k3xM('#ff9800'), 0.05, 0.2, 0); f.scale.x = 1.8; return add(f); }
    case 'flyCar': case 'bombCar': { const body = k3xM(id === 'flyCar' ? '#00bcd4' : '#6d4c41', { metalness: 0.5, roughness: 0.3 }); add(k3xBox(0.8, 0.22, 0.42, body, 0, 0.2, 0), k3xBox(0.4, 0.18, 0.38, GLASS('#263238', 0.85), -0.05, 0.38, 0)); for (const x of [-0.27, 0.27]) for (const z of [-0.22, 0.22]) add(k3xCyl(0.09, 0.09, 0.06, k3xM('#212121'), x, 0.09, z).rotateX(Math.PI / 2)); if (id === 'flyCar') for (const z of [-0.32, 0.32]) add(k3xBox(0.3, 0.03, 0.2, body, 0, 0.25, z)); else add(k3xCyl(0.05, 0.06, 0.4, IRON(), 0.15, 0.45, 0).rotateZ(-0.9)); return g; }
    case 'f16': { const b = k3xM('#90a4ae', { metalness: 0.6, roughness: 0.3 }); add(k3xCyl(0.08, 0.1, 1.1, b, 0, 0.2, 0).rotateZ(Math.PI / 2)); add(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.25, 12), b).rotateZ(-Math.PI / 2).translateY(0.67).translateX(-0.2)); const w = new THREE.Shape(); w.moveTo(0.2, 0); w.lineTo(-0.25, 0.55); w.lineTo(-0.35, 0.55); w.lineTo(-0.2, 0); w.lineTo(-0.35, -0.55); w.lineTo(-0.25, -0.55); w.closePath(); const wm = new THREE.Mesh(new THREE.ExtrudeGeometry(w, { depth: 0.02, bevelEnabled: false }), b); wm.rotation.x = -Math.PI / 2; wm.position.y = 0.2; g.add(wm); return add(k3xSph(0.07, GLASS('#ffb300', 0.8), 0.25, 0.28, 0)); }
    case 'dimCompass': case 'timeMachine': { const gold = k3xM('#d4af37', { metalness: 0.9, roughness: 0.25 }); add(k3xCyl(0.22, 0.22, 0.06, gold, 0, 0.2, 0, 24).rotateX(Math.PI / 2)); add(k3xCyl(0.19, 0.19, 0.065, k3xM(id === 'dimCompass' ? '#1a237e' : '#fffde7'), 0, 0.2, 0.002, 24).rotateX(Math.PI / 2)); add(k3xBox(0.02, 0.28, 0.02, k3xM(id === 'dimCompass' ? '#ff1744' : '#212121'), 0, 0.2, 0.04)); return add(k3xCyl(0.03, 0.03, 0.06, gold, 0, 0.44, 0)); }
    case 'weatherMachine': return add(k3xBox(0.4, 0.3, 0.25, k3xM('#607d8b', { metalness: 0.5 }), 0, 0.15, 0), k3xSph(0.12, k3xM('#ffffff'), -0.06, 0.42, 0), k3xSph(0.1, k3xM('#ffffff'), 0.08, 0.4, 0), k3xBox(0.06, 0.06, 0.02, k3xM('#ffd600', { emissive: '#ffd600', emissiveIntensity: 1 }), 0.1, 0.15, 0.13));
    case 'drone': { const m = k3xM('#37474f', { metalness: 0.5 }); add(k3xBox(0.24, 0.07, 0.24, m, 0, 0.2, 0)); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { add(k3xBox(0.2, 0.02, 0.03, m, x * 0.15, 0.2, z * 0.15).rotateY(x * z * Math.PI / 4)); add(k3xCyl(0.1, 0.1, 0.01, k3xM('#90a4ae', { transparent: true, opacity: 0.6 }), x * 0.22, 0.24, z * 0.22)); } return g; }
    case 'robotArm': { const m = k3xM('#78909c', { metalness: 0.6 }); add(k3xBox(0.1, 0.45, 0.1, m, 0, 0.22, 0), k3xSph(0.07, k3xM('#ffb300'), 0, 0.47, 0)); const a = k3xBox(0.08, 0.35, 0.08, m, 0.12, 0.6, 0); a.rotation.z = -0.8; g.add(a); return add(k3xBox(0.05, 0.12, 0.12, k3xM('#ff7043'), 0.27, 0.72, 0)); }
    case 'obsidian': case 'endBlack': case 'sandstone': case 'knightWood': case 'ironBlock': {
      const key = { obsidian: 'obsidyen', endBlack: 'endkara', sandstone: 'kumtasi', knightWood: 'sovalye', ironBlock: 'demirblok' }[id];
      return add(k3xBox(0.45, 0.45, 0.45, k3xBlockMat(key, '#555'), 0, 0.23, 0));
    }
    default: return null;
  }
}
function k3xFit(g, size) { // modeli verilen boyuta sığdır, ortala
  const b = new THREE.Box3().setFromObject(g), s = new THREE.Vector3(), c = new THREE.Vector3(); b.getSize(s); b.getCenter(c);
  const k = size / Math.max(s.x, s.y, s.z, 0.001), w = new THREE.Group(); g.position.sub(c); w.add(g); w.scale.setScalar(k); return w;
}

// ---------- envanter kutularında gerçekçi resimler (3B modelden çekilir) ----------
function k3xIconCanvas(id) {
  if (K3X.icons.has(id)) return K3X.icons.get(id);
  if (!K3.ok || !K3.R || K3X.iconBusy.size > 1 || K3X.iconBusy.has(id)) return null;
  K3X.iconBusy.add(id);
  try {
    const m = k3xModel(id); if (!m) { K3X.icons.set(id, null); return null; }
    const S = 96, R = K3.R, rt = new THREE.WebGLRenderTarget(S, S); rt.texture.encoding = THREE.sRGBEncoding;
    const sc = K3X.iconScene || (K3X.iconScene = (() => { const s = new THREE.Scene(); s.add(new THREE.HemisphereLight('#ffffff', '#77706a', 1.5)); const d = new THREE.DirectionalLight('#fff4e0', 1.4); d.position.set(2, 3, 2); s.add(d); return s; })());
    const cam = K3X.iconCam || (K3X.iconCam = (() => { const c = new THREE.PerspectiveCamera(32, 1, 0.1, 20); c.position.set(1.7, 1.25, 2.4); c.lookAt(0, 0, 0); return c; })());
    const obj = k3xFit(m, 1.85); obj.rotation.y = -0.6; sc.add(obj);
    const oldC = R.getClearColor(new THREE.Color()), oldA = R.getClearAlpha(), oldBg = sc.background;
    R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); R.render(sc, cam);
    const px = new Uint8Array(S * S * 4); R.readRenderTargetPixels(rt, 0, 0, S, S, px);
    R.setRenderTarget(null); R.setClearColor(oldC, oldA); sc.remove(obj); rt.dispose(); void oldBg;
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), id2 = g.createImageData(S, S);
    for (let y = 0; y < S; y++) id2.data.set(px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); // ters çevir
    g.putImageData(id2, 0, 0); K3X.icons.set(id, cv); return cv;
  } catch (e) { console.warn('simge çizilemedi', id, e); K3X.icons.set(id, null); return null; } finally { K3X.iconBusy.delete(id); }
}
if (typeof hotbarIcon === 'function') {
  const k3xOldIcon = hotbarIcon;
  hotbarIcon = function (id, x, y) { // envanter kutusu: 3B dünya açıldıysa gerçekçi resim, yoksa eski çizim
    if (id !== 'none' && typeof K3 !== 'undefined' && K3.ok) { const im = k3xIconCanvas(id); if (im) { ctx.drawImage(im, x - 20, y - 20, 40, 40); return; } }
    return k3xOldIcon(id, x, y);
  };
}

// ---------- elindeki eşya ----------
K3H.render.push(G => {
  const id = K3X.mount ? '__mount_' + K3X.mount.type : (HOTBAR[hotbarSel] ? HOTBAR[hotbarSel].id : 'pick');
  if (id !== K3X.handId) {
    K3X.handId = id;
    if (K3X.hand) { G.hand.remove(K3X.hand); K3X.hand = null; }
    if (K3X.mount) K3X.hand = k3xMountView(K3X.mount.type);
    else { const m = k3xModel(id); if (m) { K3X.hand = K3X_TOOLS.has(id) ? m : k3xFit(m, 0.22); if (K3X_TOOLS.has(id)) m.scale.setScalar(0.85); K3X.hand.userData.tool = K3X_TOOLS.has(id); } }
    if (K3X.hand) G.hand.add(K3X.hand);
  }
  G.shovel.visible = false; // kürek yerine elinde seçili eşyanın kendisi var
  if (K3X.hand && !K3X.mount) {
    if (K3X.hand.userData.tool) { K3X.hand.position.copy(G.shovel.position); K3X.hand.rotation.copy(G.shovel.rotation); }
    else { const P = K3.P, sw = Math.sin(P.swing) * 0.5, hb = game.k3opt && game.k3opt.bob === false ? 0 : P.bob; K3X.hand.position.set(0.36 + Math.cos(hb) * 0.01, -0.3 + Math.abs(Math.sin(hb)) * 0.015 + sw * 0.05, -0.68); K3X.hand.rotation.set(0.25 + sw * 0.4, -0.5, 0); }
  }
  // drone kamerası
  if (K3X.mount && K3X.mount.type === 'drone') { const D = K3X.mount; G.cam.position.set(D.x, D.y, D.z); }
  // su altında mavi sis
  const eye = G.cam.position, inW = k3Get(Math.floor(eye.x), Math.floor(eye.y), Math.floor(eye.z)) === B_SU;
  if (inW) { G.scene.background.set('#0d3b5c'); G.scene.fog.color.set('#0d3b5c'); G.scene.fog.near = 0.5; G.scene.fog.far = K3X.mount && K3X.mount.type === 'sub' ? 22 : 9; }
});
function k3xMountView(type) { // araçtayken önünde görünen kısım (kaput, gidon...)
  const g = new THREE.Group();
  if (type === 'flyCar' || type === 'bombCar') {
    const body = k3xM(type === 'flyCar' ? '#00bcd4' : '#6d4c41', { metalness: 0.5, roughness: 0.3 });
    g.add(k3xBox(2.2, 0.25, 1.4, body, 0, -0.75, -1.1)); g.add(k3xBox(2.2, 0.4, 0.3, k3xM('#263238'), 0, -0.6, -0.45));
    const wh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 20), k3xM('#212121')); wh.position.set(-0.35, -0.42, -0.5); wh.rotation.x = -0.5; g.add(wh);
    if (type === 'bombCar') g.add(k3xCyl(0.08, 0.1, 0.9, IRON(), 0.5, -0.3, -1.2).rotateX(-1.1));
  } else if (type === 'f16') {
    g.add(k3xBox(2.4, 0.3, 0.5, k3xM('#546e7a', { metalness: 0.6 }), 0, -0.65, -0.55)); for (const x of [-0.7, 0.7]) g.add(k3xBox(0.06, 1.2, 0.06, k3xM('#37474f'), x, 0, -0.75).rotateZ(x > 0 ? 0.35 : -0.35));
    g.add(k3xBox(0.35, 0.2, 0.02, k3xM('#00e676', { emissive: '#00e676', emissiveIntensity: 0.6, transparent: true, opacity: 0.35 }), 0, -0.25, -0.7));
  } else if (type === 'sled') { g.add(k3xBox(0.9, 0.08, 1.2, WOOD(), 0, -1.1, -0.9)); for (const x of [-0.4, 0.4]) g.add(k3xBox(0.05, 0.12, 1.4, IRON(), x, -1.2, -0.9)); }
  else if (type === 'surf') { const b = k3xSph(0.5, k3xM('#29b6f6', { roughness: 0.3 }), 0, -1.3, -0.7); b.scale.set(0.9, 0.08, 2.4); g.add(b); }
  else if (type === 'cart') { const m = k3xM('#5d4037'); g.add(k3xBox(1.3, 0.5, 0.08, m, 0, -0.7, -0.75), k3xBox(0.08, 0.5, 1, m, -0.65, -0.7, -0.3), k3xBox(0.08, 0.5, 1, m, 0.65, -0.7, -0.3)); }
  else if (type === 'robot') { const m = k3xM('#ff7043', { metalness: 0.4 }); g.add(k3xBox(0.25, 0.25, 0.9, m, -0.6, -0.55, -0.6), k3xBox(0.25, 0.25, 0.9, m, 0.6, -0.55, -0.6), k3xBox(0.35, 0.18, 0.18, IRON(), -0.6, -0.5, -1.1), k3xBox(0.35, 0.18, 0.18, IRON(), 0.6, -0.5, -1.1)); }
  return g;
}

// ---------- araçlar ----------
const K3X_SURFACE = () => K3_TOP - K3.P.y <= 1.2;
function k3xMount(type, extra) {
  K3X.mount = Object.assign({ type, vx: 0, vz: 0, t: 0 }, extra || {}); K3X.handId = null;
  const msg = { flyCar: '🚗 Uçan arabaya bindin! WASD sür, Boşluk yüksel, Shift alçal. E: in.', f16: '✈ F-16\'ya bindin! Fareyle yönlendir, W hızlan, sol tık: füze (TNT harcar). E: in.', bombCar: '💣 Bomba atış arabasına bindin! WASD sür, sol tık: baktığın yere bomba. E: in.', sled: '🛷 Kızakla kayıyorsun! W ile hızlan. E: in.', surf: '🏄 Sörf tahtasındasın! WASD ile suyun üstünde kay. E: in.', sub: '🚤 Denizaltıdasın! Baktığın yöne W ile yüz, Boşluk yukarı, Shift aşağı. E: çık.', cart: '🛒 Vagona bindin! Ray bitene kadar gider. E: in.', robot: '🤖 Madenci robota bindin! Sol tık 3x3 kazar (kızıltaş harcar). E: in.', drone: '🛸 Drone havada! WASD uçur, Boşluk yüksel, Shift alçal. E: geri dön.' }[type];
  if (msg) showMsg(msg); beep(500, 0.15, 'triangle', 0.05, 300);
}
function k3xDismount() {
  const M = K3X.mount; if (!M) return;
  if (M.type === 'robot') k3AddObj({ k: 'robot', x: Math.floor(K3.P.x), y: Math.floor(K3.P.y + 0.1), z: Math.floor(K3.P.z) }); // robot olduğu yerde kalır
  if (M.type === 'drone') showMsg('Drone geri döndü.');
  else showMsg('İndin.');
  K3X.mount = null; K3X.handId = null; K3.P.vy = 0;
}
function k3xTryMove(nx, ny, nz) { const P = K3.P; if (!k3Collide(nx, ny, nz)) { P.x = nx; P.y = ny; P.z = nz; return true; } return false; }
function k3xMountMove(dt, k, fw, st, run) {
  const M = K3X.mount; if (!M) return false;
  const P = K3.P, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), up = k.has('Space') || K3.jumpTap, dn = k.has('ShiftLeft') || k.has('ShiftRight');
  const fx = -sy, fz = -cy, rx = cy, rz = -sy; M.t += dt;
  const stepXZ = (sp, keepY) => { const dx = (fx * fw + rx * st) * sp * dt, dz = (fz * fw + rz * st) * sp * dt; if (!k3xTryMove(P.x + dx, P.y, P.z) && keepY) k3xTryMove(P.x + dx, P.y + 1.02, P.z); if (!k3xTryMove(P.x, P.y, P.z + dz) && keepY) k3xTryMove(P.x, P.y + 1.02, P.z + dz); };
  const gravity = () => { P.vy -= 24 * dt; const ny = P.y + P.vy * dt; if (!k3xTryMove(P.x, ny, P.z)) { if (P.vy < 0) { P.y = Math.floor(ny) + 1 <= P.y + 0.6 && !k3Collide(P.x, Math.floor(ny) + 1, P.z) ? Math.floor(ny) + 1 : P.y; P.ground = true; } P.vy = 0; } else P.ground = false; };
  if (M.type === 'flyCar') { stepXZ(11, false); const vy = up ? 5 : dn ? -5 : 0; if (vy) k3xTryMove(P.x, P.y + vy * dt, P.z); P.vy = 0; }
  else if (M.type === 'drone') {
    M.bat -= dt; const sp = 8;
    const nx = M.x + (fx * fw + rx * st) * sp * dt, nz = M.z + (fz * fw + rz * st) * sp * dt, ny = M.y + (up ? 4 : dn ? -4 : 0) * dt;
    const free = (x, y, z) => !k3Solid(Math.floor(x), Math.floor(y), Math.floor(z));
    if (free(nx, M.y, M.z)) M.x = nx; if (free(M.x, M.y, nz)) M.z = nz; if (free(M.x, ny, M.z) && ny < K3_TOP + 40) M.y = ny;
    if (M.bat <= 0) { showMsg('Drone\'un şarjı bitti, geri döndü.'); k3xDismount(); }
  } else if (M.type === 'f16') {
    const sp = (k.has('KeyW') ? 30 : k.has('KeyS') ? 10 : 20), dx = -sy * Math.cos(P.pitch), dy = Math.sin(P.pitch), dz = -cy * Math.cos(P.pitch);
    if (!k3xTryMove(P.x + dx * sp * dt, Math.min(K3_TOP + 60, P.y + dy * sp * dt), P.z + dz * sp * dt)) { k3xTryMove(P.x, P.y + 3 * dt, P.z); if (M.t > 0.5 && message.t <= 0) showMsg('Dikkat, yere çok yakınsın! Yukarı bak.'); }
    P.vy = 0;
  } else if (M.type === 'bombCar') { stepXZ(run ? 12 : 8, true); gravity(); }
  else if (M.type === 'sled') {
    if (!isWinter()) { showMsg('Kar eridi, kızaktan indin.'); k3xDismount(); return true; }
    const acc = k.has('KeyW') ? 7 : 0; M.vx += fx * acc * dt; M.vz += fz * acc * dt; const fr = Math.pow(0.55, dt); M.vx *= fr; M.vz *= fr;
    const v = Math.hypot(M.vx, M.vz); if (v > 11) { M.vx *= 11 / v; M.vz *= 11 / v; }
    if (!k3xTryMove(P.x + M.vx * dt, P.y, P.z)) M.vx = 0; if (!k3xTryMove(P.x, P.y, P.z + M.vz * dt)) M.vz = 0; gravity();
  } else if (M.type === 'surf') {
    const wy = K3_TOP - 1; stepXZ(9, false); P.y = wy; P.vy = 0;
    if (k3Get(Math.floor(P.x), wy - 1, Math.floor(P.z)) !== B_SU) { showMsg('Kıyıya çıktın, sörf tahtasından indin.'); k3xDismount(); P.y = K3_TOP; }
  } else if (M.type === 'sub') {
    const sp = 5.5, dx = -sy * Math.cos(P.pitch) * fw, dy = Math.sin(P.pitch) * fw + (up ? 1 : dn ? -1 : 0), dz = -cy * Math.cos(P.pitch) * fw;
    k3xTryMove(P.x + (dx + rx * st) * sp * dt, P.y, P.z + (dz + rz * st) * sp * dt); const ny = Math.min(K3_TOP - 1.4, P.y + dy * sp * dt); k3xTryMove(P.x, ny, P.z); P.vy = 0;
    if (!k3InWater(0.8) && !k3InWater(0.1)) { showMsg('Denizaltıdan çıktın.'); k3xDismount(); }
  } else if (M.type === 'cart') {
    const nx = P.x + M.dx * 9 * dt, nz = P.z + M.dz * 9 * dt, cx = Math.floor(nx), cz = Math.floor(nz), cy0 = Math.floor(P.y + 0.1);
    const rail = (y) => (game.k3.objs || []).find(o => o.k === 'rail' && o.x === cx && o.z === cz && o.y === y);
    const r = rail(cy0) || rail(cy0 + 1) || rail(cy0 - 1);
    if (r && !k3Collide(nx, r.y, nz)) { P.x = nx; P.z = nz; P.y = r.y; } else { showMsg('Ray bitti, vagondan indin.'); k3xDismount(); }
    P.vy = 0;
  } else if (M.type === 'robot') { stepXZ(3, true); gravity(); }
  else return false;
  P.bob += 0; return true;
}

// ---------- göl: olta ----------
function k3xWaterAhead(max = 12) { // baktığın yöndeki ilk su
  const P = K3.P, ox = P.x, oy = P.y + K3_EYE, oz = P.z, dx = -Math.sin(P.yaw) * Math.cos(P.pitch), dy = Math.sin(P.pitch), dz = -Math.cos(P.yaw) * Math.cos(P.pitch);
  for (let t = 0.5; t < max; t += 0.2) { const x = Math.floor(ox + dx * t), y = Math.floor(oy + dy * t), z = Math.floor(oz + dz * t), b = k3Get(x, y, z); if (b === B_SU) return { x: ox + dx * t, y: y + 0.95, z: oz + dz * t }; if (b !== B_HAVA) return null; }
  return null;
}
function k3xCatch() { // eski oyundaki olta sonuçlarının aynısı
  const roll = Math.random();
  if (roll < 0.12) { const p = Math.floor(Math.random() * 3); if (p === 0) { gainMap(1); showMsg('Oltaya HAZİNE HARİTASI takıldı!'); } else if (p === 1) { const m = 150 + Math.floor(Math.random() * 250); earn(m); showMsg(`Oltaya altın kese takıldı: +${m} TL!`); } else { game.inv.diamond += 3; showMsg('Oltaya 3 Elmas takıldı!'); } happySound(); }
  else { const n = Math.random() < 0.2 ? 2 : 1; game.inv.fish += n; game.stats.fish = (game.stats.fish || 0) + n; showMsg(`${n} balık tuttun!`); K3.float.push({ text: `+${n} Balık`, t: 1.6, col: '#4fc3f7' }); beep(900, 0.12, 'triangle', 0.05, 300); }
}

// ---------- yaratıklar (zombi) ve koyunlar ----------
function k3xZombieModel() {
  const g = new THREE.Group(), skin = k3xM('#7cb342'), shirt = k3xM('#1e88e5'), pants = k3xM('#3949ab');
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-0.11, 0.8, 0); legR.position.set(0.11, 0.8, 0);
  legL.add(k3xBox(0.2, 0.8, 0.22, pants, 0, -0.4, 0)); legR.add(k3xBox(0.2, 0.8, 0.22, pants, 0, -0.4, 0)); g.add(legL, legR);
  g.add(k3xBox(0.46, 0.62, 0.26, shirt, 0, 1.11, 0));
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.32, 1.36, 0); a.add(k3xBox(0.17, 0.6, 0.18, skin, 0, -0.27, 0)); a.rotation.x = -1.35; g.add(a); }
  g.add(k3xBox(0.38, 0.38, 0.38, skin, 0, 1.62, 0));
  for (const s of [-1, 1]) g.add(k3xBox(0.08, 0.05, 0.02, k3xM('#1b1b1b'), s * 0.09, 1.66, -0.195));
  g.add(k3xBox(0.16, 0.04, 0.02, k3xM('#33691e'), 0, 1.54, -0.195));
  g.userData = { legL, legR, mats: [skin, shirt, pants] };
  return g;
}
function k3xSheepModel() {
  const g = new THREE.Group(), wool = k3xM('#f5f5f5', { roughness: 1, flatShading: true }), dark = k3xM('#3e2723');
  const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), wool); b.scale.set(1, 0.8, 1.35); b.position.y = 0.7; g.add(b);
  g.add(k3xBox(0.24, 0.24, 0.3, dark, 0, 0.82, -0.6)); for (const [x, z] of [[-0.18, -0.3], [0.18, -0.3], [-0.18, 0.3], [0.18, 0.3]]) g.add(k3xBox(0.1, 0.42, 0.1, dark, x, 0.21, z));
  return g;
}
function k3xNearFire(x, y, z, r) { return (game.k3.objs || []).some(o => o.k === 'fire' && Math.hypot(o.x + 0.5 - x, o.z + 0.5 - z) < r && Math.abs(o.y - y) < 3); }
function k3xSpawnSpot(minR, maxR, yLo, yHi) {
  const P = K3.P;
  for (let i = 0; i < 25; i++) {
    const a = Math.random() * Math.PI * 2, d = minR + Math.random() * (maxR - minR), x = Math.floor(P.x + Math.cos(a) * d), z = Math.floor(P.z + Math.sin(a) * d);
    if (x < 2 || z < 2 || x > K3_SX - 3 || z > K3_SZ - 3) continue;
    for (let y = Math.floor(yHi); y >= yLo; y--) if (k3Get(x, y, z) === B_HAVA && k3Get(x, y + 1, z) === B_HAVA && k3Solid(x, y - 1, z)) { if (!k3xNearFire(x, y, z, 6)) return { x: x + 0.5, y, z: z + 0.5 }; break; }
  }
  return null;
}
function k3xMobsTick(dt) {
  const P = K3.P, depth = K3_TOP - P.y; let nf = 0; try { nf = nightFactor(); } catch (e) { /* gündüz */ }
  const under = depth > 6, night = nf > 0.5 && depth < 3, max = under ? 4 : night ? 3 : 0;
  K3X.spawnT -= dt;
  if (K3X.spawnT <= 0) { K3X.spawnT = 3 + Math.random() * 3; if (K3X.mobs.length < max) { const s = k3xSpawnSpot(10, 22, P.y - 6, P.y + 4); if (s) { const m = k3xZombieModel(); K3.scene.add(m); K3X.mobs.push({ x: s.x, y: s.y, z: s.z, vy: 0, hp: 30, m, atk: 0, hit: 0, ground: false, surf: !under }); } } }
  for (const z of K3X.mobs) {
    const dx = P.x - z.x, dz = P.z - z.z, d = Math.hypot(dx, dz);
    let mx = 0, mz = 0;
    if (k3xNearFire(z.x, z.y, z.z, 5)) { mx = -dx / (d || 1); mz = -dz / (d || 1); } // ateşten kaçar
    else if (d > 1.1 && d < 24) { mx = dx / d; mz = dz / d; }
    const sp = 1.7 * dt, nx = z.x + mx * sp, nz = z.z + mz * sp, col = (x, y, zz) => { for (let yy = Math.floor(y); yy <= Math.floor(y + 1.7); yy++) if (k3Solid(Math.floor(x), yy, Math.floor(zz))) return true; return false; };
    if (!col(nx, z.y, z.z)) z.x = nx; else if (z.ground && !col(nx, z.y + 1.02, z.z)) { z.x = nx; z.y += 1.02; }
    if (!col(z.x, z.y, nz)) z.z = nz; else if (z.ground && !col(z.x, z.y + 1.02, nz)) { z.z = nz; z.y += 1.02; }
    z.vy -= 24 * dt; const ny = z.y + z.vy * dt; if (!col(z.x, ny, z.z)) { z.y = ny; z.ground = false; } else { if (z.vy < 0) { z.y = Math.max(z.y, Math.floor(ny) + 1 <= z.y + 0.6 ? Math.floor(ny) + 1 : z.y); z.ground = true; } z.vy = 0; }
    z.atk -= dt; z.hit -= dt;
    if (d < 1.3 && Math.abs(P.y - z.y) < 1.6 && z.atk <= 0 && !K3X.mount) {
      z.atk = 1.1; const shield = HOTBAR[hotbarSel] && HOTBAR[hotbarSel].id === 'shield' && game.shield;
      game.hp = Math.max(0, game.hp - (shield ? 3 : 7)); K3.hurt = 0.5; beep(160, 0.1, 'sawtooth', 0.05, -80);
    }
    z.m.position.set(z.x, z.y, z.z); z.m.rotation.y = Math.atan2(-dx, -dz) + Math.PI; const sw = Math.sin(performance.now() / 160 + z.x) * 0.6 * (mx || mz ? 1 : 0);
    z.m.userData.legL.rotation.x = sw; z.m.userData.legR.rotation.x = -sw;
    for (const mt of z.m.userData.mats) { mt.emissive.set(z.hit > 0 ? '#ff1744' : '#000000'); mt.emissiveIntensity = z.hit > 0 ? 0.8 : 0; }
  }
  // gündüz yüzeydeki zombiler yok olur, çok uzaktakiler silinir
  K3X.mobs = K3X.mobs.filter(z => { const gone = z.hp <= 0 || Math.hypot(P.x - z.x, P.z - z.z) > 40 || z.y < 0 || (z.surf && nf < 0.2 && K3_TOP - z.y < 3); if (gone) K3.scene.remove(z.m); return !gone; });
  // koyunlar: gündüz yüzeyde otlar
  if (K3X.sheep.length < 4 && K3_TOP - P.y < 30) { const s = { x: 10 + Math.random() * (K3_SX - 20), z: 10 + Math.random() * (K3_SZ - 20), y: K3_TOP, a: Math.random() * 6, t: 0 }; if (k3Get(Math.floor(s.x), K3_TOP - 1, Math.floor(s.z)) === B_CIMEN && k3Get(Math.floor(s.x), K3_TOP, Math.floor(s.z)) === B_HAVA) { s.m = k3xSheepModel(); K3.scene.add(s.m); K3X.sheep.push(s); } }
  for (const s of K3X.sheep) { s.t -= dt; if (s.t <= 0) { s.t = 2 + Math.random() * 4; s.a += (Math.random() - 0.5) * 2; s.walk = Math.random() < 0.6; } if (s.walk) { const nx = s.x + Math.sin(s.a) * 0.8 * dt, nz = s.z + Math.cos(s.a) * 0.8 * dt, b = k3Get(Math.floor(nx), K3_TOP - 1, Math.floor(nz)); if (b === B_CIMEN && k3Get(Math.floor(nx), K3_TOP, Math.floor(nz)) === B_HAVA && !k3Edge(Math.floor(nx), Math.floor(nz))) { s.x = nx; s.z = nz; } else s.a += Math.PI; } s.m.position.set(s.x, K3_TOP, s.z); s.m.rotation.y = s.a + Math.PI; }
}
function k3xKill(z) {
  z.hp = 0; try { gainXp(10); } catch (e) { /* XP yok */ }
  K3.float.push({ text: '+10 XP · zombi yenildi', t: 1.6, col: '#aed581' }); beep(220, 0.2, 'square', 0.05, -120);
  for (let i = 0; i < 20; i++) K3.parts.push({ x: z.x, y: z.y + 1, z: z.z, vx: (Math.random() - 0.5) * 4, vy: Math.random() * 4, vz: (Math.random() - 0.5) * 4, t: 0.8, col: '#7cb342' });
}
function k3xMobOnRay(ray, max) { // baktığın yöndeki zombi
  let best = null; const [ox, oy, oz] = ray.o, [dx, dy, dz] = ray.dir, wall = ray.miss ? Infinity : ray.t + 0.3;
  for (const z of K3X.mobs) { const cx = z.x, cy = z.y + 0.95, cz = z.z, t = (cx - ox) * dx + (cy - oy) * dy + (cz - oz) * dz; if (t < 0 || t > max || t > wall) continue; const px = ox + dx * t - cx, py = (oy + dy * t - cy) * 0.55, pz = oz + dz * t - cz; if (px * px + py * py + pz * pz < 0.36 && (!best || t < best.t)) best = { z, t }; }
  return best;
}
function k3xAttack(tool, ray) { // sol tık: araçla ateş, yaratığa vur, ok at, lazer
  const P = K3.P, M = K3X.mount;
  if (M && (M.type === 'f16' || M.type === 'bombCar')) { // füze / bomba
    if (K3X.atkCd > 0) return true;
    if (M.type === 'f16') { // önce uçağa yüklenen TNT (havalimanı / radar), yoksa çantadaki
      if ((game.f16Tnt || 0) > 0) game.f16Tnt--; else if ((game.inv.tnt || 0) > 0) game.inv.tnt--; else { if (message.t <= 0) showMsg('Füze için TNT lazım (Birleştirici ya da Market).'); return true; }
    }
    K3X.atkCd = M.type === 'f16' ? 0.8 : 1.2;
    const sp = M.type === 'f16' ? 40 : 16, [dx, dy, dz] = ray.dir;
    K3X.shots.push({ kind: 'bomb', x: P.x + dx, y: P.y + 1.2, z: P.z + dz, vx: dx * sp, vy: dy * sp + (M.type === 'bombCar' ? 6 : 0), vz: dz * sp, t: 6, g: M.type === 'bombCar' ? 14 : 2, m: k3xAddShotMesh('bomb') });
    beep(200, 0.25, 'sawtooth', 0.05, -100); return true;
  }
  if (M && M.type !== 'robot') return true; // diğer araçlarda sol tık kazmaz
  if (M && M.type === 'robot') { // madenci robot: baktığın yerde 3x3 kazar (her 10 blokta 1 Kızıltaş)
    K3X.robotT = (K3X.robotT || 0) - 1 / 60; if (K3X.robotT > 0) return true; K3X.robotT = 0.35;
    const r = k3Ray(5); if (r.miss) return true;
    if ((game.inv.redstone || 0) <= 0 && K3X.robotN <= 0) { if (message.t <= 0) showMsg('Robotun yakıtı bitti: Kızıltaş lazım.'); return true; }
    const ax = r.face ? (r.face[0] ? [1, 2] : r.face[1] ? [0, 2] : [0, 1]) : [0, 1];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const p = [r.x, r.y, r.z]; p[ax[0]] += a; p[ax[1]] += b; const t = k3Get(p[0], p[1], p[2]); if (t === B_HAVA || t === B_SU || t === B_ANAKAYA || k3Edge(p[0], p[2])) continue; k3Break({ x: p[0], y: p[1], z: p[2], type: t, o: r.o, dir: r.dir, t: r.t }); if (--K3X.robotN <= 0 && (game.inv.redstone || 0) > 0) { game.inv.redstone--; K3X.robotN = 10; } }
    beep(140, 0.12, 'square', 0.05); return true;
  }
  if (tool === 'bow') {
    if (!game.bow) { if (message.t <= 0) showMsg('Yayın yok. Birleştirici: 2 Yün + 2 Demir.'); return true; }
    if (K3X.atkCd > 0) return true; if ((game.inv.arrow || 0) <= 0) { if (message.t <= 0) showMsg('Okun kalmadı. Birleştirici: 1 Demir + 1 Çakıl = 10 Ok.'); return true; }
    game.inv.arrow--; K3X.atkCd = 0.55; const [dx, dy, dz] = ray.dir;
    K3X.shots.push({ kind: 'arrow', x: P.x + dx * 0.5, y: P.y + K3_EYE - 0.1, z: P.z + dz * 0.5, vx: dx * 30, vy: dy * 30, vz: dz * 30, t: 3, g: 6, m: k3xAddShotMesh('arrow') }); beep(700, 0.06, 'triangle', 0.04, -300); return true;
  }
  if (tool === 'blaster') {
    if (!game.blaster) { if (message.t <= 0) showMsg('Lazer tabancan yok. (Markette kod: 69)'); return true; }
    if (K3X.atkCd > 0) return true; K3X.atkCd = 0.25;
    const hit = k3xMobOnRay(ray, 40); const end = hit ? hit.t : ray.miss ? 30 : ray.t;
    k3xBeam(ray, end); beep(1500, 0.06, 'sine', 0.04, -900);
    if (hit) { hit.z.hp -= 20; hit.z.hit = 0.25; if (hit.z.hp <= 0) k3xKill(hit.z); }
    return true;
  }
  const hit = k3xMobOnRay(ray, 3.2);
  if (!hit) return false; // yaratık yok: kazmaya devam
  if (K3X.atkCd > 0) return true;
  let dmg = 4; try { dmg = tool === 'axe' ? axeDmg() : tool === 'pick' ? curPick().dmg : FIST_DMG * 4; } catch (e) { /* varsayılan */ }
  K3X.atkCd = 0.4; P.swing += 1.2; hit.z.hp -= Math.max(4, dmg / 2); hit.z.hit = 0.25; const [dx, , dz] = ray.dir; hit.z.x += dx * 0.5; hit.z.z += dz * 0.5;
  beep(300, 0.06, 'square', 0.05); if (hit.z.hp <= 0) k3xKill(hit.z);
  return true;
}
function k3xAddShotMesh(kind) {
  const m = kind === 'arrow' ? k3xCyl(0.015, 0.015, 0.6, WOOD()).rotateX(Math.PI / 2) : k3xSph(0.15, k3xM('#212121', { metalness: 0.5 }));
  const g = new THREE.Group(); g.add(m); K3.scene.add(g); return g;
}
function k3xBeam(ray, len) {
  const [ox, oy, oz] = ray.o, [dx, dy, dz] = ray.dir, geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(ox + 0.3, oy - 0.25, oz), new THREE.Vector3(ox + dx * len, oy + dy * len, oz + dz * len)]);
  const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#00e5ff' })); K3.scene.add(l); setTimeout(() => K3.scene.remove(l), 90);
}
function k3xShotsTick(dt) {
  for (const s of K3X.shots) {
    s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.t -= dt;
    s.m.position.set(s.x, s.y, s.z); s.m.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz);
    const hitMob = K3X.mobs.find(z => Math.hypot(z.x - s.x, z.z - s.z) < 0.5 && s.y > z.y && s.y < z.y + 1.9);
    const solid = k3Solid(Math.floor(s.x), Math.floor(s.y), Math.floor(s.z));
    if (s.kind === 'arrow' && hitMob) { hitMob.hp -= 15; hitMob.hit = 0.25; if (hitMob.hp <= 0) k3xKill(hitMob); s.t = 0; }
    else if (s.kind === 'bomb' && (solid || hitMob || (s.tgt && s.y <= s.tgt.y + 0.5))) { k3xBoom(s.x, s.y, s.z, s.power || 0); s.t = 0; }
    else if (solid) s.t = 0;
  }
  K3X.shots = K3X.shots.filter(s => { if (s.t <= 0) K3.scene.remove(s.m); return s.t > 0; });
}
function k3xBoom(x, y, z, power = 0) { // bomba / füze patlaması (TNT gibi) + yakındaki zombiler
  const bx = Math.max(1, Math.min(K3_SX - 2, Math.floor(x))), by = Math.max(1, Math.floor(y)), bz = Math.max(1, Math.min(K3_SZ - 2, Math.floor(z)));
  const was = k3Get(bx, by, bz); if (was !== B_ANAKAYA) { K3.V[k3Idx(bx, by, bz)] = B_TNT; } k3Explode(bx, by, bz);
  for (const m of K3X.mobs) if (Math.hypot(m.x - x, m.y - y, m.z - z) < 4 + power * 0.3) k3xKill(m);
  if (power >= 4) for (let i = 0; i < Math.min(8, Math.floor(power / 2)); i++) { const a = i / Math.min(8, Math.floor(power / 2)) * Math.PI * 2, r = 2.6; k3xBoom(x + Math.cos(a) * r, y - 1, z + Math.sin(a) * r, 0); } // çok TNT: daha büyük patlama
}

// ---------- eşya kullanma (sağ tık / E) ----------
function k3xUse(slot, ray, ob) {
  const P = K3.P, shift = keys.has('ShiftLeft') || keys.has('ShiftRight'), c = k3Cell(ray), onTop = c && c.f[1] === 1, surface = K3X_SURFACE();
  if (K3X.mount) { k3xDismount(); return true; }
  const need = (cond, msg) => { if (!cond) showMsg(msg); return !cond; };
  const placeOn = (msg, h = 1) => { if (!c || !onTop) { showMsg(msg || 'Sağlam bir zeminin üstüne koy (yere bak).'); return false; } if (k3BodyIn(c)) { showMsg('Buraya koyamazsın, sen duruyorsun.'); return false; } if (k3ObjAt(c.x, c.y, c.z)) { showMsg('Orada zaten bir şey var.'); return false; } for (let i = 1; i < h; i++) if (k3Get(c.x, c.y + i, c.z) !== B_HAVA) { showMsg(`Üstünde ${h} blok boş yer lazım.`); return false; } return true; };
  // --- bakılan nesneyle etkileşim ---
  if (ob) {
    const take = (key, msg) => { game.inv[key] = (game.inv[key] || 0) + 1; k3RemoveObj(ob); showMsg(msg); beep(300, 0.08, 'triangle', 0.04); return true; };
    if (ob.k === 'tent' || ob.k === 'bed') { if (shift) return take(ob.k, ob.k === 'tent' ? 'Çadırı topladın.' : 'Yatağı topladın.'); trySleep(); return true; } // gece uyu (Shift: topla)
    if (ob.k === 'rail') { if (shift) return take('rail', 'Rayı söktün.'); const ax = ob.ax === 'x'; let d = ax ? Math.sign(-Math.sin(P.yaw)) || 1 : Math.sign(-Math.cos(P.yaw)) || 1; P.x = ob.x + 0.5; P.z = ob.z + 0.5; P.y = ob.y; k3xMount('cart', { dx: ax ? d : 0, dz: ax ? 0 : d }); return true; }
    if (ob.k === 'station') { if (shift) return take('station', 'İstasyonu söktün.'); const list = game.k3.objs.filter(o => o.k === 'station'); if (list.length < 2) { showMsg('Metro için en az 2 istasyon kur. Sonra burada E ile diğerine gidersin.'); return true; } const nx = list[(list.indexOf(ob) + 1) % list.length]; Object.assign(P, { x: nx.x + 0.5, y: nx.y, z: nx.z + 1.5, vy: 0 }); if (k3Collide(P.x, P.y, P.z)) P.z = nx.z + 0.5; showMsg(`🚇 ${nx.name || 'İstasyon'}'a geldin!`); beep(660, 0.2, 'triangle', 0.05, 200); return true; }
    if (ob.k === 'robot') { k3RemoveObj(ob); Object.assign(P, { x: ob.x + 0.5, z: ob.z + 0.5, y: ob.y }); k3xMount('robot'); return true; }
    if (ob.k === 'aquarium') { if (shift) return take('aquarium', 'Akvaryumu geri aldın.'); fillAquarium(); return true; }
    if (ob.k === 'chest') { const key = ob.key; if (shift) { const ch = game.chests[key] || {}; if (Object.values(ch).some(v => v > 0)) { showMsg('Sandığın içi dolu, önce boşalt.'); return true; } delete game.chests[key]; return take('chest', 'Sandığı geri aldın.'); } if (!game.chests[key]) game.chests[key] = {}; openChest = key; overlay = 'chest'; if (document.pointerLockElement) document.exitPointerLock(); beep(440, 0.08, 'triangle', 0.05); return true; }
    if (ob.k === 'egg') { showMsg(`Yumurta çatlamak üzere... (${Math.max(1, Math.ceil(30 - (ob.g || 0)))} sn)`); return true; }
    if (ob.k === 'rocket') { k3xBoardRocket(ob); return true; }
    if (ob.k === 'portal') { showMsg(K3X_PORTAL_MSG); return true; } // boyutlar 3B olana kadar portal kapalı
  }
  // --- seçili eşya ---
  switch (slot) {
    case 'flyCar': if (need(game.flyCar, `Uçan araban yok. 3000 yılından ${typeof CAR_PARTS_NEEDED !== 'undefined' ? CAR_PARTS_NEEDED : ''} Araba Parçası topla, Birleştirici → YENİ'den yap.`) || need(surface, 'Uçan araba yer üstünde kullanılır. Yüzeye çık (⬆ YÜZEYE ÇIK).')) return true; k3xMount('flyCar'); return true;
    case 'f16': if (need(game.f16, 'F-16\'n yok. 3B şehirdeki havalimanından al.') || need(surface, 'F-16 yer üstünde kalkar. Yüzeye çık.')) return true; P.y += 3; k3xMount('f16'); return true;
    case 'bombCar': if (need(game.bombCar, 'Bomba atış araban yok. Birleştirici → YENİ: 8 Demir + 4 TNT + 3 Kızıltaş.') || need(surface, 'Bomba arabası yer üstünde kullanılır. Yüzeye çık.')) return true; k3xMount('bombCar'); return true;
    case 'sled': if (need(game.sled, 'Kızağın yok. Birleştirici\'de yap.') || need(isWinter(), 'Kızak kışın, karlı yüzeyde kullanılır.') || need(surface, 'Kızak yer üstünde kullanılır.')) return true; k3xMount('sled'); return true;
    case 'surf': if (need(game.surf, 'Sörf tahtan yok. Birleştirici\'de yap.') || need(K3.swim || k3InWater(-0.5), 'Sörf için göle gir (haritada mavi göl).')) return true; P.y = K3_TOP - 1; k3xMount('surf'); return true;
    case 'sub': if (need((game.inv.sub || 0) > 0, 'Denizaltın yok.') || need(K3.swim, 'Denizaltı için göle gir.')) return true; k3xMount('sub'); return true;
    case 'drone': if (need(game.drone, 'Drone Kumandan yok. Birleştirici → YENİ: 5 Demir + 3 Kızıltaş + 2 Elmas.')) return true; k3xMount('drone', { x: P.x, y: P.y + K3_EYE, z: P.z, bat: 60 }); return true;
    case 'rod': {
      if (need(game.rod, 'Olta lazım. Birleştirici: 2 Yün + 1 Demir.')) return true;
      if (K3X.fish) { showMsg('Olta geri çekildi.'); k3xFishEnd(); return true; }
      const w = k3xWaterAhead(); if (!w) { showMsg('Oltayı atmak için göle bak (haritadaki mavi göl).'); return true; }
      const b = new THREE.Group(); b.add(k3xSph(0.08, k3xM('#e53935'), 0, 0.05, 0), k3xSph(0.07, k3xM('#ffffff'), 0, -0.03, 0)); b.position.set(w.x, w.y, w.z); K3.scene.add(b);
      K3X.fish = { x: w.x, y: w.y, z: w.z, t: 2 + Math.random() * 4, m: b }; showMsg('Olta atıldı... bekle.'); beep(700, 0.1, 'sine', 0.03, -300); return true;
    }
    case 'rail': if (need((game.inv.rail || 0) > 0, `Rayın yok. Birleştirici: 1 Demir + 1 Çakıl.`) || !placeOn('Ray sağlam bir zeminin üstüne konur (yere bak).')) return true; k3AddObj({ k: 'rail', x: c.x, y: c.y, z: c.z, ax: Math.abs(Math.sin(P.yaw)) > Math.abs(Math.cos(P.yaw)) ? 'x' : 'z' }); game.inv.rail--; beep(500, 0.04, 'square', 0.03); if (message.t <= 0) showMsg('Ray kondu. Arka arkaya diz, üstünde E: vagona bin.'); return true;
    case 'station': { if (need((game.inv.station || 0) > 0, 'İstasyonun yok. Birleştirici: 3 Demir + 2 Kızıltaş + 1 Lapis.') || !placeOn('İstasyon sağlam bir zeminin üstüne kurulur.', 2)) return true; const n = game.k3.objs.filter(o => o.k === 'station').length + 1; k3AddObj({ k: 'station', x: c.x, y: c.y, z: c.z, name: `${n}. İstasyon (${Math.max(0, K3_TOP - c.y)} m)` }); game.inv.station--; showMsg(`🚇 ${n}. istasyon kuruldu! İstasyonda E: bir sonrakine git.`); return true; }
    case 'robot': if (need((game.inv.robot || 0) > 0, 'Robotun yok. Birleştirici: 20 Demir + 10 Kızıltaş + 3 Elmas + 4 Obsidyen.') || !placeOn('Robotu sağlam bir zeminin üstüne koy.', 2)) return true; k3AddObj({ k: 'robot', x: c.x, y: c.y, z: c.z }); game.inv.robot--; showMsg('Robot kondu! Üstünde E: bin.'); return true;
    case 'aquarium': if (need((game.inv.aquarium || 0) > 0, 'Akvaryumun yok. Liman Pazarı\'ndan al.') || !placeOn('Akvaryum sağlam bir zeminin üstüne konur.')) return true; k3AddObj({ k: 'aquarium', x: c.x, y: c.y, z: c.z }); game.inv.aquarium--; showMsg('Akvaryum kondu! Balığın varsa E ile bırak.'); return true;
    case 'chest': if (need((game.inv.chest || 0) > 0, 'Sandığın yok.') || !placeOn('Sandık sağlam bir zeminin üstüne konmalı.')) return true; { const key = `k3_${c.x}_${c.y}_${c.z}`; game.chests[key] = {}; k3AddObj({ k: 'chest', x: c.x, y: c.y, z: c.z, key }); } game.inv.chest--; showMsg('Sandık kondu! Sağ tık ya da E ile aç (Shift + E: geri al).'); return true;
    case 'bed': if (need((game.inv.bed || 0) > 0, 'Yatağın yok. 3 Yün = Yatak (Birleştirici).') || !placeOn('Yatağı yere koy.')) return true; k3AddObj({ k: 'bed', x: c.x, y: c.y, z: c.z, a: P.yaw }); game.inv.bed--; showMsg('Yatak kondu! Gece E ile uyu (Shift + E: topla).'); return true;
    case 'egg': { const key = EGG_KEYS.find(k => game.inv[k] > 0); if (need(key, 'Yumurtan yok. Boyutların sağ ucundaki boss\'ları yen!') || need(surface, 'Yumurta sadece yeryüzüne konabilir.') || !placeOn('Yumurta sağlam bir zeminin üstüne konmalı.')) return true; game.inv[key]--; k3AddObj({ k: 'egg', x: c.x, y: c.y, z: c.z, type: key, g: 0 }); showMsg('Yumurta kondu! 30 saniyede çatlar.'); return true; }
    case 'rocket': if (need((game.inv.rocket || 0) > 0, 'Roketin yok. Birleştirici: 2 Elmas + 2 Obsidyen + 2 Demir + 2 Kızıltaş.') || need(surface, 'Roket sadece yüzeye konabilir.') || !placeOn('Roketi düz yere koy.', 5)) return true; k3AddObj({ k: 'rocket', x: c.x, y: c.y, z: c.z }); game.inv.rocket--; showMsg('🚀 Roket hazır! Yanında E: bin ve uzay haritasını aç.'); return true;
    case 'cage': { if (need((game.inv.cage || 0) > 0, 'Kafesin yok. 3B şehirdeki Hayvanat Bahçesi\'nden al.')) return true; const s = K3X.sheep.find(o => Math.hypot(o.x - P.x, o.z - P.z) < 4); if (need(s, 'Bir hayvana yaklaş (yüzeydeki koyunlar).')) return true; if (catchAnimal('sheep', 'Koyun')) { K3.scene.remove(s.m); K3X.sheep = K3X.sheep.filter(o => o !== s); } return true; }
    case 'lighter': case 'lapis': {
      showMsg(K3X_PORTAL_MSG); return true; // portal boyutları henüz 2B: 3B dünyada portal yakılmaz (hiçbir şey harcanmaz)
      if (ray.miss || (ray.type !== B_OBSIDYEN && ray.type !== B_ENDKARA)) { showMsg('Portal yakmak için bir Obsidyen (Çakmak: Cehennem) ya da Endin Karası (Lapis: End) bloğuna bak.'); return true; }
      const key = slot === 'lighter' ? 'nether' : 'end';
      if (slot === 'lighter' && need(game.lighter, 'Çakmak lazım (Birleştirici: 1 Çakıl + 1 Demir).')) return true;
      if (slot === 'lapis') { if (need((game.inv.lapis || 0) >= LAPIS_COST, `${PORTALS.end.name} için ${LAPIS_COST} Lapis lazım.`)) return true; game.inv.lapis -= LAPIS_COST; }
      const pc = { x: ray.x, y: ray.y + 1, z: ray.z }; if (k3Get(pc.x, pc.y, pc.z) !== B_HAVA || k3Get(pc.x, pc.y + 1, pc.z) !== B_HAVA) { showMsg('Bloğun üstünde 2 blok boşluk olsun.'); return true; }
      k3AddObj({ k: 'portal', x: pc.x, y: pc.y, z: pc.z, key }); showMsg(`${PORTALS[key].name.toUpperCase()} YANDI! İçine girip E'ye bas.`); beep(200, 0.6, 'sawtooth', 0.06, 400); return true;
    }
    case 'robotArm': k3xRobotArm(ray); return true;
    case 'bow': case 'blaster': showMsg(slot === 'bow' ? 'Yay: sol tıkla ok at (zombilere).' : 'Lazer: sol tıkla zombilere ateş et.'); return true;
    case 'shield': showMsg('Kalkan elindeyken zombiler daha az can götürür.'); return true;
  }
  return false; // diğerleri: ana dosyadaki eşya kodu (iksir, merdiven, TNT...)
}
function k3xFishEnd() { if (K3X.fish) { K3.scene.remove(K3X.fish.m); K3X.fish = null; } }
function k3xRobotArm(ray) { // robot kol: baktığın bloğu kaldır / tuttuğunu koy
  if (!game.robotArm) { showMsg('Robot Kolun yok.'); return; }
  if (K3X.armHold) { const c = k3Cell(ray); if (!c || k3BodyIn(c)) { showMsg('Bırakmak için bir yere bak.'); return; } k3SetBlock(c, K3X.armHold); K3X.armHold = null; beep(260, 0.06, 'square', 0.04); showMsg('Robot kol bloğu bıraktı.'); return; }
  if (ray.miss || ray.type === B_ANAKAYA || k3Edge(ray.x, ray.z)) { showMsg('Kaldırmak için bir bloğa bak.'); return; }
  K3X.armHold = ray.type; k3SetBlock({ x: ray.x, y: ray.y, z: ray.z }, B_HAVA); k3MarkDug(k3Idx(ray.x, ray.y, ray.z)); showMsg(`Robot kol ${K3_INFO[ray.type] ? K3_INFO[ray.type].ad : 'bloğu'} kaldırdı. Koymak için tekrar kullan.`); beep(400, 0.08, 'square', 0.04, 200);
}
function k3xBoardRocket(ob) { // eski oyunun roketiyle uzaya: gezegenler eski oyundaki gibi
  try {
    const spot = findLanding(); game.rockets.push({ dim: 'over', c: spot.c, r: spot.r }); player.inRocket = game.rockets.length - 1; seatInRocket();
    k3RemoveObj(ob); spaceSel = null; overlay = 'space'; if (document.pointerLockElement) document.exitPointerLock();
    showMsg('🚀 Rokete bindin! Haritadan bir gezegen seç ve fırlat.'); beep(400, 0.3, 'sawtooth', 0.05, 200);
  } catch (e) { console.warn(e); showMsg('Roket şu an kalkamadı.'); }
}
const K3X_PORTAL_MSG = '🌀 Bu boyut yakında 3B olacak! Şimdilik portal 3B dünyada kapalı (çakmak ve lapis harcanmadı).';
function k3xEnterPortal(key) { // eski oyunun portal boyutlarına (Cehennem, End) — boyutlar 3B olunca tekrar açılacak
  try {
    const def = PORTALS[key], pr = game.portals[key] || (game.portals[key] = {});
    ensureWorld(def.to); if (!pr.a) pr.a = { c: VILLAGE_WIDTH + 6, r: SURFACE - 3 };
    if (!pr.b) pr.b = buildDestPortal(worlds[def.to], def, pr.a.c);
    k3Save(); save(); switchDim(def.to, pr.b); overlay = null;
    showMsg(`${def.into} girdin! Dönmek için oradaki portalda E.`); beep(200, 0.8, 'sawtooth', 0.05, -100);
  } catch (e) { console.warn(e); showMsg('Portal şu an çalışmadı.'); }
}

// ---------- nesne modelleri (ana dosyadaki k3ObjModel'e eklenir) ----------
function k3xObjModel(o) {
  let m = null;
  if (o.k === 'rail') { m = k3xModel('rail'); if (o.ax === 'x') m.rotation.y = Math.PI / 2; }
  else if (o.k === 'station') { m = k3xModel('station'); m.scale.setScalar(1.6); }
  else if (o.k === 'robot') { m = k3xModel('robot'); m.scale.setScalar(2); }
  else if (o.k === 'aquarium') { m = k3xModel('aquarium'); m.scale.setScalar(1.5); }
  else if (o.k === 'chest') { m = k3ChestModel(); }
  else if (o.k === 'bed') { m = k3xModel('bed'); m.scale.setScalar(2); m.rotation.y = o.a || 0; }
  else if (o.k === 'egg') { m = k3xModel('egg'); m.scale.setScalar(1.6); }
  else if (o.k === 'rocket') { m = k3xModel('rocket'); m.scale.setScalar(4); }
  else if (o.k === 'portal') { // iki direk, üst kiriş, ortada parlayan kapı
    m = new THREE.Group(); const col = o.key === 'nether' ? '#9c27b0' : '#00897b', fr = k3xM('#1a1124', { roughness: 0.3, metalness: 0.3 });
    m.add(k3xBox(0.18, 2.2, 0.18, fr, 0, 1.1, -0.5), k3xBox(0.18, 2.2, 0.18, fr, 0, 1.1, 0.5), k3xBox(0.18, 0.18, 1.18, fr, 0, 2.2, 0));
    const p = k3xBox(0.06, 2, 0.84, k3xM(col, { emissive: col, emissiveIntensity: 1.6, transparent: true, opacity: 0.75 }), 0, 1.05, 0); m.add(p); m.userData.swirl = p;
    const L = new THREE.PointLight(col, 0.9, 8); L.position.y = 1; m.add(L); }
  if (m) m.position.set(o.x + 0.5, o.y, o.z + 0.5);
  return m;
}

// ---------- her kare ----------
K3H.update.push(dt => {
  const P = K3.P;
  K3X.atkCd = Math.max(0, K3X.atkCd - dt);
  if (K3.boost > 0) { K3.boost -= dt; const d = 16 * dt, dx = -Math.sin(P.yaw) * Math.cos(P.pitch) * d, dy = Math.sin(P.pitch) * d + 0.1 * d, dz = -Math.cos(P.yaw) * Math.cos(P.pitch) * d; if (!k3Collide(P.x + dx, P.y + dy, P.z + dz)) { P.x += dx; P.y += dy; P.z += dz; P.vy = Math.max(P.vy, 0); } else K3.boost = 0; } // elitra + havai fişek
  // roketten iniş: uzay haritası kapandıysa (ya da gezegenden Dünya'ya dönüldüyse) roket envantere döner
  if (player.inRocket !== null && overlay !== 'space' && !(typeof launchT !== 'undefined' && launchT > 0)) { game.rockets.splice(player.inRocket, 1); player.inRocket = null; game.inv.rocket = (game.inv.rocket || 0) + 1; showMsg('Roketten indin; roket envanterine geri döndü.'); }
  if (pressed.has('KeyÇ') && HOTBAR[hotbarSel] && HOTBAR[hotbarSel].id === 'robotArm') k3xRobotArm(k3Ray());
  k3xMobsTick(dt); k3xShotsTick(dt);
  // olta
  if (K3X.fish) { const F = K3X.fish; F.m.position.y = F.y + Math.sin(performance.now() / 250) * 0.04; if (Math.hypot(F.x - P.x, F.z - P.z) > 14 || !HOTBAR[hotbarSel] || HOTBAR[hotbarSel].id !== 'rod') { showMsg('Olta geri çekildi.'); k3xFishEnd(); } else if ((F.t -= dt) <= 0) { for (let i = 0; i < 12; i++) K3.parts.push({ x: F.x, y: F.y, z: F.z, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 3, vz: (Math.random() - 0.5) * 3, t: 0.6, col: '#81d4fa' }); k3xCatch(); k3xFishEnd(); } }
  // yumurta çatlar, evcil hayvan peşinden gelir
  for (const o of [...(game.k3.objs || [])]) {
    const m = K3.objMesh.get(o); if (!m) continue;
    if (o.k === 'egg') { o.g = (o.g || 0) + dt; m.rotation.z = Math.sin(performance.now() / 90) * 0.08 * Math.min(1, o.g / 20); if (o.g >= 30) { k3RemoveObj(o); game.pets.push({ type: o.type, grow: 0, active: true, home: { c: VILLAGE_WIDTH + 3, r: SURFACE - 1 } }); showMsg('🐣 Yumurta çatladı! Yeni evcil hayvanın peşinden geliyor (Y: evcil hayvanlar).'); happySound(); } }
    if (o.k === 'portal' && m.userData.swirl) m.userData.swirl.material.emissiveIntensity = 1.3 + Math.sin(performance.now() / 200) * 0.4;
  }
  k3xPetsTick(dt);
});
function k3xPetsTick(dt) { // aktif evcil hayvanlar (yumurtadan çıkanlar) seni takip eder
  const want = (game.pets || []).filter(p => p.active).slice(0, 3);
  while (K3X.pets.length < want.length) { const g = new THREE.Group(), col = { eggLava: '#ff5722', eggEnder: '#7e57c2', eggCrystal: '#4dd0e1' }[want[K3X.pets.length].type] || '#8bc34a', m = k3xM(col, { emissive: col, emissiveIntensity: 0.2 }); const b = k3xSph(0.25, m, 0, 0.35, 0); b.scale.z = 1.4; g.add(b, k3xSph(0.15, m, 0, 0.55, -0.3)); for (const s of [-1, 1]) { const w = k3xBox(0.4, 0.03, 0.22, m, s * 0.3, 0.45, 0); w.rotation.z = s * 0.4; g.add(w); } K3.scene.add(g); K3X.pets.push({ m: g, x: K3.P.x, y: K3.P.y, z: K3.P.z }); }
  while (K3X.pets.length > want.length) K3.scene.remove(K3X.pets.pop().m);
  K3X.pets.forEach((p, i) => { const P = K3.P, a = P.yaw + Math.PI + (i - 1) * 0.6, tx = P.x - Math.sin(a) * -1.6, tz = P.z - Math.cos(a) * -1.6; p.x += (tx - p.x) * Math.min(1, dt * 2); p.z += (tz - p.z) * Math.min(1, dt * 2); p.y += (P.y + 0.6 - p.y) * Math.min(1, dt * 2); p.m.position.set(p.x, p.y + Math.sin(performance.now() / 300 + i) * 0.15, p.z); p.m.rotation.y = Math.atan2(P.x - p.x, P.z - p.z) + Math.PI; });
}

// ---------- ekran: araç bilgisi, yağmur, olta ----------
K3H.hud = K3H.hud || [];
K3H.hud.push(() => {
  const M = K3X.mount;
  if (M) { const t = { flyCar: '🚗 UÇAN ARABA · Boşluk: yüksel · Shift: alçal · E: in', f16: `✈ F-16 · W: hızlan · sol tık: füze (TNT: ${(game.f16Tnt || 0) + (game.inv.tnt || 0)}) · E: in`, bombCar: '💣 BOMBA ARABASI · sol tık: bomba · E: in', sled: '🛷 KIZAK · W: hızlan · E: in', surf: '🏄 SÖRF · E: in', sub: '🚤 DENİZALTI · W: ileri · Boşluk/Shift · E: çık', cart: '🛒 VAGON · E: in', robot: `🤖 ROBOT · sol tık: 3x3 kaz · Kızıltaş: ${game.inv.redstone || 0} · E: in`, drone: `🛸 DRONE · şarj %${Math.max(0, Math.round(M.bat / 60 * 100))} · E: geri dön` }[M.type] || ''; ctx.font = 'bold 14px system-ui, sans-serif'; const w = ctx.measureText(t).width + 24; ctx.fillStyle = 'rgba(0,0,0,0.65)'; roundRect(VIEW_W / 2 - w / 2, VIEW_H - 196, w, 28, 14); ctx.fill(); text(t, VIEW_W / 2, VIEW_H - 177, 'bold 14px system-ui, sans-serif', '#ffe082', 'center'); } // altta: üstteki pusulayla çakışmasın
  if (M && M.type === 'sub') { const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.35, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,30,50,0.85)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  // yağmur / kar (Hava Kontrol Makinesi ve oyunun havası) — sadece yüzeyde
  try { if (typeof weather !== 'undefined' && weather && weather.type && weather.type !== 'clear' && K3_TOP - K3.P.y < 2) { const snow = weather.snow || weather.type === 'snow', n = weather.type === 'storm' ? 160 : 90, t = performance.now() / 1000; ctx.strokeStyle = snow ? 'rgba(255,255,255,0.8)' : 'rgba(180,210,255,0.45)'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < n; i++) { const x = (i * 97 + t * (snow ? 20 : 60)) % VIEW_W, y = (i * 53 + t * (snow ? 60 : 700)) % VIEW_H; if (snow) ctx.fillRect(x, y, 3, 3); else { ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 14); } } ctx.stroke(); if (weather.type === 'storm' && Math.random() < 0.004) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); } } } catch (e) { /* hava yok */ }
  if (K3X.fish) text('🎣 Olta suda... bekle', VIEW_W / 2, VIEW_H / 2 + 60, 'bold 14px system-ui, sans-serif', '#81d4fa', 'center');
  if (K3X.armHold) text(`🦾 Robot kolda: ${K3_INFO[K3X.armHold] ? K3_INFO[K3X.armHold].ad : 'blok'} (sağ tık / Ç: koy)`, VIEW_W / 2, VIEW_H / 2 + 60, 'bold 14px system-ui, sans-serif', '#ffcc80', 'center');
  // yakındaki zombi uyarısı
  const near = K3X.mobs.filter(z => Math.hypot(z.x - K3.P.x, z.z - K3.P.z) < 10).length;
  if (near && !M && !(game.k3.tut < 5)) text(`🧟 ${near} zombi yakında! Kazma, balta, yay ya da lazerle vur · kamp ateşine yaklaşamazlar`, VIEW_W / 2, VIEW_H - 140, 'bold 13px system-ui, sans-serif', '#ff8a80', 'center');
});

// ---------- F-16 radarı (R): TNT yükle, haritadan hedef seç, füzeyi fırlat (eski oyundaki gibi) ----------
function k3xRadarToggle() { K3X.radar = !K3X.radar; message.t = 0; if (document.pointerLockElement) document.exitPointerLock(); beep(800, 0.08, 'square', 0.04); }
function k3xRadarDraw() { // ana dosyadaki k3Hud en son çağırır (diğer yazılar üstüne binmesin)
  if (!K3X.radar) return;
  if (!K3X.mount || K3X.mount.type !== 'f16') { K3X.radar = false; return; }
  ctx.fillStyle = 'rgba(0,20,10,0.78)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const S = Math.min(VIEW_H - 100, 400), x = 40, y = (VIEW_H - S) / 2, cells = K3_SX + 2, sc = S / cells, ox = x + S / 2 - (K3_SX / 2) * sc, oy = y + S / 2 - (K3_SZ / 2) * sc;
  k3DrawMap(x, y, S, S, cells, false);
  ctx.strokeStyle = 'rgba(0,230,118,0.35)'; ctx.lineWidth = 1; for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x + i * S / 8, y); ctx.lineTo(x + i * S / 8, y + S); ctx.moveTo(x, y + i * S / 8); ctx.lineTo(x + S, y + i * S / 8); ctx.stroke(); }
  const T = K3X.radarT;
  if (T) { const px = ox + T.x * sc, py = oy + T.z * sc; ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, 10, 0, 7); ctx.moveTo(px - 16, py); ctx.lineTo(px + 16, py); ctx.moveTo(px, py - 16); ctx.lineTo(px, py + 16); ctx.stroke(); }
  button(x, y, S, S, () => { K3X.radarT = { x: Math.max(1, Math.min(K3_SX - 2, (mouse.x - ox) / sc)), z: Math.max(1, Math.min(K3_SZ - 2, (mouse.y - oy) / sc)) }; beep(1000, 0.04, 'square', 0.03); });
  const lx = x + S + 30;
  text('✈ F-16 RADAR', lx, y + 24, 'bold 22px system-ui, sans-serif', '#00e676');
  text('1) TNT yükle  2) haritada hedefe tıkla  3) FIRLAT', lx, y + 50, '13px system-ui, sans-serif', '#b9f6ca');
  text(`Uçakta TNT: ${game.f16Tnt || 0} / ${F16_MAX_TNT}  ·  Çantada: ${game.inv.tnt || 0}`, lx, y + 82, 'bold 15px system-ui, sans-serif', '#fff');
  const load = n => { if (n < 0) { game.inv.tnt += game.f16Tnt || 0; game.f16Tnt = 0; return; } const k = Math.min(n, game.inv.tnt || 0, F16_MAX_TNT - (game.f16Tnt || 0)); if (k <= 0) { showMsg((game.f16Tnt || 0) >= F16_MAX_TNT ? `En fazla ${F16_MAX_TNT} TNT yüklenir.` : 'Çantanda TNT yok (Birleştirici: 3 Çakıl + 1 Demir = 2 TNT).'); return; } game.inv.tnt -= k; game.f16Tnt = (game.f16Tnt || 0) + k; beep(300, 0.08, 'square', 0.04); };
  uiButton(lx, y + 100, 90, 34, '+1 TNT', () => load(1), { bg: '#2e7d32' }); uiButton(lx + 98, y + 100, 90, 34, '+5 TNT', () => load(5), { bg: '#2e7d32' }); uiButton(lx + 196, y + 100, 100, 34, 'BOŞALT', () => load(-1), { bg: '#5d4037' });
  text(T ? `Hedef seçildi (${Math.round(T.x)}, ${Math.round(T.z)})` : 'Hedef yok: haritaya tıkla', lx, y + 164, '14px system-ui, sans-serif', T ? '#ff8a80' : '#cfd8dc');
  uiButton(lx, y + 180, 296, 46, '🚀 FÜZEYİ FIRLAT', () => {
    if (!T) { showMsg('Önce haritada bir hedefe tıkla.'); return; }
    const n = game.f16Tnt || 0; if (n <= 0) { showMsg('Önce uçağa TNT yükle.'); return; }
    const P = K3.P, tx = T.x, tz = T.z, ty = K3_TOP - 1, dx = tx - P.x, dy = ty - (P.y + 1), dz = tz - P.z, L = Math.hypot(dx, dy, dz) || 1, sp = 45;
    K3X.shots.push({ kind: 'bomb', x: P.x, y: P.y + 1, z: P.z, vx: dx / L * sp, vy: dy / L * sp, vz: dz / L * sp, t: 8, g: 0, power: n, tgt: { x: tx, y: ty - 2, z: tz }, m: k3xAddShotMesh('bomb') });
    game.f16Tnt = 0; K3X.radar = false; showMsg(`🚀 Füze fırlatıldı! ${n} TNT'lik patlama geliyor...`); beep(400, 0.8, 'sawtooth', 0.06, -300);
  }, { bg: '#c62828', border: '#ffcdd2', font: 'bold 17px system-ui, sans-serif' });
  uiButton(lx, y + 240, 296, 34, '✕ RADARI KAPAT (R)', () => { K3X.radar = false; }, { bg: '#37474f' });
  text('Sol tık ile de baktığın yere tek TNT\'lik füze atabilirsin.', lx, y + 300, '12px system-ui, sans-serif', '#a5d6a7');
}