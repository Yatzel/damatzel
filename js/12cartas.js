/* 12 cartas · lógica (tiempos, código, cartas, firmas, último día, PDF y música) */
(() => {
  const C = window.CARTAS_CONFIG;
  if (!C) return;
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, "0");
  const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const MESES_C = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  const NUM = ["cero","una","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece"];
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = C.cartas.length;
  const F = C.finalDelDia;

  /* ── Tiempo ── */
  const delta = C.ahoraDePrueba ? new Date(C.ahoraDePrueba).getTime() - Date.now() : 0;
  const now = () => Date.now() + delta;
  const unlockAt = i => Date.UTC(C.primera.anio, C.primera.mes - 1, C.primera.dia + i, C.primera.hora - C.zona, 0, 0);
  const finalAt = Date.UTC(F.anio, F.mes - 1, F.dia, F.hora - C.zona, 0, 0);
  const isFinal = () => now() >= finalAt;
  const dayNum = ms => Math.floor((ms + C.zona * 3600000) / 86400000);
  const parts = ms => { const d = new Date(ms + C.zona * 3600000); return { d: d.getUTCDate(), m: d.getUTCMonth(), y: d.getUTCFullYear() }; };
  const fmtLong = ms => { const p = parts(ms); return `${p.d} de ${MESES[p.m]}`; };
  const fmtFull = ms => { const p = parts(ms); return `${p.d} de ${MESES[p.m]} de ${p.y}`; };
  const fmtShort = ms => { const p = parts(ms); return `${p.d} ${MESES_C[p.m]}`; };
  const isoToMs = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d, -C.zona, 0, 0); };
  function split(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
  }
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const toast$ = { t: null };
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast$.t); toast$.t = setTimeout(() => t.classList.remove("show"), 3200); }

  /* ── Estado guardado ── */
  const store = {
    get(k, f) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  let opened = store.get("dz12_opened", []);
  let authed = false;
  try { authed = sessionStorage.getItem("dz12_ok") === "1"; } catch (e) {}

  /* ── Intro: clase de entrada ── */
  document.body.classList.add("intro");

  /* ── Portada: fotos de nosotros ── */
  const hero = document.querySelector(".cartas-hero");
  const strip = document.createElement("div");
  strip.className = "pol-strip";
  strip.setAttribute("aria-hidden", "true");
  (C.fotosPagina || []).forEach((src, i) => {
    const f = document.createElement("figure");
    f.className = "pol";
    f.style.setProperty("--r", ((i % 2 ? 1 : -1) * (2 + (i % 3))) + "deg");
    f.style.setProperty("--i", i);
    f.innerHTML = `<img src="${src}" alt="" loading="lazy">`;
    f.querySelector("img").addEventListener("error", () => f.remove());
    strip.appendChild(f);
  });
  hero.querySelector(".cartas-sub").after(strip);

  /* ── Caja del PDF y botón de la sorpresa de Reyes ── */
  const extra = document.createElement("div");
  extra.className = "pdf-box";
  extra.innerHTML = `<button type="button" class="btn-solid" id="finalBtn">Ver la sorpresa de Reyes 👑</button>
    <button type="button" class="btn-ghost" id="pdfBtn" disabled>Descargar nuestro PDF 📄</button>
    <small id="pdfNote"></small>`;
  $("nextBox").after(extra);

  /* ── Tarjetas ── */
  const grid = $("cartasGrid");
  const cards = [];
  C.cartas.forEach((c, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "cc locked";
    b.style.setProperty("--i", i);
    const foto = c.fotos && c.fotos[0];
    b.innerHTML = `<span class="cc-num">CARTA ${pad(i + 1)}</span>
      ${foto ? `<img class="cc-photo" src="${foto}" alt="" loading="lazy">` : ""}
      <div class="env"><span class="seal">🔒</span><div class="env-letter"></div></div>
      <span class="cc-date">${fmtShort(unlockAt(i))}</span>
      <span class="cc-title">Carta sorpresa 💌</span>
      <span class="cc-status"></span><span class="cc-timer"></span>`;
    const ph = b.querySelector(".cc-photo");
    if (ph) ph.addEventListener("error", () => ph.remove());
    b.addEventListener("click", () => tryOpen(i));
    grid.appendChild(b);
    cards.push({ el: b, seal: b.querySelector(".seal"), title: b.querySelector(".cc-title"), status: b.querySelector(".cc-status"), timer: b.querySelector(".cc-timer"), state: "" });
  });

  function tick() {
    const t = now();
    cards.forEach((k, i) => {
      const at = unlockAt(i), isOpen = opened.includes(i);
      if (t >= at) {
        const st = isOpen ? "open" : "ready";
        if (k.state !== st) {
          k.state = st;
          k.el.classList.remove("locked"); k.el.classList.toggle("ready", !isOpen); k.el.classList.toggle("is-open", isOpen);
          k.seal.textContent = "♥"; k.title.textContent = C.cartas[i].titulo;
          k.timer.textContent = "";
          k.status.textContent = isOpen ? "Abierta ♡ · léela otra vez" : "¡Ya puedes abrirla! 💌";
        }
      } else {
        const diff = dayNum(at) - dayNum(t);
        const left = split(at - t);
        k.state = "locked";
        k.status.textContent = diff <= 0 ? "Se revela hoy" : diff === 1 ? "Se revela mañana" : `Se revela el ${fmtLong(at)}`;
        k.timer.textContent = (left.d > 0 ? left.d + "d " : "") + `${pad(left.h)}:${pad(left.m)}:${pad(left.s)}`;
      }
    });
    // contador grande
    const box = $("nextBox");
    const nextI = cards.findIndex((_, i) => now() < unlockAt(i));
    // El botón de Reyes aparece desde el día de la última carta
    const finOk = now() >= unlockAt(N - 1);
    $("finalBtn").disabled = !finOk;
    $("finalBtn").title = finOk ? "" : `Se habilita el ${fmtLong(unlockAt(N - 1))}`;
    if (isFinal()) {
      box.classList.add("all-done");
      $("nextLabel").textContent = "¡Llegaron los Reyes! 👑 Tu última sorpresa te espera";
    } else if (nextI === -1) {
      box.classList.add("all-done");
      $("nextLabel").textContent = "Ya están todas tus cartas ♡ Te falta la de Reyes 👑";
    } else {
      box.classList.remove("all-done");
      const l = split(unlockAt(nextI) - t);
      $("nextLabel").textContent = nextI === 0 ? "La primera carta se revela en" : `La carta ${nextI + 1} se revela en`;
      $("nxD").textContent = pad(l.d); $("nxH").textContent = pad(l.h); $("nxM").textContent = pad(l.m); $("nxS").textContent = pad(l.s);
    }
    // PDF: se habilita el último día
    const pb = $("pdfBtn");
    pb.disabled = !isFinal();
    $("pdfNote").textContent = isFinal() ? "Te pedirá el código secreto ♡" : `Se habilita el ${fmtLong(finalAt)} a medianoche ♡`;
  }
  tick(); setInterval(tick, 1000);

  /* ── Luces ── */
  const lights = document.querySelector(".lights");
  if (lights) for (let i = 0; i < 22; i++) lights.appendChild(document.createElement("i"));

  /* ── Código ── */
  const cyrb53 = (str, seed = 0) => { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909); return 4294967296 * (2097151 & h2) + (h1 >>> 0); };
  const codeOk = v => cyrb53("dz12:" + v.trim()) === C.codigoHash;
  let gateCb = null, lastFocus = null;

  // Pide el código; cb se ejecuta si es correcto
  function askCode(cb, msg) {
    gateCb = cb; lastFocus = document.activeElement;
    const p = $("gateCard").querySelector("p"); if (p) p.textContent = msg || "Escribe el código para abrir tu carta ♡";
    $("gateBtn").textContent = msg ? "Continuar" : "Abrir carta";
    $("gate").hidden = false; $("gateError").hidden = true; $("gateInput").value = "";
    setTimeout(() => $("gateInput").focus(), 60);
  }
  function hideGate() { $("gate").hidden = true; gateCb = null; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function submitGate() {
    const v = $("gateInput").value;
    if (codeOk(v)) {
      authed = true; try { sessionStorage.setItem("dz12_ok", "1"); sessionStorage.setItem("dz12_code", v.trim()); } catch (e) {}
      $("gate").hidden = true;
      const cb = gateCb; gateCb = null; if (cb) cb();
    } else {
      $("gateError").hidden = false;
      const g = $("gateCard"); g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake");
      $("gateInput").select();
    }
  }
  $("gateBtn").addEventListener("click", submitGate);
  $("gateInput").addEventListener("keydown", e => { if (e.key === "Enter") submitGate(); });
  $("gateClose").addEventListener("click", hideGate);
  $("gate").addEventListener("click", e => { if (e.target.id === "gate") hideGate(); });

  function tryOpen(i) {
    if (now() < unlockAt(i)) {
      const k = cards[i].el; k.classList.remove("shake"); void k.offsetWidth; k.classList.add("shake");
      toast(`Esta carta se revela el ${fmtLong(unlockAt(i))} a las ${C.primera.hora}:00 ♡`);
      return;
    }
    lastFocus = cards[i].el;
    if (authed) return openLetter(i);
    askCode(() => openLetter(i));
  }

  /* ── Lector ── */
  const reader = $("reader");
  let revealTimer;

  function openLetter(i) {
    if (now() < unlockAt(i)) return;
    if (i === N - 1 && !reduce) return fin.playIntro(() => openLetterText(i));
    openLetterText(i);
  }
  function openLetterText(i) {
    const c = C.cartas[i];
    const paper = $("paper");
    let delay = .35;
    const dly = () => `style="animation-delay:${(delay += .45).toFixed(2)}s"`;
    let html = `<div class="p-top">♡ &nbsp; CARTA ${pad(i + 1)} DE ${N} &nbsp; ♡</div><h2>${esc(c.titulo)}</h2><div class="p-body">`;
    if (c.saludo) html += `<p class="dear" ${dly()}>${esc(c.saludo)}</p>`;
    c.parrafos.forEach(p => html += `<p ${dly()}>${esc(p)}</p>`);
    if (c.firma) html += `<p class="signature" ${dly()}>${esc(c.firma)}</p>`;
    html += `</div>`;
    const fotos = c.fotos || [1, 2, 3, 4].map(n => `fotos/cartas/carta-${pad(i + 1)}/foto-${n}.jpg`);
    html += `<div class="polaroids" id="pol">` + fotos.map(src => `<button type="button" data-src="${src}" hidden ${dly()}><img src="${src}" alt="Foto de la carta ${i + 1}"></button>`).join("") + `</div>`;
    if (i === 0) html += pledgeHTML();
    html += `<div class="p-foot">D &amp; Y · ${fmtLong(unlockAt(i))} · Damatzel ♡</div>`;
    paper.innerHTML = html;
    paper.querySelectorAll(".polaroids button").forEach(b => {
      const im = b.querySelector("img");
      im.addEventListener("load", () => { b.hidden = false; });
      im.addEventListener("error", () => b.remove());
      b.addEventListener("click", () => { const z = $("zoom"); z.querySelector("img").src = b.dataset.src; z.hidden = false; });
    });
    if (i === 0) mountPledge(paper.querySelector("[data-pledge]"), "dz12_compromiso", C.compromiso);
    snowBurst();
    reader.hidden = false; reader.scrollTop = 0; document.body.classList.add("no-scroll");
    $("envStage").hidden = false; $("paperWrap").hidden = true;
    $("readerClose").focus();
    clearTimeout(revealTimer);
    revealTimer = setTimeout(() => {
      $("envStage").hidden = true; $("paperWrap").hidden = false; reader.scrollTop = 0;
      if (!opened.includes(i)) { opened.push(i); store.set("dz12_opened", opened); tick(); }
    }, reduce ? 300 : 2600);
  }
  function closeLetter() {
    clearTimeout(revealTimer);
    reader.hidden = true; document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    tick();
  }
  $("readerClose").addEventListener("click", closeLetter);
  $("zoom").addEventListener("click", () => { $("zoom").hidden = true; });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!$("zoom").hidden) $("zoom").hidden = true;
    else if (!$("gate").hidden) hideGate();
    else if (fin.isOpen()) fin.close();
    else if (!reader.hidden) closeLetter();
  });

  function snowBurst() {
    const box = reader.querySelector(".reader-snow"); box.innerHTML = "";
    if (reduce) return;
    const sym = ["❄", "❅", "✦", "✧", "♡"];
    for (let i = 0; i < 38; i++) {
      const s = document.createElement("span");
      s.textContent = sym[i % sym.length];
      s.style.left = Math.random() * 100 + "%";
      s.style.fontSize = 10 + Math.random() * 16 + "px";
      s.style.animationDuration = 7 + Math.random() * 9 + "s";
      s.style.animationDelay = -Math.random() * 12 + "s";
      s.style.setProperty("--dx", (Math.random() * 80 - 40) + "px");
      if (i % 5 === 4) s.style.color = "#f3d98b";
      box.appendChild(s);
    }
  }

  /* ── Nieve de fondo ── */
  (() => {
    const cv = $("snow"), cx = cv.getContext("2d"); if (!cx || reduce) return;
    let W, H, flakes = [];
    const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
    size(); addEventListener("resize", size);
    const n = innerWidth < 600 ? 45 : 90;
    for (let i = 0; i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.6 + .8, v: Math.random() * .9 + .35, a: Math.random() * Math.PI * 2 });
    (function loop() {
      cx.clearRect(0, 0, W, H); cx.fillStyle = "rgba(255,255,255,.8)";
      flakes.forEach(f => { f.y += f.v; f.a += .01; f.x += Math.sin(f.a) * .5; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill(); });
      requestAnimationFrame(loop);
    })();
  })();

  /* ── Firma a mano (canvas) ── */
  // Crea un recuadro para firmar dentro de host. Devuelve la API de la firma.
  function sigPad(host, ink) {
    host.classList.add("sigpad");
    host.innerHTML = `<canvas class="sig-canvas" aria-label="Zona para firmar"></canvas><div class="sig-line"></div>
      <div class="sig-bar"><span>✕ FIRMA AQUÍ CON EL DEDO</span><button type="button" class="sig-clear">BORRAR</button></div>`;
    const cv = host.querySelector("canvas"), cx = cv.getContext("2d");
    let drawing = false, dirty = false, last = null, ready = false;
    // Ajusta el canvas a su tamaño visible (se hace al primer toque, cuando ya se ve)
    const setup = () => {
      const r = cv.getBoundingClientRect(); if (!r.width) return false;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.lineWidth = 2.8; cx.lineCap = "round"; cx.lineJoin = "round";
      cx.strokeStyle = ink || "#6b0f1a";
      ready = true;
      return true;
    };
    const ensure = () => { if (!ready) setup(); };
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.style.touchAction = "none";
    cv.addEventListener("pointerdown", e => { ensure(); drawing = true; last = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
    cv.addEventListener("pointermove", e => {
      if (!drawing) return;
      const p = pos(e); cx.beginPath(); cx.moveTo(last.x, last.y); cx.lineTo(p.x, p.y); cx.stroke();
      last = p; dirty = true; host.classList.add("has-ink");
    });
    const end = () => { drawing = false; };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    const clear = () => {
      cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.restore();
      dirty = false; host.classList.remove("has-ink");
    };
    host.querySelector(".sig-clear").addEventListener("click", clear);
    addEventListener("resize", () => { if (!dirty) ready = false; });
    // Imagen con fondo blanco, lista para guardar o dibujar en el PDF
    const png = () => {
      const out = document.createElement("canvas");
      out.width = cv.width; out.height = cv.height;
      const o = out.getContext("2d"); o.fillStyle = "#ffffff"; o.fillRect(0, 0, out.width, out.height);
      o.drawImage(cv, 0, 0);
      return { data: out.toDataURL("image/png"), ratio: out.height / Math.max(1, out.width) };
    };
    return { isEmpty: () => !dirty, clear, png };
  }

  // Guarda la firma como imagen en la carpeta "firmas" del repositorio (automático, sin descargar)
  async function guardarFirma(nombre, dataUrl) {
    let code = ""; try { code = sessionStorage.getItem("dz12_code") || ""; } catch (e) {}
    try {
      const r = await fetch("/api/firma", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Dz-Code": code },
        body: JSON.stringify({ nombre, png: dataUrl })
      });
      if (!r.ok) throw new Error("status " + r.status);
      toast("Firma guardada en la carpeta firmas ♡");
      return true;
    } catch (e) {
      toast("No pude guardar la firma en la carpeta. Se quedó guardada aquí.");
      return false;
    }
  }
  function downloadURL(url, name) {
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ── Compromiso de la primera carta ── */
  function pledgeHTML() {
    return `<section class="pledge" data-pledge><p class="pledge-text">${esc(C.compromiso)}</p><div class="pledge-slot"></div></section>`;
  }
  function mountPledge(host, key, text) {
    if (!host) return;
    const slot = host.querySelector(".pledge-slot");
    const done = store.get(key, null);
    if (done) {
      slot.innerHTML = `<img class="sig-img" src="${done.png}" alt="Tu firma"><p class="done-line">Firmado ♡ el ${fmtFull(done.fecha)}</p>`;
      return;
    }
    const pad1 = sigPad(slot);
    slot.insertAdjacentHTML("beforeend", `<div class="pledge-actions"><button type="button" class="btn-solid" data-sign>Firmar</button></div>`);
    slot.querySelector("[data-sign]").addEventListener("click", () => {
      if (pad1.isEmpty()) return toast("Primero firma en el recuadro ♡");
      const { data } = pad1.png();
      store.set(key, { png: data, fecha: now() });
      guardarFirma("compromiso-cartas", data);
      mountPledge(host, key, text);
      toast("¡Gracias por comprometerte! ♡");
    });
  }

  /* ── Música (una sola pista para toda la página) ── */
  const Music = (() => {
    let audio = null, ctx = null, master = null, timer = null, step = 0, nextT = 0, on = true, mode = "";
    let waitingGesture = false, mel = 2;
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const chords = [[48, 52, 55, 60], [45, 48, 52, 57], [41, 45, 48, 53], [43, 47, 50, 55]];
    const penta = [72, 74, 76, 79, 81, 84, 88];
    const btns = () => [$("musicBtn"), $("pageMusic")].filter(Boolean);
    function ui() {
      btns().forEach(b => { b.classList.toggle("off", !on); b.setAttribute("aria-label", on ? "Pausar música" : "Activar música"); b.title = C.musicaTitulo || "Música"; });
      const pm = $("pageMusicLabel");
      if (pm) pm.textContent = !on ? "Música en pausa" : mode === "synth" ? "Cajita de música (falta el mp3)" : (C.musicaTitulo || "Música");
    }
    function bell(f, t, dur, vol) {
      [[1, 1], [2, .28], [3.01, .1], [5.4, .04]].forEach(([mul, g]) => {
        const o = ctx.createOscillator(), a = ctx.createGain();
        o.type = "sine"; o.frequency.value = f * mul;
        a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vol * g, t + .006);
        a.gain.exponentialRampToValueAtTime(.0001, t + dur / (mul > 2 ? 2.5 : 1));
        o.connect(a); a.connect(master); o.start(t); o.stop(t + dur + .1);
      });
    }
    function schedule() {
      const eighth = 60 / 74 / 2;
      while (nextT < ctx.currentTime + .5) {
        const bar = Math.floor(step / 8) % 4, k = step % 8, ch = chords[bar];
        if (k === 0) bell(hz(ch[0] - 12), nextT, 3.2, .16);
        const arp = [0, 1, 2, 3, 2, 1, 2, 3][k];
        bell(hz(ch[arp] + 12), nextT, 1.8, .09);
        if (k === 0 || k === 3 || k === 6) {
          mel = Math.max(0, Math.min(penta.length - 1, mel + [-2, -1, 0, 1, 2][Math.floor(Math.random() * 5)]));
          if (Math.random() > .25) bell(hz(penta[mel]), nextT + .01, 2.2, .075);
        }
        nextT += eighth; step++;
      }
    }
    function synth() {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      mode = "synth";
      if (!ctx) {
        ctx = new AC(); master = ctx.createGain(); master.gain.value = .85;
        const conv = ctx.createConvolver(), len = ctx.sampleRate * 2.6, buf = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
        conv.buffer = buf; const wet = ctx.createGain(); wet.gain.value = .45;
        master.connect(ctx.destination); master.connect(conv); conv.connect(wet); wet.connect(ctx.destination);
      }
      ctx.resume().catch(() => {});
      step = 0; nextT = ctx.currentTime + .1;
      clearInterval(timer); timer = setInterval(schedule, 120); schedule();
      ui();
    }
    function listenGesture() {
      if (waitingGesture) return;
      waitingGesture = true;
      const go = () => {
        waitingGesture = false;
        ["pointerdown", "keydown", "touchstart", "scroll"].forEach(ev => removeEventListener(ev, go, true));
        if (on) start();
      };
      ["pointerdown", "keydown", "touchstart", "scroll"].forEach(ev => addEventListener(ev, go, { capture: true, passive: true, once: true }));
      showHint(true);
    }
    function showHint(v) { const h = $("musicHint"); if (h) h.hidden = !v; }
    function startFile() {
      audio = new Audio(C.musicaGeneral);
      audio.loop = true; audio.volume = .6; audio.preload = "auto";
      mode = "file";
      audio.addEventListener("error", () => { audio = null; mode = ""; if (on) synth(); }, { once: true });
      ui();
      const p = audio.play();
      if (p && p.catch) p.catch(err => {
        if (err && err.name === "NotAllowedError") { audio && audio.pause(); listenGesture(); }
      });
    }
    function start() {
      if (!on) return;
      showHint(false);
      if (C.musicaGeneral && !audio && mode !== "synth") return startFile();
      if (audio) { const p = audio.play(); if (p && p.catch) p.catch(() => listenGesture()); return; }
      if (mode === "synth") { synth(); return; }
      synth();
    }
    function stop() {
      if (audio) audio.pause();
      clearInterval(timer); timer = null;
      if (ctx && ctx.state === "running") ctx.suspend();
    }
    return {
      start, stop, ui,
      toggle() {
        on = !on; ui();
        if (on) start(); else { stop(); showHint(false); }
      },
      init() { ui(); start(); }
    };
  })();
  $("musicBtn").addEventListener("click", () => Music.toggle());
  // Botón flotante de la página, con la canción
  const pm = document.createElement("button");
  pm.type = "button"; pm.id = "pageMusic"; pm.className = "page-music";
  pm.innerHTML = `<span class="pm-note">♫</span><span id="pageMusicLabel"></span>`;
  pm.addEventListener("click", () => Music.toggle());
  document.body.appendChild(pm);
  const hint = document.createElement("div");
  hint.id = "musicHint"; hint.className = "music-hint"; hint.hidden = true;
  hint.textContent = "♫ Toca la pantalla para escuchar nuestra canción";
  document.body.appendChild(hint);
  Music.init();

  /* ── Último día: sorpresa de Reyes ── */
  const finEl = document.createElement("div");
  finEl.id = "finale"; finEl.className = "finale"; finEl.hidden = true;
  finEl.setAttribute("role", "dialog"); finEl.setAttribute("aria-modal", "true"); finEl.setAttribute("aria-label", "Sorpresa de Reyes");
  finEl.innerHTML = '<button type="button" class="fin-close" id="finClose" aria-label="Cerrar">×</button><div class="fin-screen" id="finScreen"></div>';
  document.body.appendChild(finEl);
  const fin = (() => {
    const root = $("finale"), box = $("finScreen");
    let idx = 0, k = 0, timers = [], introCb = null, sealFn = null;
    const isOpen = () => !root.hidden;
    const clearT = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const words = n => NUM[n] || String(n);
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const dias = Math.round((finalAt - isoToMs(C.cartaEspecial.escritaEl)) / 86400000);

    const screens = [
      // 0 · sobre con lacre
      () => ({
        html: `<div class="fin-wrap s0 rays">
          <span class="fin-eyebrow">✦ ${F.dia} DE ${MESES[F.mes - 1].toUpperCase()} · 00:00 ✦</span>
          <p class="fin-hand">noche de Reyes.</p>
          <h2 class="fin-h">Los Reyes<em>han llegado</em></h2>
          <span class="fin-crown" aria-hidden="true">👑</span>
          <button type="button" class="fin-env" id="finEnv" aria-label="Romper el lacre"><span class="fin-flap"></span><span class="fin-seal">♥</span></button>
          <p class="fin-lead">Doce noches después, tu última carta. Y dentro, tu último regalo.</p>
          <button type="button" class="fin-btn" data-next>Romper el lacre</button>
        </div>`,
        bind() {
          const go = () => {
            const e = $("finEnv"); if (e) e.classList.add("open");
            later(() => show(1), reduce ? 0 : 900);
          };
          sealFn = go;
          box.querySelector("[data-next]").addEventListener("click", go);
          $("finEnv").addEventListener("click", go);
        }
      }),
      // 1 · recopilación, una a una con su pequeño texto
      () => ({
        html: `<div class="fin-wrap s1">
          <span class="fin-eyebrow">DICIEMBRE · ENERO</span>
          <h2 class="fin-h2">Todo lo que<em>te dije estas Navidades</em></h2>
          <div class="fin-stack" aria-hidden="true">
            <span class="fe fe-a"></span><span class="fe fe-b"></span><span class="fe fe-c"></span>
          </div>
          <div class="fin-cap">
            <span class="fin-num" id="capN"></span>
            <p class="fin-quote" id="capQ" aria-live="polite"></p>
          </div>
          <div class="fin-dots" id="finDots">${C.cartas.map((_, i) => `<i data-d="${i}"></i>`).join("")}</div>
          <div class="fin-row">
            <button type="button" class="fin-ghost" data-prev aria-label="Anterior">‹</button>
            <button type="button" class="fin-btn" data-nextc>Siguiente ›</button>
          </div>
          <button type="button" class="fin-link" data-all>Ver todas ›</button>
        </div>`,
        bind() {
          k = 0;
          const show$ = () => {
            const c = C.cartas[k];
            $("capN").textContent = `CARTA ${pad(k + 1)} · ${fmtShort(unlockAt(k)).toUpperCase()}`;
            $("capQ").textContent = `“${c.titulo}”`;
            box.querySelectorAll("#finDots i").forEach((d, i) => d.classList.toggle("on", i === k));
            box.querySelector("[data-nextc]").textContent = k === N - 1 ? "Seguir ›" : "Siguiente ›";
          };
          show$();
          box.querySelector("[data-prev]").addEventListener("click", () => { k = Math.max(0, k - 1); show$(); });
          box.querySelector("[data-nextc]").addEventListener("click", () => { if (k < N - 1) { k++; show$(); } else show(2); });
          box.querySelector("[data-all]").addEventListener("click", () => show(2));
          if (introCb) {
            // animación previa a la última carta: recorre las 12 cartas solas
            const step = () => { if (k < N - 1) { k++; show$(); later(step, 450); } else later(() => show(2), 900); };
            later(step, 700);
          }
        }
      }),
      // 2 · pila completa, falta una
      () => {
        const slots = N + 1; // las 12 + la que falta
        let pile = "";
        for (let i = 0; i < slots; i++) {
          const col = i % 4, row = Math.floor(i / 4);
          const jx = ((i * 37) % 11) - 5, jy = ((i * 53) % 9) - 4, rot = ((i * 29) % 25) - 12;
          const style = `left:${col * 25 + 3}%;top:${row * 58 + jy * 2}px;--r:${rot}deg;--j:${jx}px;--i:${i}`;
          pile += i < N
            ? `<span class="fe fe-pile" style="${style}"></span>`
            : `<span class="fe-missing" style="${style}">?</span>`;
        }
        return {
          html: `<div class="fin-wrap s2">
            <span class="fin-eyebrow">DICIEMBRE · ENERO</span>
            <h2 class="fin-h2">Todo lo que<em>te dije estas Navidades</em></h2>
            <div class="fin-pile" id="finPile" style="height:${Math.ceil(slots / 4) * 58 + 40}px">${pile}</div>
            <p class="fin-h3"><span>${cap(words(N))} cartas.</span><em>Falta una.</em></p>
            <div class="fin-row">
              <button type="button" class="fin-ghost" data-replay>Verlas caer otra vez</button>
              <button type="button" class="fin-btn" data-go3>Abrir la última ›</button>
            </div>
          </div>`,
          bind() {
            box.querySelector("[data-replay]").addEventListener("click", () => show(2));
            box.querySelector("[data-go3]").addEventListener("click", () => show(3));
            if (introCb) later(() => show(3), 3000);
          }
        };
      },
      // 3 · calendario del 6 de enero
      () => ({
        html: `<div class="fin-wrap s3">
          <span class="fin-eyebrow">✦ DOCE NOCHES DESPUÉS ✦</span>
          <div class="cal">
            <div class="cal-ring" aria-hidden="true"><i></i><i></i></div>
            <div class="cal-body">
              <span class="cal-y">${parts(finalAt).y}</span>
              <span class="cal-d">${F.dia}</span>
              <span class="cal-m">${MESES[F.mes - 1].toUpperCase()}</span>
              <span class="cal-n">👑 Noche de Reyes</span>
            </div>
            <span class="cal-seal" aria-hidden="true">♥</span>
          </div>
          <div class="cal-count"><b>${dias}</b><small>DÍAS CERRADA</small></div>
          <p class="fin-h2 small">Esta carta la escribí <em>el primer día.</em></p>
          <p class="fin-lead">Lleva ${dias} días esperándote.</p>
          <button type="button" class="fin-btn" data-letter>Leer mi carta</button>
        </div>`,
        bind() {
          box.querySelector("[data-letter]").addEventListener("click", () => {
            if (authed) show(4); else askCode(() => show(4));
          });
          if (introCb) later(() => close(), 3000);
        }
      }),
      // 4 · carta especial + renovación
      () => {
        const e = C.cartaEspecial, n = C.nosotros;
        const ps = e.parrafos.map(p => `<p>${esc(p)}</p>`).join("");
        const fotos = (e.fotos || []).map(s => `<img src="${s}" alt="" loading="lazy">`).join("");
        return {
          html: `<div class="fin-letter">
            <div class="paper special">
              <div class="p-top"><span class="sp-pill">✦ CARTA ESPECIAL · NOCHE DE REYES ✦</span></div>
              <p class="p-date">ESCRITA EL ${esc(fmtFull(isoToMs(e.escritaEl)).toUpperCase())}</p>
              <h2>${esc(e.titulo)}</h2>
              <div class="p-body">${ps}</div>
              <p class="signature">${esc(e.firma)}</p>
              <div class="special-fotos">${fotos}</div>
            </div>
            <section class="renew" aria-labelledby="renewTitle">
              <p class="renew-kicker" id="renewTitle">Yo, ${esc(n.ella)}, renuevo con ${esc(n.pareja)}, amarnos por:</p>
              <div class="renew-opts" role="radiogroup" aria-label="Renovación">
                ${C.opcionesRenovar.map((o, i) => `<button type="button" role="radio" class="renew-opt" data-opt="${esc(o)}" aria-checked="${i === 0}">${esc(o)}</button>`).join("")}
              </div>
              <div class="renew-pad" id="renewPad"></div>
              <div class="pledge-actions" id="renewActions">
                <button type="button" class="btn-ghost" id="renewClear">Borrar</button>
                <button type="button" class="btn-solid" id="renewSign">Firmar y sellar</button>
              </div>
              <div class="renew-done" id="renewDone" hidden></div>
              <button type="button" class="fin-link" data-back>← Volver a mis cartas</button>
            </section>
          </div>`,
          bind() {
            const choose = btn => {
              box.querySelectorAll(".renew-opt").forEach(b => b.setAttribute("aria-checked", b === btn ? "true" : "false"));
              box.dataset.opt = btn.dataset.opt;
            };
            box.querySelectorAll(".renew-opt").forEach(b => b.addEventListener("click", () => choose(b)));
            box.dataset.opt = C.opcionesRenovar[0];
            const pad2 = sigPad($("renewPad"), "#5a0f1b");
            $("renewClear").addEventListener("click", () => pad2.clear());
            const prev = store.get("dz12_renovacion", null);
            if (prev) { showRenewDone(prev); }
            $("renewSign").addEventListener("click", async () => {
              if (pad2.isEmpty()) return toast("Primero firma en el recuadro ♡");
              const { data, ratio } = pad2.png();
              const rec = { opcion: box.dataset.opt, png: data, ratio, fecha: now(), ella: n.ella, pareja: n.pareja };
              store.set("dz12_renovacion", rec);
              const slug = rec.opcion.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
              await guardarFirma("renovacion-" + slug, data);
              showRenewDone(rec);
            });
            box.querySelector("[data-back]").addEventListener("click", () => close());
          }
        };
      }
    ];

    function showRenewDone(rec) {
      const d = $("renewDone");
      if (!d) return;
      $("renewActions").hidden = true; $("renewPad").hidden = true;
      d.hidden = false;
      d.innerHTML = `<img class="sig-img" src="${rec.png}" alt="Tu firma"><p class="renew-sealed">Renovado · <b>${esc(rec.opcion)}</b> ♡</p>
        <p class="done-line">Tu firma ya quedó guardada en la carpeta firmas ♡</p>
        <p class="done-line">¿Quieres descargar nuestro PDF?</p>
        <div class="pledge-actions"><button type="button" class="btn-solid" id="renewPdf">Sí, descargar PDF</button></div>`;
      $("renewPdf").addEventListener("click", () => descargarPDF());
    }

    function go(i) {
      clearT();
      const s = screens[i]();
      box.innerHTML = s.html;
      idx = i;
      box.classList.remove("show");
      void box.offsetWidth;
      box.classList.add("show");
      s.bind();
      box.scrollTop = 0;
      // primera pantalla: el sobre se revela solo
      if (i === 0 && !reduce) later(() => { const e = $("finEnv"); if (e && !e.classList.contains("open")) e.classList.add("pulse"); }, 1400);
    }
    function show(i) { go(i); }
    function open(i = 0) {
      root.hidden = false; document.body.classList.add("no-scroll");
      go(i);
      root.scrollTop = 0;
      root.focus && root.focus();
    }
    // Animación previa a la última carta: sobre, lacre, y luego se muestra el texto
    function playIntro(cb) {
      introCb = cb;
      root.hidden = false; document.body.classList.add("no-scroll");
      go(0);
      later(() => { if (sealFn && introCb) sealFn(); }, 2200);
    }
    function close() {
      clearT();
      const cb = introCb; introCb = null;
      root.hidden = true; document.body.classList.remove("no-scroll");
      tick();
      if (cb) cb();
    }
    $("finClose").addEventListener("click", close);
    return { open, close, isOpen, show, playIntro };
  })();

  $("finalBtn").addEventListener("click", () => fin.open(0));


  /* ── PDF: nosotros, la página y nuestras fotos ── */
  function loadJsPDF() {
    return new Promise((res, rej) => {
      if (window.jspdf) return res();
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
      s.onload = () => res(); s.onerror = () => rej(new Error("jspdf"));
      document.head.appendChild(s);
    });
  }
  // Texto apto para el PDF (sin emojis ni símbolos fuera de Latin-1)
  function pdfText(s) {
    return String(s || "")
      .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...")
      .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{FE0F}]/gu, "")
      .replace(/[♡♥✦✧❄❅✨♫]/g, "")
      .replace(/[^\x00-\xFF]/g, "")
      .replace(/\s+/g, " ").trim();
  }
  // Imagen en JPEG; square=true recorta al centro
  function imgData(src, square) {
    return new Promise(res => {
      const im = new Image();
      im.onload = () => {
        try {
          const w0 = im.naturalWidth, h0 = im.naturalHeight;
          const sw = square ? Math.min(w0, h0) : w0, sh = square ? Math.min(w0, h0) : h0;
          const sx = square ? (w0 - sw) / 2 : 0, sy = square ? (h0 - sh) / 2 : 0;
          const k = Math.min(1, 800 / Math.max(sw, sh));
          const cv = document.createElement("canvas");
          cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
          cv.getContext("2d").drawImage(im, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
          res(cv.toDataURL("image/jpeg", .86));
        } catch (e) { res(null); }
      };
      im.onerror = () => res(null);
      im.src = src;
    });
  }
  async function descargarPDF() {
    if (!isFinal()) return toast(`El PDF se habilita el ${fmtLong(finalAt)} ♡`);
    askCode(async () => {
      toast("Preparando nuestro PDF… ♡");
      try { await loadJsPDF(); } catch (e) { return toast("No pude cargar el generador de PDF. Revisa tu conexión."); }
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const W = 210, H = 297, M = 22, CREAM = [246, 239, 230], RED = [122, 16, 32], INK = [59, 37, 66];
      const paint = () => { doc.setFillColor(...CREAM); doc.rect(0, 0, W, H, "F"); };
      const n = C.nosotros;
      let y = 0;
      const newPage = () => { doc.addPage(); paint(); y = 26; };
      const ensure = h => { if (y + h > H - 24) newPage(); };
      const text = (s, size, style, color, align = "left", x = M, maxW = W - 2 * M, lh = 0.5) => {
        doc.setFont("times", style); doc.setFontSize(size); doc.setTextColor(...(color || INK));
        const lines = doc.splitTextToSize(pdfText(s), maxW);
        const lineH = size * 0.3528 * (1 + lh);
        lines.forEach(l => {
          ensure(lineH);
          doc.text(l, align === "center" ? W / 2 : align === "right" ? W - M : x, y, { align });
          y += lineH;
        });
      };

      // Portada: Nosotros
      paint();
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...RED);
      doc.setCharSpace && doc.setCharSpace(1.2);
      doc.text("DOCE NOCHES", W / 2, 34, { align: "center" });
      doc.setCharSpace && doc.setCharSpace(0);
      doc.setFont("times", "italic"); doc.setFontSize(46); doc.setTextColor(...RED);
      doc.text("Nosotros", W / 2, 54, { align: "center" });
      const portada = (C.fotosPagina || []).slice(0, 6);
      const datas = await Promise.all(portada.map(s => imgData(s, true)));
      const cw = 52, ch = 60, gap = 8, x0 = (W - (cw * 2 + gap)) / 2;
      let shown = 0;
      datas.forEach((d, i) => {
        if (!d) return;
        const col = i % 2, row = Math.floor(shown / 2);
        const x = x0 + col * (cw + gap) + (col ? 3 : -2), yy = 62 + row * (ch + 6) + (col ? 2 : 0);
        doc.setFillColor(214, 206, 196); doc.rect(x + 1, yy + 1, cw, ch, "F");
        doc.setFillColor(255, 255, 255); doc.rect(x, yy, cw, ch, "F");
        doc.addImage(d, "JPEG", x + 3.5, yy + 3.5, cw - 7, cw - 7);
        shown++;
      });
      const endPortada = 62 + Math.ceil(shown / 2) * (ch + 6) + 12;
      doc.setFont("times", "italic"); doc.setFontSize(20); doc.setTextColor(...INK);
      const yNames = Math.min(endPortada, 262);
      doc.text(`${pdfText(n.ella)} & ${pdfText(n.pareja)}`, W / 2, yNames, { align: "center" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(...INK);
      doc.text(`desde el ${pdfText(n.inicio)} · del 25 de diciembre al 6 de enero`, W / 2, yNames + 8, { align: "center" });
      doc.setFontSize(8); doc.setTextColor(...RED);
      doc.text("Damatzel", W / 2, H - 12, { align: "center" });

      // Renovación y compromiso
      newPage();
      const ren = store.get("dz12_renovacion", null), comp = store.get("dz12_compromiso", null);
      y = 60;
      text(`Yo, ${n.ella}, renuevo con ${n.pareja} amarnos por:`, 15, "normal", INK, "center");
      y += 6;
      text(ren ? ren.opcion : C.opcionesRenovar[0], 30, "italic", RED, "center");
      y += 10;
      if (ren && ren.png) {
        const sw = 110, sh = Math.min(60, sw * (ren.ratio || .4));
        doc.addImage(ren.png, "PNG", (W - sw) / 2, y, sw, sh);
        y += sh + 4;
      } else { doc.setDrawColor(...INK); doc.line(W / 2 - 55, y + 20, W / 2 + 55, y + 20); y += 26; }
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...INK);
      doc.text(ren ? `Firmado el ${fmtFull(ren.fecha)}` : "Firma pendiente", W / 2, y, { align: "center" });
      y += 26;
      text("Yo, " + n.ella + ", me comprometo a leer cada una de estas cartas.", 12, "italic", INK, "center");
      y += 4;
      if (comp && comp.png) {
        doc.addImage(comp.png, "PNG", (W - 80) / 2, y, 80, 32); y += 36;
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.text(`Firmado el ${fmtFull(comp.fecha)}`, W / 2, y, { align: "center" });
      }

      // Cartas, una por página, con su foto
      for (let i = 0; i < N; i++) {
        const c = C.cartas[i];
        newPage();
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...RED);
        doc.text(`CARTA ${pad(i + 1)} DE ${N} · ${pdfText(fmtFull(unlockAt(i))).toUpperCase()}`, M, 18);
        text(c.titulo, 22, "italic", RED, "left", M, W - 2 * M, .2);
        y += 2;
        if (c.saludo) text(c.saludo, 13, "italic", INK);
        y += 2;
        c.parrafos.forEach(p => { text(p, 12, "normal", INK, "left", M, W - 2 * M, .45); y += 2; });
        if (c.firma) { y += 2; text(c.firma, 13, "italic", INK, "right"); }
        const fotos = (c.fotos || []).slice(0, 2);
        const ds = await Promise.all(fotos.map(s => imgData(s, true)));
        const valid = ds.filter(Boolean);
        if (valid.length) {
          ensure(70);
          y += 6;
          valid.forEach((d, j) => {
            const x = M + j * 84;
            doc.setFillColor(214, 206, 196); doc.rect(x + 1, y + 1, 76, 62, "F");
            doc.setFillColor(255, 255, 255); doc.rect(x, y, 76, 62, "F");
            doc.addImage(d, "JPEG", x + 4, y + 4, 68, 54);
          });
          y += 66;
        }
      }

      // Carta especial
      newPage();
      const e = C.cartaEspecial;
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...RED);
      doc.text("CARTA ESPECIAL · NOCHE DE REYES", M, 18);
      doc.text(`ESCRITA EL ${pdfText(fmtFull(isoToMs(e.escritaEl))).toUpperCase()}`, M, 24);
      y = 36;
      text(e.titulo, 22, "italic", RED, "left", M, W - 2 * M, .2);
      y += 2;
      e.parrafos.forEach(p => { text(p, 12, "normal", INK, "left", M, W - 2 * M, .45); y += 2; });
      text(e.firma, 13, "italic", INK, "right");

      doc.save("Nosotros-Doce-Noches.pdf");
      toast("Tu PDF ya se descargó ♡");
    }, "Escribe el código para descargar el PDF ♡");
  }
  $("pdfBtn").addEventListener("click", () => descargarPDF());
})();
