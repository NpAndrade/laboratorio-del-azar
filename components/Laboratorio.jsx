"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";

/* ============================================================
   EL LABORATORIO DEL AZAR — Probabilidad y Estadística
   Cuaderno interactivo de probabilidad y estadística para 6º de primaria.
   Patrón de cada actividad: predigo -> compruebo -> entiendo
   ============================================================ */

const C = {
  ink: "#20294A",
  paper: "#EEF2F8",
  card: "#FFFFFF",
  muted: "#5B6788",
  violet: "#6C4DF6",
  violetSoft: "#ECE9FF",
  red: "#F2545B",
  blue: "#2E8BE6",
  green: "#17B890",
  gold: "#F6B73C",
  line: "rgba(32,41,74,0.10)",
};

const COLORMAP = { rojo: C.red, azul: C.blue, verde: C.green, amarillo: C.gold };
const COLORNAME = { rojo: "rojo", azul: "azul", verde: "verde", amarillo: "amarillo" };

/* ---------- utilidades ---------- */
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
function frac(n, d) {
  if (d === 0) return "—";
  if (n === 0) return "0";
  const g = gcd(n, d);
  const nn = n / g, dd = d / g;
  return dd === 1 ? `${nn}` : `${nn}/${dd}`;
}
const dec = (x) => String(x).replace(".", ",");
const pct = (x) => `${dec(Math.round(x * 1000) / 10)}%`;
const polar = (cx, cy, r, deg) => {
  const a = (deg - 90) * (Math.PI / 180);
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
function arcPath(cx, cy, r, a0, a1) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

/* ---------- componentes base ---------- */
function Btn({ children, onClick, color = C.violet, variant = "solid", active, disabled, style, className }) {
  const base = {
    fontFamily: "var(--font-body), sans-serif",
    fontWeight: 800,
    fontSize: 15,
    border: "2px solid " + color,
    borderRadius: 14,
    padding: "9px 16px",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.45 : 1,
    transition: "transform .12s ease, background .15s ease, box-shadow .15s ease",
    lineHeight: 1.1,
  };
  const solid = { ...base, background: color, color: "#fff", boxShadow: active ? "0 0 0 4px " + color + "33" : "none" };
  const soft = { ...base, background: active ? color : color + "1A", color: active ? "#fff" : color };
  const ghost = { ...base, background: "transparent", color };
  const s = variant === "soft" ? soft : variant === "ghost" ? ghost : solid;
  return (
    <button className={className} onClick={disabled ? undefined : onClick} style={{ ...s, ...style }}
      onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.96)")}
      onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}>
      {children}
    </button>
  );
}

function Card({ children, style, accent }) {
  return (
    <div style={{
      background: C.card, borderRadius: 22, padding: 22,
      border: "1px solid " + C.line,
      boxShadow: "0 10px 30px -18px rgba(32,41,74,0.35)",
      borderTop: accent ? "5px solid " + accent : "1px solid " + C.line,
      ...style,
    }}>{children}</div>
  );
}

function Takeaway({ children }) {
  return (
    <div style={{
      marginTop: 18, background: "linear-gradient(180deg,#FFF8E8,#FFF3D6)",
      border: "1px dashed " + C.gold, borderRadius: 16, padding: "14px 16px",
      display: "flex", gap: 12, alignItems: "flex-start",
    }}>
      <span style={{ fontSize: 22, lineHeight: 1 }}>💡</span>
      <div style={{ fontSize: 15, color: C.ink, fontWeight: 600 }}>{children}</div>
    </div>
  );
}

