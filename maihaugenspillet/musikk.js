// Bakgrunnsmusikk til hvert spill, laget i nettleseren. Hver sang er en funksjon som legger inn én takt
// fra tidspunktet t og gir tilbake hvor lang takten er (sekunder). h har hjelpere: note, hat, snare, kick, knock, drip, bird.
// b er taktnummeret (0, 1, 2 ...), så sangene kan gå i ring.
window.MUSIC = (() => {
  const m = n => 440 * Math.pow(2, (n - 69) / 12);
  const seq = (h, t, step, notes, o) => notes.forEach((n, i) => {
    if (n == null) return;
    h.note(m(n + (o.tr || 0)), t + i * step, o.len || step * 0.9, o.type || 'triangle', o.vol || 0.05, o.att || 0.01);
  });
  const triad = (h, t, root, len, vol, type, att) => { for (const s of [0, 4, 7]) h.note(m(root + s), t, len, type || 'triangle', vol, att || 0.05); };
  const minor = (h, t, root, len, vol, type, att) => { for (const s of [0, 3, 7]) h.note(m(root + s), t, len, type || 'triangle', vol, att || 0.05); };
  const S = {};

  // Fiske: rolig vals med dråper
  S.fiske = (h, t, b) => {
    const i = b % 4, beat = 0.7, roots = [48, 53, 55, 48];
    h.note(m(roots[i] - 12), t, 0.65, 'sine', 0.09, 0.02);
    triad(h, t + beat, roots[i] + 12, 0.5, 0.02); triad(h, t + 2 * beat, roots[i] + 12, 0.5, 0.02);
    const mel = [[76, null, 74, 72, 74, null], [77, null, 76, 74, 72, null], [74, 76, 77, 79, 77, 74], [72, null, null, 67, 72, null]];
    seq(h, t, beat / 2, mel[i], { type: 'sine', vol: 0.045, len: 0.55 });
    if (Math.random() < 0.5) h.drip(t + Math.random() * 2);
    return beat * 3;
  };
  // Hogg ved: tung marsj
  S.ved = (h, t, b) => {
    const i = b % 4, beat = 0.6, roots = [45, 43, 41, 40];
    for (let k = 0; k < 4; k++) {
      if (k % 2 === 0) h.kick(t + k * beat, 0.35); else h.snare(t + k * beat, 0.06);
      h.note(m(roots[i] - 12 + (k % 2 ? 7 : 0)), t + k * beat, 0.5, 'triangle', 0.08, 0.01);
    }
    const mel = [[69, null, 72, 74, 76, null, 74, 72], [67, null, 71, 72, 74, null, 72, 71], [65, null, 69, 72, 69, null, 67, 65], [64, null, null, 68, 71, null, null, null]];
    seq(h, t, beat / 2, mel[i], { type: 'square', vol: 0.022, len: 0.26 });
    return beat * 4;
  };
  // Eplejakten: lekende og litt spent
  S.labyrint = (h, t, b) => {
    const i = b % 4, e = 0.214, roots = [45, 41, 43, 40];
    for (let k = 0; k < 8; k++) { h.note(m(roots[i] - 12 + (k % 2 ? 12 : 0)), t + k * e, 0.16, 'triangle', 0.05, 0.005); h.hat(t + k * e, k % 2 ? 0.015 : 0.025); }
    const mel = [[81, null, 79, 76, null, 76, 74, 76], [77, null, 76, 72, null, 72, 71, 72], [74, 76, 77, 79, 77, 76, 74, 71], [76, null, null, null, 69, 71, 72, 74]];
    seq(h, t, e, mel[i], { type: 'triangle', vol: 0.045, len: 0.13 });
    return e * 8;
  };
  // Hest og kjerre: galopp med hovslag
  S.kjerre = (h, t, b) => {
    const i = b % 4, beat = 0.45, roots = [43, 50, 48, 50];
    for (let k = 0; k < 4; k++) {
      h.knock(t + k * beat, 520, 0.05); h.knock(t + k * beat + 0.11, 460, 0.04); h.knock(t + k * beat + 0.27, 380, 0.06);
      h.note(m(roots[i] - 12 + (k % 2 ? 7 : 0)), t + k * beat, 0.35, 'triangle', 0.07, 0.01);
    }
    const mel = [[79, null, 76, 79, 81, 79, 76, null], [78, null, 74, 78, 79, 78, 74, null], [76, 78, 79, 81, 83, 81, 79, 76], [74, null, 79, null, 79, null, null, null]];
    seq(h, t, beat / 2, mel[i], { type: 'triangle', vol: 0.045, len: 0.18 });
    return beat * 4;
  };
  // Billettluka og kioskene: glad handlemusikk med bjeller
  S.butikk = (h, t, b) => {
    const i = b % 4, beat = 0.5, roots = [53, 50, 55, 48], isMin = [false, true, true, false], walk = [0, 4, 7, 9];
    for (let k = 0; k < 4; k++) {
      h.note(m(roots[i] - 12 + (isMin[i] && k === 1 ? 3 : walk[k])), t + k * beat, 0.42, 'triangle', 0.07, 0.01);
      h.hat(t + k * beat + 0.3, 0.018);
      const third = isMin[i] ? 3 : 4, tones = [0, third, 7, 12];
      h.note(m(roots[i] + 24 + tones[k]), t + k * beat, 0.35, 'sine', 0.035, 0.005);
      h.note(m(roots[i] + 24 + tones[(k + 2) % 4]), t + k * beat + 0.3, 0.25, 'sine', 0.025, 0.005);
    }
    return beat * 4;
  };
  // Sorter brevene: travelt posttog
  S.post = (h, t, b) => {
    const i = b % 4, e = 0.2, root = 48;
    for (let k = 0; k < 8; k++) { h.hat(t + k * e, k % 4 === 0 ? 0.035 : 0.015); h.note(m(root - 12 + [0, 12, 7, 12][k % 4] + (i === 1 ? 2 : i === 3 ? 7 : 0)), t + k * e, 0.15, 'triangle', 0.05, 0.005); }
    const mel = [[72, 76, 79, 76, 72, null, 67, null], [74, 77, 81, 77, 74, null, 71, null], [76, 79, 84, 79, 76, 77, 79, 81], [79, null, 77, null, 72, null, null, null]];
    seq(h, t, e, mel[i], { type: 'square', vol: 0.02, len: 0.12 });
    if (b % 8 === 7) { h.note(m(84), t + 0.8, 0.6, 'sine', 0.03, 0.05); h.note(m(88), t + 0.8, 0.6, 'sine', 0.025, 0.05); }
    return e * 8;
  };
  // Lag en stol: rolig snekkermelodi med små bank
  S.stol = (h, t, b) => {
    const i = b % 4, beat = 0.667, roots = [50, 55, 57, 50];
    triad(h, t, roots[i], beat * 4, 0.018, 'triangle', 0.3);
    h.note(m(roots[i] - 12), t, 1.2, 'sine', 0.07, 0.02); h.note(m(roots[i] - 5), t + 2 * beat, 1.2, 'sine', 0.06, 0.02);
    const mel = [[74, null, 78, 81, 78, null, 76, 74], [71, null, 74, 79, 78, 76, 74, null], [73, 76, 81, null, 79, 78, 76, 73], [74, null, null, null, null, null, null, null]];
    seq(h, t, beat / 2, mel[i], { type: 'triangle', vol: 0.04, len: 0.3 });
    for (let k = 0; k < 4; k++) if (Math.random() < 0.6) h.knock(t + k * beat + beat / 2, 900, 0.035);
    return beat * 4;
  };
  // Finn lekene: spilledåse
  S.leker = (h, t, b) => {
    const i = b % 4, e = 0.25, roots = [48, 53, 55, 48];
    h.note(m(roots[i] + 12), t, 1.2, 'sine', 0.03, 0.005);
    const mel = [[84, 79, 76, 79, 84, null], [86, 81, 77, 81, 86, null], [84, 79, 76, 79, 83, 79], [84, null, null, 72, null, null]];
    seq(h, t, e, mel[i], { type: 'sine', vol: 0.05, len: 0.9, att: 0.003 });
    seq(h, t, e, mel[i], { type: 'sine', vol: 0.012, len: 0.5, att: 0.003, tr: 12 });
    return e * 6;
  };
  // Bygg en hytte: fjellmusikk med bordun
  S.hytte = (h, t, b) => {
    const i = b % 4, beat = 0.7;
    h.note(m(38), t, beat * 3 + 0.1, 'triangle', 0.035, 0.2); h.note(m(45), t, beat * 3 + 0.1, 'triangle', 0.03, 0.2);
    h.kick(t, 0.15);
    const mel = [[74, 76, 78, 80, 81, null], [81, 80, 78, 76, 74, null], [76, 78, 80, 81, 83, 81], [78, 76, 74, null, 74, null]];
    seq(h, t, beat / 2, mel[i], { type: 'sawtooth', vol: 0.014, len: 0.38, att: 0.04 });
    seq(h, t, beat / 2, mel[i], { type: 'triangle', vol: 0.03, len: 0.38, att: 0.04 });
    return beat * 3;
  };
  // Mat endene: myk med fuglekvitter
  S.ender = (h, t, b) => {
    const i = b % 4, beat = 0.857, roots = [60, 57, 53, 55], mi = [false, true, false, false];
    (mi[i] ? minor : triad)(h, t, roots[i], beat * 4 + 0.4, 0.02, 'sine', 0.6);
    h.note(m(roots[i] - 12), t, beat * 4, 'sine', 0.05, 0.3);
    const pent = [72, 74, 76, 79, 81];
    for (let k = 0; k < 3; k++) if (Math.random() < 0.8) h.note(m(pent[Math.floor(Math.random() * 5)]), t + k * beat * 1.3 + 0.2, 1.2, 'sine', 0.03, 0.05);
    if (Math.random() < 0.7) h.bird(t + Math.random() * 3);
    return beat * 4;
  };
  // Ro om kapp: rask puls som går fortere når du ror fort
  S.ro = (h, t, b) => {
    const c = window.MG && MG.cur, v = c && c.state === 'race' ? c.v || 0 : 0;
    const bpm = 100 + Math.min(70, v / 4), beat = 60 / bpm, e = beat / 2, i = b % 4, roots = [40, 36, 43, 38];
    for (let k = 0; k < 8; k++) {
      if (k % 2 === 0) h.kick(t + k * e, 0.28); else h.hat(t + k * e, 0.022);
      h.note(m(roots[i] + (k % 2 ? 12 : 0)), t + k * e, e * 0.8, 'triangle', 0.06, 0.005);
    }
    if (b % 2) h.snare(t + 3 * beat, 0.05);
    const mel = [[76, null, 76, 79, null, 79, 81, 79], [72, null, 72, 76, null, 76, 79, 76], [74, null, 74, 79, null, 79, 83, 81], [74, null, 78, null, 81, null, 78, null]];
    seq(h, t, e, mel[i], { type: 'square', vol: 0.018, len: e * 0.7 });
    return beat * 4;
  };
  // Fang hønene: polka
  S.honer = (h, t, b) => {
    const i = b % 8, beat = 0.46, e = 0.23, roots = [53, 48, 53, 48, 53, 46, 48, 53];
    h.note(m(roots[i] - 12), t, 0.2, 'triangle', 0.08, 0.005); h.note(m(roots[i] - 5), t + beat, 0.2, 'triangle', 0.07, 0.005);
    triad(h, t + e, roots[i] + 12, 0.12, 0.022, 'triangle', 0.005); triad(h, t + beat + e, roots[i] + 12, 0.12, 0.022, 'triangle', 0.005);
    const mel = [[72, 72, 74, 72], [77, null, 76, null], [72, 72, 74, 72], [79, null, 77, null], [72, 72, 84, 81], [77, 76, 74, null], [82, 82, 81, 77], [79, null, 77, null]];
    seq(h, t, e, mel[i], { type: 'square', vol: 0.02, len: 0.14 });
    if (Math.random() < 0.25) { h.knock(t + MG.rnd(0, 0.8), 1500, 0.025); }
    return beat * 2;
  };
  // Snøballkrigen: rask vinterpolka med bjeller
  S.sno = (h, t, b) => {
    const i = b % 4, e = 0.19, roots = [50, 55, 57, 50];
    for (let k = 0; k < 8; k++) {
      if (k % 4 === 0) h.kick(t + k * e, 0.22); else if (k % 4 === 2) h.snare(t + k * e, 0.04);
      h.hat(t + k * e, k % 2 ? 0.012 : 0.03);
      if (k % 2 === 0) h.note(m(roots[i] - 12 + (k % 4 ? 7 : 0)), t + k * e, 0.16, 'triangle', 0.07, 0.005);
    }
    const mel = [[74, 74, 74, null, 74, 74, 74, null], [74, 77, 70, 72, 74, null, null, null], [76, 76, 76, 76, 76, 74, 74, 74], [74, 72, 72, 74, 72, null, 77, null]];
    seq(h, t, e, mel[i], { type: 'square', vol: 0.02, len: 0.15 });
    seq(h, t, e, mel[i], { type: 'sine', vol: 0.02, len: 0.3, tr: 12 });
    return e * 8;
  };
  // Sledeturen: rask og glad, med bjeller på hvert slag
  S.sledetur = (h, t, b) => {
    const i = b % 4, e = 0.17, roots = [55, 52, 48, 50];
    for (let k = 0; k < 8; k++) {
      h.hat(t + k * e, k % 2 ? 0.02 : 0.04); h.hat(t + k * e + e / 2, 0.012);
      if (k % 2 === 0) h.note(m(roots[i] - 12 + (k % 4 ? 7 : 0)), t + k * e, 0.15, 'triangle', 0.07, 0.005);
    }
    const mel = [[79, 81, 83, null, 81, 79, 76, null], [76, 79, 84, 83, 81, null, 79, null], [76, 77, 79, 81, 79, 77, 76, 72], [74, null, 78, 81, 79, null, null, null]];
    seq(h, t, e, mel[i], { type: 'sine', vol: 0.04, len: 0.16, tr: 12 });
    seq(h, t, e, mel[i], { type: 'triangle', vol: 0.03, len: 0.14 });
    return e * 8;
  };
  S.hopp = S.sledetur; S.pakk = S.butikk; S.struts = S.honer;
  S.kiosk = S.butikk; S.billett = S.butikk;
  return S;
})();