/* ---------- LA RECTA DEL AZAR (elemento firma, recurrente) ---------- */
function ProbMeter({ markers = [], height = 64, showHalf = true }) {
  return (
    <div style={{ width: "100%" }}>
      <div style={{ position: "relative", height, marginTop: 26, marginBottom: 6 }}>
        <div style={{
          position: "absolute", top: height / 2 - 7, left: 0, right: 0, height: 14,
          borderRadius: 999,
          background: "linear-gradient(90deg," + C.red + "," + C.gold + "," + C.green + ")",
          boxShadow: "inset 0 1px 3px rgba(0,0,0,0.18)",
        }} />
        {[0, 0.5, 1].map((t) => (showHalf || t !== 0.5) && (
          <div key={t} style={{ position: "absolute", left: `${t * 100}%`, top: height / 2 - 13, transform: "translateX(-50%)" }}>
            <div style={{ width: 2, height: 26, background: C.ink, opacity: 0.35, margin: "0 auto" }} />
          </div>
        ))}
        {markers.map((m, i) => {
          const pos = Math.min(1, Math.max(0, m.value));
          const below = i % 2 === 1;
          // Flecha y etiqueta van desacopladas: la flecha siempre centrada en su
          // valor, y la etiqueta anclada hacia dentro en los extremos para que su
          // caja no desborde el viewport en móvil (evita scroll horizontal).
          const atStart = pos <= 0.12, atEnd = pos >= 0.88;
          const labelPos = atEnd
            ? { right: `${(1 - pos) * 100}%`, textAlign: "right" }
            : atStart
            ? { left: `${pos * 100}%`, textAlign: "left" }
            : { left: `${pos * 100}%`, transform: "translateX(-50%)", textAlign: "center" };
          return [
            <div key={`a${i}`} style={{
              position: "absolute", left: `${pos * 100}%`, transform: "translateX(-50%)",
              top: below ? height / 2 + 8 : height / 2 - 19,
              width: 0, height: 0,
              borderLeft: "7px solid transparent", borderRight: "7px solid transparent",
              [below ? "borderBottom" : "borderTop"]: "11px solid " + m.color,
              transition: "left .6s cubic-bezier(.22,1,.36,1)",
            }} />,
            <div key={`l${i}`} className="az-mono" style={{
              position: "absolute", whiteSpace: "nowrap",
              fontSize: 12, fontWeight: 700, color: m.color,
              top: below ? height / 2 + 21 : -22,
              transition: "left .6s cubic-bezier(.22,1,.36,1), right .6s cubic-bezier(.22,1,.36,1)",
              ...labelPos,
            }}>{m.label}</div>,
          ];
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: C.muted, fontWeight: 700 }}>
        <span>0 · imposible</span>{showHalf && <span>½ · igual de probable</span>}<span>seguro · 1</span>
      </div>
    </div>
  );
}

/* ============================================================
   LECCIÓN 1A — ¿Azar o seguro?
   ============================================================ */
const SITUACIONES = [
  { t: "Sueltas una pelota y cae al suelo.", azar: false, why: "La gravedad siempre la hace caer." },
  { t: "Tiras un dado y sale un 4.", azar: true, why: "Puede salir cualquier número del 1 al 6." },
  { t: "Después del lunes viene el martes.", azar: false, why: "El orden de los días no cambia." },
  { t: "Sacas una carta de la baraja sin mirar.", azar: true, why: "No sabes cuál vas a coger." },
  { t: "El hielo se derrite si lo calientas.", azar: false, why: "Siempre ocurre con el calor." },
  { t: "Giras una ruleta y se para en el rojo.", azar: true, why: "Depende de dónde pare la flecha." },
  { t: "En el sorteo de la clase sale tu nombre.", azar: true, why: "Puede salir cualquier nombre: depende de la suerte." },
  { t: "El agua hierve si la calientas mucho.", azar: false, why: "Pasa siempre a la misma temperatura." },
];

function AzarSeguro() {
  const [ans, setAns] = useState({});
  const [checked, setChecked] = useState(false);
  const correct = SITUACIONES.filter((s, i) => (ans[i] === "azar") === s.azar && ans[i] != null).length;
  const allDone = Object.keys(ans).length === SITUACIONES.length;
  return (
    <Card accent={C.violet}>
      <h3 className="az-display" style={hStyle}>¿Se sabe seguro o depende del azar?</h3>
      <p style={pStyle}>Lee cada situación y decide. <b>Predice tú primero</b>; luego pulsa <i>Comprobar</i>.</p>
      <div style={{ display: "grid", gap: 10 }}>
        {SITUACIONES.map((s, i) => {
          const sel = ans[i];
          const ok = checked && sel != null && (sel === "azar") === s.azar;
          const bad = checked && sel != null && (sel === "azar") !== s.azar;
          return (
            <div key={i} style={{
              display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between",
              padding: "10px 12px", borderRadius: 14,
              background: ok ? "#E9FBF4" : bad ? "#FDECEC" : C.paper,
              border: "1px solid " + (ok ? C.green : bad ? C.red : C.line),
            }}>
              <div style={{ fontWeight: 700, color: C.ink, flex: "1 1 220px" }}>
                {s.t}{checked && sel != null && <span style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.muted, marginTop: 2 }}>{ok ? "✓ " : "✗ "}{s.why}</span>}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn variant="soft" color={C.gold} active={sel === "seguro"} onClick={() => { setAns({ ...ans, [i]: "seguro" }); setChecked(false); }}>Seguro</Btn>
                <Btn variant="soft" color={C.violet} active={sel === "azar"} onClick={() => { setAns({ ...ans, [i]: "azar" }); setChecked(false); }}>Azar</Btn>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 14, flexWrap: "wrap" }}>
        <Btn color={C.green} onClick={() => setChecked(true)} disabled={!allDone}>Comprobar</Btn>
        <Btn variant="ghost" color={C.muted} onClick={() => { setAns({}); setChecked(false); }}>Empezar de nuevo</Btn>
        {checked && <span className="az-display" style={{ fontSize: 18, color: C.ink }}>Aciertos: {correct} / {SITUACIONES.length}</span>}
      </div>
      <Takeaway>Todo el tema empieza aquí: la probabilidad solo tiene sentido cuando <b>no podemos saber seguro</b> qué pasará. Eso es el <b>azar</b>.</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 1B — ¿Qué es más probable? (sin números aún)
   ============================================================ */
function Marble({ color, s = 22 }) {
  return <span style={{ display: "inline-block", width: s, height: s, borderRadius: "50%", margin: 2,
    background: `radial-gradient(circle at 32% 30%, #fff8, ${color})`,
    boxShadow: "inset 0 -3px 5px rgba(0,0,0,0.2)" }} />;
}

function BolsaComparador() {
  const [bag, setBag] = useState({ azul: 5, rojo: 3, verde: 2 });
  const [guess, setGuess] = useState(null);
  const keys = ["azul", "rojo", "verde"];
  const total = keys.reduce((a, k) => a + bag[k], 0);
  const maxV = Math.max(...keys.map((k) => bag[k]));
  const tops = keys.filter((k) => bag[k] === maxV && bag[k] > 0);
  const set = (k, d) => { setBag((b) => ({ ...b, [k]: Math.max(0, Math.min(9, b[k] + d)) })); setGuess(null); };
  const cmp = (a, b) => bag[a] > bag[b] ? "más" : bag[a] < bag[b] ? "menos" : "igual de";
  return (
    <Card accent={C.blue}>
      <h3 className="az-display" style={hStyle}>¿Qué canica es más fácil de sacar?</h3>
      <p style={pStyle}>Cambia cuántas canicas hay de cada color. <b>Sin usar fracciones todavía</b>: aquí solo comparamos «más fácil / menos fácil».</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center" }}>
        <div style={{ flex: "1 1 260px", minWidth: "min(240px, 100%)", background: "linear-gradient(180deg,#F7FAFE,#EAF1FA)",
          border: "1px solid " + C.line, borderRadius: 18, padding: 14, minHeight: 120, alignContent: "center",
          display: "flex", flexWrap: "wrap", justifyContent: "center" }}>
          {total === 0 ? <span style={{ color: C.muted, fontWeight: 700 }}>La bolsa está vacía</span> :
            keys.flatMap((k) => Array.from({ length: bag[k] }).map((_, i) => <Marble key={k + i} color={COLORMAP[k]} />))}
        </div>
        <div style={{ flex: "1 1 200px" }}>
          {keys.map((k) => (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <Marble color={COLORMAP[k]} s={18} />
              <span style={{ width: 56, fontWeight: 800, color: COLORMAP[k], textTransform: "capitalize" }}>{k}</span>
              <Btn variant="soft" color={C.ink} className="az-tap" onClick={() => set(k, -1)} style={{ padding: "6px 14px", position: "relative" }}>−</Btn>
              <span className="az-mono" style={{ width: 22, textAlign: "center", fontWeight: 700 }}>{bag[k]}</span>
              <Btn variant="soft" color={C.ink} className="az-tap" onClick={() => set(k, +1)} style={{ padding: "6px 14px", position: "relative" }}>+</Btn>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 14, padding: 12, background: C.paper, borderRadius: 14, border: "1px solid " + C.line }}>
        <div style={{ fontWeight: 700, color: C.ink, marginBottom: 6 }}>Predice: ¿cuál crees que es lo más probable?</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {keys.map((k) => <Btn key={k} variant="soft" color={COLORMAP[k]} active={guess === k} onClick={() => setGuess(k)}>{k}</Btn>)}
        </div>
        {guess && total > 0 && (
          <div style={{ marginTop: 10, fontWeight: 700, color: tops.includes(guess) ? C.green : C.red }}>
            {tops.length > 1 && tops.includes(guess)
              ? `¡Bien visto! Hay empate: ${tops.join(" y ")} son igual de probables (los que más hay).`
              : tops.includes(guess)
                ? `¡Correcto! El ${guess} es lo más probable porque es del que más canicas hay.`
                : `Casi: lo más probable es el ${tops.join(" o el ")}, porque hay más canicas de ese color.`}
          </div>
        )}
      </div>

      {total > 0 && (
        <div style={{ marginTop: 12, fontSize: 15, color: C.ink, lineHeight: 1.8 }}>
          <div>Sacar <b style={{ color: C.blue }}>azul</b> es <b>{cmp("azul", "rojo")} probable</b> que sacar <b style={{ color: C.red }}>rojo</b>.</div>
          <div>Sacar <b style={{ color: C.green }}>verde</b> es <b>{cmp("verde", "azul")} probable</b> que sacar <b style={{ color: C.blue }}>azul</b>.</div>
        </div>
      )}
      <Takeaway>Un resultado es <b>más probable</b> que otro si es <b>más fácil que ocurra</b>. Aquí, cuantas más canicas de un color, más fácil sacarlo.</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 2A — Mide la probabilidad (regla de Laplace, dado)
   ============================================================ */
const DICE = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
function LaplaceDado() {
  const [sel, setSel] = useState([5]); // caras favorables (1..6)
  const [isSeven, setIsSeven] = useState(false);
  const fav = isSeven ? 0 : sel.length;
  const toggle = (n) => { setIsSeven(false); setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n])); };
  const preset = (arr) => { setIsSeven(false); setSel(arr); };
  return (
    <Card accent={C.red}>
      <h3 className="az-display" style={hStyle}>Mide la probabilidad con una fracción</h3>
      <p style={pStyle}>Probabilidad = <b>casos favorables ÷ casos posibles</b>. Pulsa las caras que cumplen lo que buscas (el <b>suceso</b>) y mira la fracción.</p>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", margin: "8px 0 14px" }}>
        {DICE.map((d, i) => {
          const n = i + 1, on = !isSeven && sel.includes(n);
          return (
            <button key={n} onClick={() => toggle(n)} style={{
              fontSize: 46, lineHeight: 1, width: 70, height: 70, borderRadius: 16, cursor: "pointer",
              border: "3px solid " + (on ? C.red : C.line),
              background: on ? "#FDECEC" : "#fff", color: on ? C.red : C.ink,
              boxShadow: on ? "0 0 0 4px " + C.red + "22" : "none", transition: "all .15s",
            }}>{d}</button>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", marginBottom: 14 }}>
        <Btn variant="soft" color={C.violet} onClick={() => preset([5])}>Sacar un 5</Btn>
        <Btn variant="soft" color={C.violet} onClick={() => preset([5, 6])}>Más de 4</Btn>
        <Btn variant="soft" color={C.violet} onClick={() => preset([2, 4, 6])}>Número par</Btn>
        <Btn variant="soft" color={C.violet} onClick={() => preset([1, 2])}>Menor que 3</Btn>
        <Btn variant="soft" color={C.violet} onClick={() => { setIsSeven(true); setSel([]); }}>Sacar un 7</Btn>
        <Btn variant="soft" color={C.violet} onClick={() => preset([1, 2, 3, 4, 5, 6])}>Del 1 al 6</Btn>
      </div>

      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div className="az-mono" style={{ fontSize: 40, fontWeight: 700, color: C.red, lineHeight: 1 }}>
            <span>{fav}</span><div style={{ borderTop: "3px solid " + C.ink, margin: "4px auto", width: 40 }} /><span>6</span>
          </div>
          <div style={{ fontSize: 12, color: C.muted, fontWeight: 700, marginTop: 4 }}>favorables ÷ posibles</div>
        </div>
        <div className="az-mono" style={{ fontSize: 22, color: C.ink }}>
          = {frac(fav, 6)} = {pct(fav / 6)}
          {isSeven && <div style={{ fontSize: 14, color: C.red, fontWeight: 700 }}>El 7 no está en el dado → imposible</div>}
          {fav === 6 && <div style={{ fontSize: 14, color: C.green, fontWeight: 700 }}>Siempre se cumple → suceso seguro</div>}
        </div>
      </div>

      <ProbMeter markers={[{ value: fav / 6, color: C.red, label: "este suceso" }]} />
      <div style={{ fontSize: 13, color: C.muted, fontWeight: 700, marginTop: 8 }}>
        ⚠️ Contar casos funciona <b>porque el dado es justo</b>: las 6 caras pesan igual (son equiprobables).
      </div>
      <Takeaway>La probabilidad nunca pasa de <b>1</b> ni baja de <b>0</b>: los casos favorables nunca pueden ser más que los posibles.</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 2B — La ruleta tramposa (el área manda, no el nº de sectores)
   ============================================================ */
const RULETAS = {
  Equilibrada: [{ key: "rojo", deg: 120 }, { key: "azul", deg: 120 }, { key: "verde", deg: 120 }],
  "Roja manda": [{ key: "rojo", deg: 200 }, { key: "azul", deg: 80 }, { key: "verde", deg: 80 }],
  Tramposa: [
    { key: "rojo", deg: 180 }, { key: "azul", deg: 30 }, { key: "verde", deg: 45 },
    { key: "azul", deg: 30 }, { key: "verde", deg: 45 }, { key: "azul", deg: 30 },
  ],
};
function RuletaTramposa() {
  const [name, setName] = useState("Tramposa");
  const slices = RULETAS[name];
  const [rot, setRot] = useState(0);
  const [counts, setCounts] = useState({ rojo: 0, azul: 0, verde: 0 });
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const reset = (n) => { setName(n); setCounts({ rojo: 0, azul: 0, verde: 0 }); setRot(0); };

  const area = useMemo(() => {
    const a = { rojo: 0, azul: 0, verde: 0 }; slices.forEach((s) => (a[s.key] += s.deg)); return a;
  }, [slices]);
  const sectors = useMemo(() => {
    const s = { rojo: 0, azul: 0, verde: 0 }; slices.forEach((x) => (s[x.key] += 1)); return s;
  }, [slices]);

  const pickWeighted = () => {
    const r = Math.random() * 360; let acc = 0, start = 0, chosen = slices[0], cstart = 0;
    for (const s of slices) { if (r < acc + s.deg) { chosen = s; cstart = acc; break; } acc += s.deg; }
    return { key: chosen.key, mid: cstart + Math.random() * chosen.deg };
  };
  const spinOnce = () => {
    const res = pickWeighted();
    setRot((p) => p - (p % 360) + 360 * 4 + res.mid);
    setCounts((c) => ({ ...c, [res.key]: c[res.key] + 1 }));
  };
  const spinMany = (n) => {
    const add = { rojo: 0, azul: 0, verde: 0 }; let last;
    for (let i = 0; i < n; i++) { last = pickWeighted(); add[last.key]++; }
    setCounts((c) => ({ rojo: c.rojo + add.rojo, azul: c.azul + add.azul, verde: c.verde + add.verde }));
    setRot((p) => p - (p % 360) + 360 * 4 + last.mid);
  };

  let acc = 0;
  return (
    <Card accent={C.green}>
      <h3 className="az-display" style={hStyle}>La ruleta tramposa</h3>
      <p style={pStyle}>¿El color más probable es el que tiene <b>más sectores</b>… o el que ocupa <b>más espacio</b>? Gira y descúbrelo.</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {Object.keys(RULETAS).map((n) => <Btn key={n} variant="soft" color={C.green} active={name === n} onClick={() => reset(n)}>{n}</Btn>)}
      </div>

      <div style={{ display: "flex", gap: 22, flexWrap: "wrap", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 230, height: 230 }}>
          <svg viewBox="0 0 230 230" width="230" height="230">
            {slices.map((s, i) => {
              const a0 = acc, a1 = acc + s.deg; acc = a1;
              return <path key={i} d={arcPath(115, 115, 110, a0, a1)} fill={COLORMAP[s.key]} stroke="#fff" strokeWidth="2" />;
            })}
            <circle cx="115" cy="115" r="22" fill="#fff" stroke={C.ink} strokeWidth="2" />
          </svg>
          <div style={{
            position: "absolute", top: 8, left: "50%", transform: `translateX(-50%) rotate(${rot}deg)`,
            transformOrigin: "50% 107px", transition: "transform 2.2s cubic-bezier(.18,.9,.2,1)",
          }}>
            <div style={{ width: 0, height: 0, borderLeft: "11px solid transparent", borderRight: "11px solid transparent", borderTop: "26px solid " + C.ink }} />
          </div>
        </div>

        <div style={{ flex: "1 1 240px", minWidth: "min(240px, 100%)" }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            <Btn color={C.green} onClick={spinOnce}>Girar 1 vez</Btn>
            <Btn variant="soft" color={C.green} onClick={() => spinMany(50)}>Girar 50</Btn>
            <Btn variant="ghost" color={C.muted} onClick={() => reset(name)}>Reiniciar</Btn>
          </div>
          <div className="az-tablewrap">
          <table style={{ width: "100%", minWidth: 360, borderCollapse: "collapse", fontSize: 14 }}>
            <thead><tr style={{ color: C.muted, textAlign: "left" }}>
              <th style={tdH}>Color</th><th style={tdH}>Sectores</th><th style={tdH}>Probabilidad (área)</th><th style={tdH}>Observado</th>
            </tr></thead>
            <tbody>
              {["rojo", "azul", "verde"].map((k) => (
                <tr key={k} style={{ borderTop: "1px solid " + C.line }}>
                  <td style={td}><Marble color={COLORMAP[k]} s={16} /> <b style={{ textTransform: "capitalize" }}>{k}</b></td>
                  <td style={td} className="az-mono">{sectors[k]}</td>
                  <td style={td} className="az-mono"><b>{Math.round((area[k] / 360) * 100)}%</b></td>
                  <td style={td} className="az-mono">{total ? pct(counts[k] / total) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <div style={{ fontSize: 13, color: C.muted, fontWeight: 700, marginTop: 8 }}>Tiradas: {total}</div>
        </div>
      </div>
      <Takeaway>En la ruleta «Tramposa», el <b>azul</b> tiene más sectores (3) pero el <b>rojo</b> es más probable, porque ocupa <b>más área</b>. No cuentes colores: mira el <b>tamaño</b>. Por eso la fracción solo vale cuando los trozos son iguales.</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 2C — El gran experimento (frecuencia -> probabilidad)
   ============================================================ */
function GranExperimento() {
  const [mode, setMode] = useState("moneda");
  const [target, setTarget] = useState(6);
  const [counts, setCounts] = useState({ hit: 0, n: 0 });
  const [last, setLast] = useState([]);
  const [hist, setHist] = useState([]);
  const theo = mode === "moneda" ? 0.5 : 1 / 6;

  const reset = (m, t) => { setMode(m); if (t) setTarget(t); setCounts({ hit: 0, n: 0 }); setLast([]); setHist([]); };

  const run = (k) => {
    let { hit, n } = counts;
    const newLast = [...last];
    const newHist = [...hist];
    const step = Math.max(1, Math.floor(k / 28));
    for (let i = 0; i < k; i++) {
      n++;
      let isHit, sym;
      if (mode === "moneda") { isHit = Math.random() < 0.5; sym = isHit ? "C" : "X"; }
      else { const f = 1 + Math.floor(Math.random() * 6); isHit = f === target; sym = String(f); }
      if (isHit) hit++;
      newLast.push(sym);
      if (i % step === 0 || i === k - 1) newHist.push(hit / n);
    }
    setCounts({ hit, n });
    setLast(newLast.slice(-14));
    setHist(newHist.slice(-80));
  };

  const rel = counts.n ? counts.hit / counts.n : 0;
  const W = 520, H = 150;
  const path = hist.length > 1 ? hist.map((f, i) => `${i === 0 ? "M" : "L"} ${(i / (hist.length - 1)) * W} ${H - f * H}`).join(" ") : "";

  return (
    <Card accent={C.violet}>
      <h3 className="az-display" style={hStyle}>El gran experimento</h3>
      <p style={pStyle}>La gran pregunta: si lanzas <b>muchísimas</b> veces, ¿a qué se parece lo que ves? Lanza y observa la línea.</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
        <Btn variant="soft" color={C.violet} active={mode === "moneda"} onClick={() => reset("moneda")}>🪙 Moneda</Btn>
        <Btn variant="soft" color={C.violet} active={mode === "dado"} onClick={() => reset("dado")}>🎲 Dado</Btn>
        {mode === "dado" && (
          <span style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginLeft: 6, rowGap: 8 }}>
            <span style={{ fontWeight: 700, color: C.muted, fontSize: 14 }}>busco el</span>
            {[1, 2, 3, 4, 5, 6].map((f) => (
              <button key={f} className="az-tap4" onClick={() => reset("dado", f)} style={{
                width: 36, height: 36, borderRadius: 9, cursor: "pointer", fontWeight: 800,
                border: "2px solid " + (target === f ? C.violet : C.line),
                background: target === f ? C.violet : "#fff", color: target === f ? "#fff" : C.ink,
              }}>{f}</button>
            ))}
          </span>
        )}
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        {[1, 10, 100, 1000].map((k) => <Btn key={k} color={C.violet} onClick={() => run(k)}>Lanzar {k}</Btn>)}
        <Btn variant="ghost" color={C.muted} onClick={() => reset(mode)}>Reiniciar</Btn>
      </div>

      <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 150px" }}>
          <div style={{ fontSize: 13, color: C.muted, fontWeight: 700 }}>{mode === "moneda" ? "Caras" : `Veces que salió el ${target}`}</div>
          <div className="az-mono" style={{ fontSize: 30, fontWeight: 700, color: C.ink }}>{counts.hit} <span style={{ fontSize: 18, color: C.muted }}>de {counts.n}</span></div>
          <div style={{ fontSize: 13, color: C.muted, fontWeight: 700, marginTop: 6 }}>Frecuencia relativa</div>
          <div className="az-mono" style={{ fontSize: 30, fontWeight: 700, color: C.violet }}>{counts.n ? pct(rel) : "—"}</div>
          <div style={{ fontSize: 13, color: C.muted, fontWeight: 700, marginTop: 6 }}>Probabilidad teórica</div>
          <div className="az-mono" style={{ fontSize: 20, fontWeight: 700, color: C.green }}>{mode === "moneda" ? "1/2 = 50%" : "1/6 ≈ 16,7%"}</div>
        </div>
        <div style={{ flex: "2 1 320px", minWidth: "min(280px, 100%)" }}>
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ background: C.paper, borderRadius: 12, border: "1px solid " + C.line }}>
            <line x1="0" y1={H - theo * H} x2={W} y2={H - theo * H} stroke={C.green} strokeWidth="2" strokeDasharray="6 5" />
            <text x={W - 6} y={H - theo * H - 6} textAnchor="end" fontSize="12" fill={C.green} fontWeight="700" style={{ fontFamily: "var(--font-mono), monospace" }}>teórica</text>
            {path && <path d={path} fill="none" stroke={C.violet} strokeWidth="2.5" />}
          </svg>
          <div style={{ fontSize: 12, color: C.muted, fontWeight: 700, textAlign: "center", marginTop: 4 }}>la frecuencia relativa se acerca a la probabilidad cuanto más lanzas</div>
        </div>
      </div>

      <div style={{ marginTop: 14, padding: 12, background: C.paper, borderRadius: 12, border: "1px solid " + C.line }}>
        <div style={{ fontWeight: 700, color: C.ink, fontSize: 14, marginBottom: 6 }}>Últimas tiradas:</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {last.length === 0 ? <span style={{ color: C.muted }}>—</span> : last.map((s, i) => (
            <span key={i} className="az-mono" style={{
              width: 26, height: 26, display: "grid", placeItems: "center", borderRadius: 8, fontWeight: 700,
              background: (mode === "moneda" ? s === "C" : Number(s) === target) ? C.violet : "#fff",
              color: (mode === "moneda" ? s === "C" : Number(s) === target) ? "#fff" : C.muted,
              border: "1px solid " + C.line,
            }}>{s}</span>
          ))}
        </div>
        <div style={{ fontSize: 13, color: C.muted, fontWeight: 700, marginTop: 8 }}>
          Aunque veas una racha, la próxima tirada vuelve a tener la misma probabilidad: <b>la moneda no se acuerda</b> de lo anterior.
        </div>
      </div>
      <Takeaway>Este es el <b>puente</b> entre probabilidad y estadística: con pocas tiradas el azar manda, pero con muchísimas la <b>frecuencia observada</b> se acerca a la <b>probabilidad teórica</b>.</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 3A — Tablero de frecuencias
   ============================================================ */
const DEPS = [{ k: "Fútbol", c: C.green }, { k: "Baloncesto", c: C.gold }, { k: "Natación", c: C.blue }, { k: "Tenis", c: C.red }];
function TableroFrecuencias() {
  const [v, setV] = useState({ Fútbol: 0, Baloncesto: 0, Natación: 0, Tenis: 0 });
  const N = Object.values(v).reduce((a, b) => a + b, 0);
  const add = (k, d) => setV((s) => ({ ...s, [k]: Math.max(0, s[k] + d) }));
  const ejemplo = () => setV({ Fútbol: 12, Baloncesto: 5, Natación: 13, Tenis: 8 });
  return (
    <Card accent={C.blue}>
      <h3 className="az-display" style={hStyle}>Tablero de frecuencias</h3>
      <p style={pStyle}>Haz tu propia encuesta: pulsa para añadir votos. La tabla se rellena sola con la <b>frecuencia absoluta</b> (cuántos) y la <b>relativa</b> (la parte del total).</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {DEPS.map((d) => <Btn key={d.k} color={d.c} onClick={() => add(d.k, 1)}>+ {d.k}</Btn>)}
        <Btn variant="ghost" color={C.muted} onClick={ejemplo}>Rellenar ejemplo</Btn>
        <Btn variant="ghost" color={C.muted} onClick={() => setV({ Fútbol: 0, Baloncesto: 0, Natación: 0, Tenis: 0 })}>Vaciar</Btn>
      </div>
      <div className="az-tablewrap">
      <table style={{ width: "100%", minWidth: 420, borderCollapse: "collapse", fontSize: 14.5 }}>
        <thead><tr style={{ color: C.muted, textAlign: "left" }}>
          <th style={tdH}>Deporte</th><th style={tdH}>Votos (barra)</th><th style={tdH}>Frec. absoluta</th><th style={tdH}>Frec. relativa</th>
        </tr></thead>
        <tbody>
          {DEPS.map((d) => (
            <tr key={d.k} style={{ borderTop: "1px solid " + C.line }}>
              <td style={td}><b>{d.k}</b> <button className="az-tap" onClick={() => add(d.k, -1)} style={miniBtn}>−</button></td>
              <td style={td}><div style={{ height: 14, width: N ? `${(v[d.k] / N) * 100}%` : 0, minWidth: v[d.k] ? 6 : 0, background: d.c, borderRadius: 7, transition: "width .3s" }} /></td>
              <td style={td} className="az-mono"><b>{v[d.k]}</b></td>
              <td style={td} className="az-mono">{N ? `${frac(v[d.k], N)} = ${pct(v[d.k] / N)}` : "—"}</td>
            </tr>
          ))}
          <tr style={{ borderTop: "2px solid " + C.ink }}>
            <td style={td}><b>Total</b></td><td style={td}></td>
            <td style={td} className="az-mono"><b style={{ color: C.green }}>{N}</b></td>
            <td style={td} className="az-mono"><b style={{ color: C.green }}>{N ? "1 = 100%" : "—"}</b></td>
          </tr>
        </tbody>
      </table>
      </div>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 12, fontSize: 13.5, fontWeight: 700 }}>
        <span style={{ color: C.green }}>✓ Las frecuencias absolutas suman {N} = total de personas</span>
        <span style={{ color: C.green }}>✓ Las frecuencias relativas siempre suman 1</span>
      </div>
      <Takeaway>Esas dos sumas son tu <b>comprobación</b>: si las absolutas no dan el total, o las relativas no dan 1, hay un error en la tabla.</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 3B — Eva vs Juan (por qué existe la frecuencia relativa)
   ============================================================ */
function EvaJuan() {
  const [view, setView] = useState("absoluta");
  const rel = view === "relativa";
  const bar = (val, tot, color, label) => {
    const h = rel ? (val / tot) : (val / 14); // absoluta escalada al máx 14; relativa al total
    return (
      <div style={{ textAlign: "center" }}>
        <div style={{ height: 150, width: 64, display: "flex", alignItems: "flex-end", margin: "0 auto", background: C.paper, borderRadius: 10, border: "1px solid " + C.line, overflow: "hidden" }}>
          <div style={{ width: "100%", height: `${Math.max(0, Math.min(1, h)) * 100}%`, background: color, transition: "height .5s cubic-bezier(.22,1,.36,1)" }} />
        </div>
        <div className="az-mono" style={{ fontWeight: 700, marginTop: 6 }}>{rel ? frac(val, tot) : val}</div>
        <div style={{ fontSize: 12.5, color: C.muted, fontWeight: 700 }}>{label}</div>
      </div>
    );
  };
  return (
    <Card accent={C.gold}>
      <h3 className="az-display" style={hStyle}>¿Vale lo mismo «5 votos»?</h3>
      <p style={pStyle}>Eva preguntó a <b>10</b> personas; Juan, a <b>30</b>. En las dos encuestas hubo una opción con <b>5 votos</b>. Cambia la vista y mira qué pasa.</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <Btn variant="soft" color={C.gold} active={!rel} onClick={() => setView("absoluta")}>Frecuencia absoluta</Btn>
        <Btn variant="soft" color={C.gold} active={rel} onClick={() => setView("relativa")}>Frecuencia relativa</Btn>
      </div>
      <div style={{ display: "flex", gap: 30, flexWrap: "wrap", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div className="az-display" style={{ color: C.blue, fontSize: 18, marginBottom: 8 }}>Eva · Playa (de 10)</div>
          {bar(5, 10, C.blue, rel ? "= la mitad" : "5 votos")}
        </div>
        <div style={{ textAlign: "center" }}>
          <div className="az-display" style={{ color: C.red, fontSize: 18, marginBottom: 8 }}>Juan · Ciudad (de 30)</div>
          {bar(5, 30, C.red, rel ? "= un sexto" : "5 votos")}
        </div>
      </div>
      <div style={{ marginTop: 14, textAlign: "center", fontWeight: 700, color: C.ink }}>
        {rel
          ? "¡Aquí se ve! Los mismos 5 votos son la mitad para Eva, pero solo un sexto para Juan."
          : "En frecuencia absoluta las dos barras son iguales… pero ¿significan lo mismo? Cambia a relativa."}
      </div>
      <Takeaway>Por eso existe la <b>frecuencia relativa</b>: el número crudo no se puede comparar entre encuestas de distinto tamaño; la relativa sí, porque lo pone «en partes del total».</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 4 — Laboratorio de media y moda
   ============================================================ */
function MediaModaLab() {
  const [bars, setBars] = useState([3, 6, 2, 6, 4]);
  const [equal, setEqual] = useState(false);
  const sum = bars.reduce((a, b) => a + b, 0);
  const mean = bars.length ? sum / bars.length : 0;
  const modes = useMemo(() => {
    const f = {}; bars.forEach((b) => (f[b] = (f[b] || 0) + 1));
    const m = Math.max(...Object.values(f));
    return m <= 1 ? [] : Object.keys(f).filter((k) => f[k] === m).map(Number).sort((a, b) => a - b);
  }, [bars]);
  const setBar = (i, d) => { setEqual(false); setBars((b) => b.map((x, j) => (j === i ? Math.max(0, Math.min(10, x + d)) : x))); };
  const addBar = () => { setEqual(false); setBars((b) => (b.length < 9 ? [...b, 4] : b)); };
  const delBar = () => { setEqual(false); setBars((b) => (b.length > 2 ? b.slice(0, -1) : b)); };
  const randomize = () => { setEqual(false); setBars(Array.from({ length: bars.length }, () => 1 + Math.floor(Math.random() * 9))); };
  const maxH = Math.max(10, ...bars, Math.ceil(mean));
  const PH = 170;
  return (
    <Card accent={C.violet}>
      <h3 className="az-display" style={hStyle}>Laboratorio de media y moda</h3>
      <p style={pStyle}>Sube y baja las torres. La <b>moda</b> es la altura que más se repite. La <b>media</b> es repartir por igual: pulsa <i>Igualar</i> y mira cómo todas llegan a la misma altura.</p>

      <div className="az-tablewrap" style={{ background: "linear-gradient(180deg,#FBFCFF,#F1F4FA)", borderRadius: 16, border: "1px solid " + C.line }}>
      <div className="az-torres" style={{ position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "center", height: PH + 80, width: "max-content", minWidth: "100%", margin: "0 auto" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: (mean / maxH) * PH, height: 0, borderTop: "2px dashed " + C.violet, zIndex: 2 }}>
          <span className="az-mono" style={{ position: "absolute", right: 6, top: -20, color: C.violet, fontWeight: 700, fontSize: 13, background: "#fff", padding: "0 4px", borderRadius: 6 }}>media {dec(Math.round(mean * 10) / 10)}</span>
        </div>
        {bars.map((b, i) => {
          const h = (equal ? mean : b) / maxH * PH;
          const isMode = modes.includes(b) && !equal;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <button className="az-step az-step-up" onClick={() => setBar(i, +1)} style={stepBtn}>▲</button>
                <button className="az-step az-step-down" onClick={() => setBar(i, -1)} style={stepBtn}>▼</button>
              </div>
              <div className="az-mono" style={{ fontWeight: 700, color: isMode ? C.gold : C.ink, fontSize: 13 }}>{equal ? dec(Math.round(mean * 10) / 10) : b}</div>
              <div className="az-torre" style={{
                height: Math.max(2, h), borderRadius: "8px 8px 3px 3px",
                background: isMode ? `linear-gradient(180deg,${C.gold},#E59B17)` : `linear-gradient(180deg,${C.violet},#4B36C9)`,
                boxShadow: isMode ? "0 0 0 3px " + C.gold + "33" : "none",
                transition: "height .6s cubic-bezier(.22,1,.36,1), background .3s",
              }} />
            </div>
          );
        })}
      </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
        <Btn color={C.violet} onClick={() => setEqual((e) => !e)}>{equal ? "Volver a las torres" : "Igualar (repartir)"}</Btn>
        <Btn variant="soft" color={C.ink} onClick={addBar}>+ torre</Btn>
        <Btn variant="soft" color={C.ink} onClick={delBar}>− torre</Btn>
        <Btn variant="ghost" color={C.muted} onClick={randomize}>🎲 Al azar</Btn>
      </div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 14 }}>
        <div style={statBox}>
          <div style={{ fontSize: 13, color: C.muted, fontWeight: 700 }}>Media (promedio)</div>
          <div className="az-mono" style={{ fontSize: 26, fontWeight: 700, color: C.violet }}>{sum} ÷ {bars.length} = {dec(Math.round(mean * 100) / 100)}</div>
        </div>
        <div style={statBox}>
          <div style={{ fontSize: 13, color: C.muted, fontWeight: 700 }}>Moda (lo más repetido)</div>
          <div className="az-mono" style={{ fontSize: 26, fontWeight: 700, color: C.gold }}>{modes.length ? modes.join(" y ") : "sin moda"}</div>
        </div>
      </div>
      <Takeaway>La <b>media</b> contesta «¿cuánto tocaría a cada uno si repartiéramos por igual?» (necesita números). La <b>moda</b> contesta «¿qué es lo más frecuente?» y puede haber <b>varias</b>… o ninguna.</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 5 — Mediana y rango
   ============================================================ */
const PRESETS_MR = {
  "Notas (5)": [7, 4, 9, 5, 6],
  "Edades (6)": [10, 12, 9, 11, 10, 13],
  "Con un dato raro": [6, 7, 5, 6, 30],
};
function MedianaRangoLab() {
  const [data, setData] = useState([7, 4, 9, 5, 6]);
  const [ordenado, setOrdenado] = useState(false);

  const sorted = useMemo(() => [...data].sort((a, b) => a - b), [data]);
  const n = data.length;
  const sum = data.reduce((a, b) => a + b, 0);
  const mean = n ? sum / n : 0;
  const min = n ? sorted[0] : 0;
  const max = n ? sorted[n - 1] : 0;
  const rango = max - min;
  const odd = n % 2 === 1;
  const mid = Math.floor(n / 2);
  const medianaVal = !n ? 0 : odd ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const medianIdx = odd ? [mid] : [mid - 1, mid];

  const set = (i, d) => { setData((arr) => arr.map((x, j) => (j === i ? Math.max(0, Math.min(40, x + d)) : x))); setOrdenado(false); };
  const addV = () => { setData((a) => (a.length < 9 ? [...a, 6] : a)); setOrdenado(false); };
  const delV = () => { setData((a) => (a.length > 2 ? a.slice(0, -1) : a)); setOrdenado(false); };
  const preset = (k) => { setData(PRESETS_MR[k]); setOrdenado(false); };

  const view = ordenado ? sorted : data;

  return (
    <Card accent={C.gold}>
      <h3 className="az-display" style={hStyle}>Mediana y rango</h3>
      <p style={pStyle}>La <b>mediana</b> es el valor que queda <b>justo en el medio</b> al ordenar los datos. El <b>rango</b> mide cuánto se separan: <b>mayor − menor</b>. <b>Predice</b> cuál quedará en el medio… y luego pulsa <i>Ordenar</i> para comprobarlo.</p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        {Object.keys(PRESETS_MR).map((k) => <Btn key={k} variant="soft" color={C.gold} onClick={() => preset(k)}>{k}</Btn>)}
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "flex-end", padding: 14, background: "linear-gradient(180deg,#FFFDF6,#FFF7E6)", border: "1px solid " + C.line, borderRadius: 16, minHeight: 100 }}>
        {view.map((v, i) => {
          const isMedian = ordenado && medianIdx.includes(i);
          const isMin = ordenado && i === 0;
          const isMax = ordenado && i === n - 1;
          const edge = (isMin || isMax) && !isMedian;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              {!ordenado && (
                <div style={{ display: "flex", gap: 3 }}>
                  <button className="az-step az-step-up" onClick={() => set(i, +1)} style={stepBtn}>▲</button>
                  <button className="az-step az-step-down" onClick={() => set(i, -1)} style={stepBtn}>▼</button>
                </div>
              )}
              <div className="az-mono" style={{
                width: 48, height: 48, display: "grid", placeItems: "center", borderRadius: 12, fontWeight: 700, fontSize: 18,
                background: isMedian ? C.gold : edge ? C.violetSoft : "#fff",
                color: isMedian ? "#fff" : C.ink,
                border: "2px solid " + (isMedian ? C.gold : edge ? C.violet : C.line),
                boxShadow: isMedian ? "0 0 0 4px " + C.gold + "33" : "none",
                transition: "all .3s",
              }}>{v}</div>
              {isMedian && <div style={{ fontSize: 11, fontWeight: 800, color: C.gold }}>medio</div>}
              {edge && <div style={{ fontSize: 11, fontWeight: 800, color: C.violet }}>{isMin ? "menor" : "mayor"}</div>}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
        <Btn color={C.gold} onClick={() => setOrdenado((o) => !o)}>{ordenado ? "Ver sin ordenar" : "Ordenar de menor a mayor"}</Btn>
        <Btn variant="soft" color={C.ink} onClick={addV}>+ dato</Btn>
        <Btn variant="soft" color={C.ink} onClick={delV}>− dato</Btn>
      </div>

      {ordenado && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 16 }}>
          <div style={statBox}>
            <div style={{ fontSize: 13, color: C.muted, fontWeight: 700 }}>Mediana (el del medio)</div>
            <div className="az-mono" style={{ fontSize: 22, fontWeight: 700, color: C.gold }}>
              {odd ? dec(medianaVal) : `(${sorted[mid - 1]} + ${sorted[mid]}) ÷ 2 = ${dec(medianaVal)}`}
            </div>
            {!odd && <div style={{ fontSize: 12.5, color: C.muted, fontWeight: 600, marginTop: 2 }}>Hay {n} datos (número par): se hace la media de los dos del medio.</div>}
          </div>
          <div style={statBox}>
            <div style={{ fontSize: 13, color: C.muted, fontWeight: 700 }}>Rango (mayor − menor)</div>
            <div className="az-mono" style={{ fontSize: 22, fontWeight: 700, color: C.violet }}>{max} − {min} = {rango}</div>
          </div>
          <div style={statBox}>
            <div style={{ fontSize: 13, color: C.muted, fontWeight: 700 }}>Media (para comparar)</div>
            <div className="az-mono" style={{ fontSize: 22, fontWeight: 700, color: C.muted }}>{dec(Math.round(mean * 100) / 100)}</div>
          </div>
        </div>
      )}

      {ordenado && Math.abs(mean - medianaVal) >= 2 && (
        <div style={{ marginTop: 12, padding: 12, background: C.paper, borderRadius: 12, border: "1px solid " + C.line, fontWeight: 700, color: C.ink }}>
          Fíjate: la <b>media</b> ({dec(Math.round(mean * 100) / 100)}) y la <b>mediana</b> ({dec(medianaVal)}) salen distintas. Un dato muy {max - medianaVal > medianaVal - min ? "grande" : "pequeño"} «tira» de la media, pero la mediana, como solo mira el del centro, casi no se entera.
        </div>
      )}

      <Takeaway>Para la <b>mediana</b> hay que <b>ordenar primero</b>. Si hay un número <b>impar</b> de datos, es el del centro; si es <b>par</b>, se hace la media de los dos centrales. El <b>rango</b> nos dice si los datos están muy juntos o muy separados.</Takeaway>
    </Card>
  );
}

/* ============================================================
   ESTILOS COMPARTIDOS
   ============================================================ */
const hStyle = { fontSize: "clamp(19px, 5.5vw, 22px)", color: C.ink, margin: "0 0 6px" };
const pStyle = { fontSize: 15, color: C.muted, fontWeight: 600, margin: "0 0 16px", lineHeight: 1.55 };
const td = { padding: "9px 8px", color: C.ink };
const tdH = { padding: "6px 8px", fontWeight: 800, fontSize: 12.5, textTransform: "uppercase", letterSpacing: 0.4 };
const statBox = { flex: "1 1 200px", background: C.paper, borderRadius: 14, border: "1px solid " + C.line, padding: "12px 16px" };
const miniBtn = { marginLeft: 6, border: "1px solid " + C.line, background: "#fff", borderRadius: 8, cursor: "pointer", fontWeight: 800, color: C.muted, width: 32, height: 32, fontSize: 16, verticalAlign: "middle", touchAction: "manipulation", position: "relative" };
const stepBtn = { fontSize: 13, border: "1px solid " + C.line, background: "#fff", borderRadius: 8, cursor: "pointer", color: C.ink, lineHeight: 1, touchAction: "manipulation", position: "relative" };

/* ============================================================
   NAVEGACIÓN + APP
   ============================================================ */
const LESSONS = [
  { id: "inicio", n: "", title: "Inicio", color: C.ink },
  { id: "l1", n: "1", title: "Azar y probabilidad", color: C.violet },
  { id: "l2", n: "2", title: "Mide la probabilidad", color: C.red },
  { id: "l3", n: "3", title: "Frecuencias", color: C.blue },
  { id: "l4", n: "4", title: "Media y moda", color: C.green },
  { id: "l5", n: "5", title: "Mediana y rango", color: C.gold },
];

export default function App() {
  const [active, setActive] = useState("inicio");
  const topRef = useRef(null);
  useEffect(() => { topRef.current && topRef.current.scrollIntoView({ behavior: "smooth", block: "start" }); }, [active]);

  return (
    <div className="az-app" ref={topRef} style={{ minHeight: "100%", color: C.ink }}>
      <style>{`
        .az-app{font-family:var(--font-body),system-ui,sans-serif;background-color:${C.paper};
          background-image:linear-gradient(${C.line} 1px,transparent 1px),linear-gradient(90deg,${C.line} 1px,transparent 1px);
          background-size:26px 26px;}
        .az-app *{box-sizing:border-box;}
        .az-nav{-webkit-overflow-scrolling:touch;scrollbar-width:none;}
        .az-nav::-webkit-scrollbar{display:none;}
        .az-tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch;contain:inline-size;}
        /* Contenido dentro de la zona segura (notch, esquinas y barra de inicio en PWA standalone) */
        .az-main{max-width:900px;margin:0 auto;
          padding:calc(26px + env(safe-area-inset-top,0px)) calc(18px + env(safe-area-inset-right,0px)) calc(60px + env(safe-area-inset-bottom,0px)) calc(18px + env(safe-area-inset-left,0px));}
        /* Franja fija que pinta el fondo bajo la barra de estado en standalone (altura 0 en navegador normal) */
        .az-statusbar{position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top,0px);
          background:rgba(238,242,248,0.92);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);
          z-index:20;pointer-events:none;}
        /* Halos táctiles: amplían la zona pulsable hasta ~44px sin cambiar el aspecto */
        .az-tap,.az-tap4,.az-step{position:relative;}
        .az-tap::after{content:"";position:absolute;inset:-6px;}
        .az-tap4::after{content:"";position:absolute;inset:-4px;}
        .az-step::after{content:"";position:absolute;left:-2px;right:-2px;height:14px;}
        .az-step{width:40px;height:30px;}
        .az-torres{gap:12px;padding:10px 14px 0;}
        .az-torre{width:34px;}
        /* A 320-360px las 5 torres por defecto no caben: encogemos lo justo para
           que quepan sin scroll y la etiqueta de la media siga a la vista. */
        @media (max-width:359px){
          .az-step{width:32px;}
          .az-torres{gap:8px;padding:10px 10px 0;}
          .az-torre{width:30px;}
        }
        .az-step-up::after{bottom:100%;}
        .az-step-down::after{top:100%;}
        @media (prefers-reduced-motion: reduce){.az-app *{transition:none !important;animation:none !important;}}
      `}</style>

      <div className="az-statusbar" aria-hidden="true" />

      <div className="az-main">
        {/* HERO */}
        <header style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <span style={{ fontSize: 30 }}>🎲</span>
            <span className="az-mono" style={{ fontSize: 12.5, letterSpacing: 1.5, color: C.violet, fontWeight: 700, textTransform: "uppercase" }}>Cuaderno interactivo · Probabilidad y estadística</span>
          </div>
          <h1 className="az-display" style={{ fontSize: "clamp(30px, 9vw, 40px)", lineHeight: 1.05, margin: "0 0 8px", color: C.ink, fontWeight: 700 }}>
            El laboratorio del azar
          </h1>
          <p style={{ fontSize: "clamp(15px, 4.3vw, 16.5px)", color: C.muted, fontWeight: 600, maxWidth: 640, lineHeight: 1.5, margin: 0 }}>
            Para 6º de primaria. Cada actividad funciona igual: <b style={{ color: C.ink }}>predices</b>, <b style={{ color: C.ink }}>compruebas</b> y <b style={{ color: C.ink }}>entiendes por qué</b>.
          </p>
        </header>

        {/* NAV */}
        <nav className="az-nav" style={{ display: "flex", gap: 8, flexWrap: "nowrap", overflowX: "auto", marginBottom: 24, position: "sticky", top: "env(safe-area-inset-top, 0px)", zIndex: 10, background: C.paper + "EE", padding: "8px 0", backdropFilter: "blur(4px)" }}>
          {LESSONS.map((l) => {
            const on = active === l.id;
            return (
              <button key={l.id} onClick={() => setActive(l.id)} style={{
                display: "flex", alignItems: "center", gap: 7, cursor: "pointer",
                fontFamily: "var(--font-display), sans-serif", fontWeight: 600, fontSize: 14.5,
                padding: "9px 14px", borderRadius: 999, transition: "all .15s",
                flex: "0 0 auto", whiteSpace: "nowrap",
                border: "2px solid " + l.color, background: on ? l.color : "#fff", color: on ? "#fff" : l.color,
              }}>
                {l.n && <span className="az-mono" style={{
                  width: 20, height: 20, display: "grid", placeItems: "center", borderRadius: "50%", fontSize: 12,
                  background: on ? "#ffffff33" : l.color + "22", color: on ? "#fff" : l.color,
                }}>{l.n}</span>}
                {l.title}
              </button>
            );
          })}
        </nav>

        {/* CONTENIDO */}
        {active === "inicio" && (
          <div style={{ display: "grid", gap: 18 }}>
            <Card accent={C.violet}>
              <h3 className="az-display" style={hStyle}>La idea más importante de todo el tema</h3>
              <p style={pStyle}>Cuando no podemos saber seguro qué va a pasar, lo medimos con una <b>probabilidad</b>: un número entre <b>0</b> (imposible) y <b>1</b> (seguro). Esta recta aparecerá una y otra vez.</p>
              <ProbMeter markers={[
                { value: 0, color: C.red, label: "sacar un 7 en el dado" },
                { value: 0.5, color: C.violet, label: "sacar cara en la moneda" },
                { value: 1, color: C.green, label: "sacar del 1 al 6" },
              ]} />
            </Card>
            <div style={{ display: "grid", gap: 14, gridTemplateColumns: "1fr" }}>
              {LESSONS.slice(1).map((l) => (
                <button key={l.id} onClick={() => setActive(l.id)} style={{
                  textAlign: "left", cursor: "pointer", background: "#fff", border: "1px solid " + C.line,
                  borderLeft: "6px solid " + l.color, borderRadius: 16, padding: "16px 18px",
                  display: "flex", alignItems: "center", gap: 14, transition: "transform .12s",
                }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "translateX(4px)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "translateX(0)")}>
                  <span className="az-display" style={{ fontSize: 28, color: l.color, width: 34 }}>{l.n}</span>
                  <div>
                    <div className="az-display" style={{ fontSize: 18, color: C.ink }}>{l.title}</div>
                    <div style={{ fontSize: 14, color: C.muted, fontWeight: 600 }}>{LESSON_SUB[l.id]}</div>
                  </div>
                  <span style={{ marginLeft: "auto", color: l.color, fontSize: 22 }}>→</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {active === "l1" && (
          <div style={{ display: "grid", gap: 18 }}>
            <SectionIntro color={C.violet} num="1" title="Azar y probabilidad" text="Primero, sin números: ¿qué cosas dependen del azar y cuándo un resultado es más probable que otro?" />
            <AzarSeguro />
            <BolsaComparador />
          </div>
        )}
        {active === "l2" && (
          <div style={{ display: "grid", gap: 18 }}>
            <SectionIntro color={C.red} num="2" title="Mide la probabilidad" text="Ahora le ponemos número: una fracción de casos favorables entre posibles… con cuidado de que los casos pesen igual." />
            <LaplaceDado />
            <RuletaTramposa />
            <GranExperimento />
          </div>
        )}
        {active === "l3" && (
          <div style={{ display: "grid", gap: 18 }}>
            <SectionIntro color={C.blue} num="3" title="Frecuencias" text="Pasamos a la estadística: cómo se ordenan y se comparan los datos que ya hemos recogido." />
            <TableroFrecuencias />
            <EvaJuan />
          </div>
        )}
        {active === "l4" && (
          <div style={{ display: "grid", gap: 18 }}>
            <SectionIntro color={C.green} num="4" title="Media y moda" text="Cómo resumir muchos datos en un solo valor que los represente bien." />
            <MediaModaLab />
          </div>
        )}
        {active === "l5" && (
          <div style={{ display: "grid", gap: 18 }}>
            <SectionIntro color={C.gold} num="5" title="Mediana y rango" text="Para terminar la estadística: el valor que queda en el centro de los datos y cuánto se separan entre sí." />
            <MedianaRangoLab />
          </div>
        )}

        <footer style={{ marginTop: 40, textAlign: "center", fontSize: 13, color: C.muted, fontWeight: 600 }}>
          <div>Hecho para estudiar juntos · predigo → compruebo → entiendo</div>
          <div style={{ marginTop: 8, color: C.violet, fontWeight: 700 }}>Hecho por Nerea con 💜</div>
        </footer>
      </div>
    </div>
  );
}

const LESSON_SUB = {
  l1: "Más probable y menos probable",
  l2: "La fracción del azar · La ruleta tramposa · El gran experimento",
  l3: "Frecuencia absoluta y relativa · Eva y Juan",
  l4: "El promedio y lo que más se repite",
  l5: "El valor del medio y cuánto se separan los datos",
};

function SectionIntro({ color, num, title, text }) {
  return (
    <div style={{ background: color + "12", border: "1px solid " + color + "44", borderRadius: 18, padding: "16px 20px", display: "flex", gap: 14, alignItems: "center" }}>
      <span className="az-display" style={{ fontSize: "clamp(26px, 7.5vw, 34px)", color, lineHeight: 1, fontWeight: 700 }}>{num}</span>
      <div>
        <div className="az-display" style={{ fontSize: "clamp(18px, 5vw, 21px)", color: C.ink }}>{title}</div>
        <div style={{ fontSize: 14.5, color: C.muted, fontWeight: 600, lineHeight: 1.45 }}>{text}</div>
      </div>
    </div>
  );
}
