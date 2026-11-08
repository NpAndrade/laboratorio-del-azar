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
  muted: "#4F5B7C",
  violet: "#6C4DF6",
  violetSoft: "#ECE9FF",
  red: "#F2545B",
  blue: "#2E8BE6",
  green: "#17B890",
  gold: "#F6B73C",
  line: "rgba(32,41,74,0.12)",
};

// Los colores de relleno no tienen contraste suficiente como texto (sobre todo
// el dorado y el verde, y menos aún proyectados). Para texto usamos su versión
// oscura, que pasa AA (≥ 4,5:1) sobre blanco y sobre el papel.
const TXT = {
  [C.violet]: "#5638D9",
  [C.red]: "#C2272F",
  [C.blue]: "#1C64B0",
  [C.green]: "#0A7A5E",
  [C.gold]: "#8A5A00",
};
const tx = (c) => TXT[c] || c;

const COLORMAP = { rojo: C.red, azul: C.blue, verde: C.green, amarillo: C.gold };

/* ---------- azar (fuera de los componentes: funciones impuras) ---------- */
const coinFlip = () => Math.random() < 0.5;
const rollDie = () => 1 + Math.floor(Math.random() * 6);
const randomIn = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const randomUnit = () => Math.random();

/* ---------- utilidades numéricas ---------- */
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
function frac(n, d) {
  if (d === 0) return "—";
  if (n === 0) return "0";
  const g = gcd(n, d);
  const nn = n / g, dd = d / g;
  return dd === 1 ? `${nn}` : `${nn}/${dd}`;
}
const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
const isExact = (x, d) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-9;
const dec = (x) => String(x).replace(".", ",");
const num = (x, d = 2) => dec(round(x, d));
/** "=" si el redondeo a d decimales es exacto, "≈" si no. */
const eq = (x, d = 2) => (isExact(x, d) ? "=" : "≈");
const PCT = " %";
/** Porcentaje con un decimal: 0.3 -> "30 %", 1/6 -> "16,7 %". */
const pct = (x) => `${num(x * 100, 1)}${PCT}`;
const pctEq = (x) => eq(x * 100, 1);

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

/* ---------- iconos (SVG propios: los emoji cambian o no existen según el sistema) ---------- */
const Icon = {
  bulb: (p) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z" />
    </svg>
  ),
  coin: (p) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...p}>
      <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" />
    </svg>
  ),
  die: (p) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...p}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" /><circle cx="12" cy="12" r="1.4" fill="currentColor" /><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" />
    </svg>
  ),
  up: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}><path d="M6 15l6-6 6 6" /></svg>
  ),
  down: (p) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}><path d="M6 9l6 6 6-6" /></svg>
  ),
  projector: (p) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      <rect x="2" y="7" width="20" height="10" rx="3" /><circle cx="15" cy="12" r="2.5" /><path d="M6 17v3M18 17v3" />
    </svg>
  ),
  logo: (p) => (
    <svg width="44" height="44" viewBox="0 0 56 56" aria-hidden="true" {...p}>
      <rect x="2" y="2" width="52" height="52" rx="14" fill={C.violet} />
      <circle cx="17" cy="17" r="5" fill="#fff" /><circle cx="28" cy="28" r="5" fill="#fff" /><circle cx="39" cy="39" r="5" fill="#fff" />
    </svg>
  ),
};

/* ---------- componentes base ---------- */
function Btn({ children, onClick, color = C.violet, variant = "solid", active, disabled, style, className, ariaLabel }) {
  const onGold = color === C.gold;
  const strong = onGold ? C.gold : tx(color);
  const onStrong = onGold ? C.ink : "#fff";
  const base = {
    fontFamily: "var(--font-body), sans-serif",
    fontWeight: 800,
    fontSize: 15,
    border: "2px solid transparent",
    borderRadius: 14,
    padding: "9px 16px",
    minHeight: 44,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.45 : 1,
    transition: "transform .12s ease, background .15s ease, box-shadow .15s ease",
    lineHeight: 1.1,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  };
  const solid = { ...base, background: strong, borderColor: strong, color: onStrong, boxShadow: active ? "0 0 0 4px " + color + "44" : "none" };
  const soft = {
    ...base,
    background: active ? strong : color + "1F",
    borderColor: active ? strong : color + "55",
    color: active ? onStrong : tx(color),
  };
  const ghost = { ...base, background: "transparent", color: tx(color) };
  const s = variant === "soft" ? soft : variant === "ghost" ? ghost : solid;
  return (
    <button type="button" className={"az-btn " + (className || "")} onClick={onClick} disabled={disabled}
      aria-pressed={active === undefined ? undefined : !!active} aria-label={ariaLabel}
      style={{ ...s, ...style }}>
      {children}
    </button>
  );
}

function Card({ children, style, accent }) {
  return (
    <section style={{
      background: C.card, borderRadius: 22, padding: "clamp(16px, 4.5vw, 24px)",
      border: "1px solid " + C.line,
      boxShadow: "0 12px 30px -18px rgba(32,41,74,0.35)",
      borderTop: accent ? "5px solid " + accent : "1px solid " + C.line,
      ...style,
    }}>{children}</section>
  );
}

function Takeaway({ children }) {
  return (
    <div style={{
      marginTop: 18, background: "#FFF6E0",
      border: "1px solid #F0D79B", borderRadius: 16, padding: "14px 16px",
      display: "flex", gap: 12, alignItems: "flex-start",
    }}>
      <Icon.bulb style={{ flex: "0 0 22px", color: TXT[C.gold] }} />
      <div style={{ fontSize: 15, color: C.ink, fontWeight: 700, lineHeight: 1.5 }}>{children}</div>
    </div>
  );
}

function Feedback({ ok, children }) {
  return (
    <div role="status" style={{ marginTop: 10, fontWeight: 800, lineHeight: 1.45, color: ok ? TXT[C.green] : TXT[C.red] }}>
      {children}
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
              [below ? "borderBottom" : "borderTop"]: "11px solid " + tx(m.color),
              transition: "left .6s cubic-bezier(.22,1,.36,1)",
            }} />,
            <div key={`l${i}`} className="az-mono" style={{
              position: "absolute", whiteSpace: "nowrap",
              fontSize: 12, fontWeight: 700, color: tx(m.color),
              top: below ? height / 2 + 21 : -22,
              transition: "left .6s cubic-bezier(.22,1,.36,1), right .6s cubic-bezier(.22,1,.36,1)",
              ...labelPos,
            }}>{m.label}</div>,
          ];
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: C.muted, fontWeight: 800 }}>
        <span>0 · imposible</span>{showHalf && <span>½ · igual de probable</span>}<span>seguro · 1</span>
      </div>
    </div>
  );
}

/* ============================================================
   LECCIÓN 1A — ¿Seguro, posible o imposible?
   ============================================================ */
const TIPOS = [
  { k: "seguro", label: "Seguro", c: C.green },
  { k: "posible", label: "Posible", c: C.violet },
  { k: "imposible", label: "Imposible", c: C.red },
];
const SITUACIONES = [
  { t: "Sueltas una pelota y cae al suelo.", a: "seguro", why: "La gravedad siempre la hace caer." },
  { t: "Tiras un dado y sale un 4.", a: "posible", why: "Puede salir el 4, pero también cualquier otro número del 1 al 6." },
  { t: "Tiras un dado normal y sale un 8.", a: "imposible", why: "El dado solo tiene caras del 1 al 6." },
  { t: "Sacas sin mirar una carta de la baraja española y es un as.", a: "posible", why: "Hay 4 ases entre 40 cartas: puede salir o no." },
  { t: "Después del lunes viene el martes.", a: "seguro", why: "El orden de los días no cambia." },
  { t: "Giras una ruleta roja y azul y se para en el verde.", a: "imposible", why: "En esa ruleta no hay ningún trozo verde." },
  { t: "En el sorteo de la clase sale tu nombre.", a: "posible", why: "Puede salir cualquier nombre de la clase." },
  { t: "Al nivel del mar, el agua hierve si llega a 100 °C.", a: "seguro", why: "A nivel del mar siempre hierve a 100 °C." },
];

function AzarSeguro() {
  const [ans, setAns] = useState({});
  const [checked, setChecked] = useState(false);
  const correct = SITUACIONES.filter((s, i) => ans[i] === s.a).length;
  const answered = Object.keys(ans).length;
  const allDone = answered === SITUACIONES.length;
  return (
    <Card accent={C.violet}>
      <h3 className="az-display" style={hStyle}>¿Seguro, posible o imposible?</h3>
      <p style={pStyle}>Lee cada situación y decide. <b>Predice tú primero</b>; cuando las tengas todas, pulsa <i>Comprobar</i>.</p>
      <div style={{ display: "grid", gap: 10 }}>
        {SITUACIONES.map((s, i) => {
          const sel = ans[i];
          const ok = checked && sel === s.a;
          const bad = checked && sel != null && sel !== s.a;
          return (
            <div key={i} style={{
              display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between",
              padding: "10px 12px", borderRadius: 14,
              background: ok ? "#E9FBF4" : bad ? "#FDF0F0" : C.paper,
              border: "1px solid " + (ok ? C.green : bad ? C.red : C.line),
            }}>
              <div style={{ fontWeight: 700, color: C.ink, flex: "1 1 220px" }}>
                {s.t}
                {checked && sel != null && (
                  <span style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: ok ? TXT[C.green] : TXT[C.red], marginTop: 3 }}>
                    {ok ? "✓ Bien. " : `✗ Era ${s.a}. `}<span style={{ color: C.muted }}>{s.why}</span>
                  </span>
                )}
              </div>
              <div role="group" aria-label={s.t} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {TIPOS.map((o) => (
                  <Btn key={o.k} variant="soft" color={o.c} active={sel === o.k} style={{ padding: "8px 12px", fontSize: 14 }}
                    onClick={() => { setAns((a) => ({ ...a, [i]: o.k })); setChecked(false); }}>{o.label}</Btn>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 14, flexWrap: "wrap" }}>
        <Btn color={C.ink} onClick={() => setChecked(true)} disabled={!allDone}>Comprobar</Btn>
        <Btn variant="ghost" color={C.muted} onClick={() => { setAns({}); setChecked(false); }}>Empezar de nuevo</Btn>
        <span role="status" className="az-display" style={{ fontSize: 18, color: C.ink }}>
          {checked ? `Aciertos: ${correct} de ${SITUACIONES.length}` : !allDone && answered > 0 ? `Te faltan ${SITUACIONES.length - answered}` : ""}
        </span>
      </div>
      <Takeaway>Un suceso es <b>seguro</b> si pasa siempre, <b>imposible</b> si no puede pasar nunca y <b>posible</b> si unas veces pasa y otras no. En los posibles es donde manda el <b>azar</b>, y ahí es donde tiene sentido hablar de probabilidad.</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 1B — ¿Qué es más probable? (sin números aún)
   ============================================================ */
function Marble({ color, s = 22 }) {
  return <span aria-hidden="true" style={{ display: "inline-block", width: s, height: s, borderRadius: "50%", margin: 2,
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
  const tieText = tops.join(" y ");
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
              <span style={{ width: 56, fontWeight: 800, color: tx(COLORMAP[k]), textTransform: "capitalize" }}>{k}</span>
              <Btn variant="soft" color={C.ink} ariaLabel={`Quitar una canica ${k}`} onClick={() => set(k, -1)} style={{ padding: "6px 14px", minWidth: 44 }}>−</Btn>
              <span className="az-mono" style={{ width: 22, textAlign: "center", fontWeight: 700 }}>{bag[k]}</span>
              <Btn variant="soft" color={C.ink} ariaLabel={`Añadir una canica ${k}`} onClick={() => set(k, +1)} style={{ padding: "6px 14px", minWidth: 44 }}>+</Btn>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 14, padding: 12, background: C.paper, borderRadius: 14, border: "1px solid " + C.line }}>
        <div style={{ fontWeight: 800, color: C.ink, marginBottom: 6 }}>Predice: ¿qué color es lo más probable sacar?</div>
        <div role="group" aria-label="Tu predicción" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {keys.map((k) => <Btn key={k} variant="soft" color={COLORMAP[k]} active={guess === k} onClick={() => setGuess(k)} style={{ textTransform: "capitalize" }}>{k}</Btn>)}
        </div>
        {guess && total > 0 && (
          <Feedback ok={tops.includes(guess)}>
            {tops.length > 1 && tops.includes(guess)
              ? `¡Bien visto! Hay empate: ${tieText} son igual de probables (son los colores de los que más canicas hay).`
              : tops.includes(guess)
                ? `¡Correcto! El ${guess} es lo más probable porque es el color del que más canicas hay.`
                : tops.length > 1
                  ? `Casi: ${tieText} empatan como los más probables, porque son los colores de los que más canicas hay.`
                  : `Casi: lo más probable es el ${tops[0]}, porque hay más canicas de ese color.`}
          </Feedback>
        )}
      </div>

      {total > 0 && (
        <div style={{ marginTop: 12, fontSize: 15, color: C.ink, lineHeight: 1.8, fontWeight: 600 }}>
          <div>Sacar <b style={{ color: TXT[C.blue] }}>azul</b> es <b>{cmp("azul", "rojo")} probable</b> que sacar <b style={{ color: TXT[C.red] }}>rojo</b>.</div>
          <div>Sacar <b style={{ color: TXT[C.green] }}>verde</b> es <b>{cmp("verde", "azul")} probable</b> que sacar <b style={{ color: TXT[C.blue] }}>azul</b>.</div>
        </div>
      )}
      <Takeaway>Un resultado es <b>más probable</b> que otro si es <b>más fácil que ocurra</b>. Aquí, cuantas más canicas de un color, más fácil sacarlo.</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 2A — Mide la probabilidad (regla de Laplace, dado)
   ============================================================ */
const PIPS = {
  1: [[20, 20]],
  2: [[11, 11], [29, 29]],
  3: [[11, 11], [20, 20], [29, 29]],
  4: [[11, 11], [29, 11], [11, 29], [29, 29]],
  5: [[11, 11], [29, 11], [20, 20], [11, 29], [29, 29]],
  6: [[11, 10], [29, 10], [11, 20], [29, 20], [11, 30], [29, 30]],
};
function DieFace({ n, color }) {
  return (
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
      {PIPS[n].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill={color} />)}
    </svg>
  );
}
const SUCESOS = [
  { label: "Sacar un 5", arr: [5] },
  { label: "Más de 4", arr: [5, 6] },
  { label: "Número par", arr: [2, 4, 6] },
  { label: "Menor que 3", arr: [1, 2] },
  { label: "Sacar un 7", arr: null },
  { label: "Del 1 al 6", arr: [1, 2, 3, 4, 5, 6] },
];
const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

function LaplaceDado() {
  const [sel, setSel] = useState([5]); // caras favorables (1..6)
  const [isSeven, setIsSeven] = useState(false);
  const fav = isSeven ? 0 : sel.length;
  const toggle = (n) => { setIsSeven(false); setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n])); };
  const choose = (arr) => { if (arr === null) { setIsSeven(true); setSel([]); } else { setIsSeven(false); setSel(arr); } };
  const p = fav / 6;
  return (
    <Card accent={C.red}>
      <h3 className="az-display" style={hStyle}>Mide la probabilidad con una fracción</h3>
      <p style={pStyle}>Probabilidad = <b>casos favorables ÷ casos posibles</b>. Toca las caras que cumplen lo que buscas (el <b>suceso</b>) y mira la fracción.</p>

      <div role="group" aria-label="Caras del dado" style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 8, maxWidth: 440, margin: "8px auto 14px" }}>
        {[1, 2, 3, 4, 5, 6].map((n) => {
          const on = !isSeven && sel.includes(n);
          return (
            <button key={n} type="button" onClick={() => toggle(n)} aria-label={`Cara ${n}`} aria-pressed={on} style={{
              aspectRatio: "1", borderRadius: 14, cursor: "pointer", padding: 6,
              border: (on ? "3px solid " + TXT[C.red] : "2px solid rgba(32,41,74,0.18)"),
              background: on ? "#FDECEC" : "#fff",
              boxShadow: on ? "0 0 0 4px " + C.red + "22" : "none", transition: "all .15s",
            }}><DieFace n={n} color={on ? TXT[C.red] : C.ink} /></button>
          );
        })}
      </div>

      <div role="group" aria-label="Sucesos de ejemplo" style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", marginBottom: 14 }}>
        {SUCESOS.map((s) => (
          <Btn key={s.label} variant="soft" color={C.violet} onClick={() => choose(s.arr)}
            active={s.arr === null ? isSeven : !isSeven && sameSet(sel, s.arr)}>{s.label}</Btn>
        ))}
      </div>

      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center", justifyContent: "center", padding: 14, background: C.paper, borderRadius: 16 }}>
        <div style={{ textAlign: "center" }}>
          <div className="az-mono" style={{ fontSize: 40, fontWeight: 700, color: TXT[C.red], lineHeight: 1 }}>
            <span>{fav}</span><div style={{ borderTop: "3px solid " + C.ink, margin: "4px auto", width: 40 }} /><span style={{ color: C.ink }}>6</span>
          </div>
          <div style={{ fontSize: 12.5, color: C.muted, fontWeight: 800, marginTop: 4 }}>favorables ÷ posibles</div>
        </div>
        <div className="az-mono" style={{ fontSize: 22, color: C.ink }}>
          = {frac(fav, 6)} {pctEq(p)} {pct(p)}
          {fav === 0 && <div style={{ fontSize: 14, color: TXT[C.red], fontWeight: 700 }}>{isSeven ? "El 7 no está en el dado → imposible" : "Ninguna cara cumple el suceso → imposible"}</div>}
          {fav === 6 && <div style={{ fontSize: 14, color: TXT[C.green], fontWeight: 700 }}>Siempre se cumple → suceso seguro</div>}
        </div>
      </div>

      <ProbMeter markers={[{ value: p, color: C.red, label: "este suceso" }]} />
      <div style={{ fontSize: 13.5, color: C.muted, fontWeight: 700, marginTop: 8 }}>
        Contar casos funciona <b style={{ color: C.ink }}>porque el dado no está trucado</b>: las 6 caras tienen la misma probabilidad (son equiprobables).
      </div>
      <Takeaway>La probabilidad nunca es menor que <b>0</b> ni mayor que <b>1</b>: los casos favorables no pueden ser más que los posibles.</Takeaway>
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
const RKEYS = ["rojo", "azul", "verde"];
function RuletaTramposa() {
  const [name, setName] = useState("Tramposa");
  const slices = RULETAS[name];
  const [rot, setRot] = useState(0);
  const [counts, setCounts] = useState({ rojo: 0, azul: 0, verde: 0 });
  const [guess, setGuess] = useState(null);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const reset = (n) => { setName(n); setCounts({ rojo: 0, azul: 0, verde: 0 }); setRot(0); setGuess(null); };

  const area = useMemo(() => {
    const a = { rojo: 0, azul: 0, verde: 0 }; slices.forEach((s) => (a[s.key] += s.deg)); return a;
  }, [slices]);
  const sectors = useMemo(() => {
    const s = { rojo: 0, azul: 0, verde: 0 }; slices.forEach((x) => (s[x.key] += 1)); return s;
  }, [slices]);
  const maxArea = Math.max(...RKEYS.map((k) => area[k]));
  const best = RKEYS.filter((k) => area[k] === maxArea);

  const pickWeighted = () => {
    const r = randomUnit() * 360; let acc = 0, chosen = slices[0], cstart = 0;
    for (const s of slices) { if (r < acc + s.deg) { chosen = s; cstart = acc; break; } acc += s.deg; }
    return { key: chosen.key, mid: cstart + randomUnit() * chosen.deg };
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

  return (
    <Card accent={C.green}>
      <h3 className="az-display" style={hStyle}>La ruleta tramposa</h3>
      <p style={pStyle}>¿Es más probable el color que tiene <b>más trozos</b>… o el que ocupa <b>más espacio</b>? Predice y gira para descubrirlo.</p>
      <div role="group" aria-label="Ruletas" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {Object.keys(RULETAS).map((n) => <Btn key={n} variant="soft" color={C.green} active={name === n} onClick={() => reset(n)}>{n}</Btn>)}
      </div>

      <div style={{ display: "flex", gap: 22, flexWrap: "wrap", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 230, height: 230 }}>
          <svg viewBox="0 0 230 230" width="230" height="230" role="img"
            aria-label={`Ruleta ${name}: ` + RKEYS.map((k) => `${k} ${sectors[k]} trozos, ${pct(area[k] / 360)} del área`).join("; ")}>
            {slices.map((s, i) => {
              const a0 = slices.slice(0, i).reduce((sum, x) => sum + x.deg, 0);
              return <path key={i} d={arcPath(115, 115, 110, a0, a0 + s.deg)} fill={COLORMAP[s.key]} stroke="#fff" strokeWidth="2" />;
            })}
            <circle cx="115" cy="115" r="22" fill="#fff" stroke={C.ink} strokeWidth="2" />
          </svg>
          <div aria-hidden="true" style={{
            position: "absolute", top: 8, left: "50%", transform: `translateX(-50%) rotate(${rot}deg)`,
            transformOrigin: "50% 107px", transition: "transform 2.2s cubic-bezier(.18,.9,.2,1)",
          }}>
            <div style={{ width: 0, height: 0, borderLeft: "11px solid transparent", borderRight: "11px solid transparent", borderTop: "26px solid " + C.ink }} />
          </div>
        </div>

        <div style={{ flex: "1 1 240px", minWidth: "min(240px, 100%)" }}>
          <div style={{ fontWeight: 800, color: C.ink, marginBottom: 6 }}>Predice: ¿qué color saldrá más veces?</div>
          <div role="group" aria-label="Tu predicción" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            {RKEYS.map((k) => <Btn key={k} variant="soft" color={COLORMAP[k]} active={guess === k} onClick={() => setGuess(k)} style={{ textTransform: "capitalize" }}>{k}</Btn>)}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            <Btn color={C.green} onClick={spinOnce}>Girar 1 vez</Btn>
            <Btn variant="soft" color={C.green} onClick={() => spinMany(50)}>Girar 50</Btn>
            <Btn variant="ghost" color={C.muted} onClick={() => reset(name)}>Reiniciar</Btn>
          </div>
        </div>
      </div>

      <div className="az-tablewrap" style={{ marginTop: 14 }}>
        <table style={{ width: "100%", minWidth: 440, borderCollapse: "collapse", fontSize: 14 }}>
          <thead><tr style={{ color: C.muted, textAlign: "left" }}>
            <th style={tdH}>Color</th><th style={tdH}>Trozos</th><th style={tdH}>Probabilidad (área)</th><th style={tdH}>Observado</th>
          </tr></thead>
          <tbody>
            {RKEYS.map((k) => (
              <tr key={k} style={{ borderTop: "1px solid " + C.line }}>
                <td style={td}><Marble color={COLORMAP[k]} s={16} /> <b style={{ textTransform: "capitalize" }}>{k}</b></td>
                <td style={td} className="az-mono">{sectors[k]}</td>
                <td style={td} className="az-mono"><b>{frac(area[k], 360)} {pctEq(area[k] / 360)} {pct(area[k] / 360)}</b></td>
                <td style={td} className="az-mono">{total ? `${counts[k]} de ${total} ${pctEq(counts[k] / total)} ${pct(counts[k] / total)}` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="az-scrollhint" aria-hidden="true">Desliza la tabla para ver todas las columnas →</div>
      <div style={{ fontSize: 13.5, color: C.muted, fontWeight: 800, marginTop: 8 }}>Tiradas: {total}</div>

      {guess && total >= 20 && (
        <Feedback ok={best.length > 1 || best.includes(guess)}>
          {best.length > 1
            ? "En esta ruleta los tres colores ocupan lo mismo: a la larga, ninguno sale más que los otros."
            : best.includes(guess)
              ? `¡Bien! El ${guess} sale más porque ocupa más área (${pct(maxArea / 360)} de la ruleta).`
              : `Casi: el ${guess} ${sectors[guess] > sectors[best[0]] ? "tiene más trozos" : "no es el que más ocupa"}, pero el ${best[0]} ocupa más área (${pct(maxArea / 360)} de la ruleta) y por eso sale más.`}
        </Feedback>
      )}
      <Takeaway>En la ruleta «Tramposa», el <b>azul</b> tiene más trozos (3), pero el <b>rojo</b> es más probable porque ocupa <b>la mitad de la ruleta</b>. No cuentes trozos: mira el <b>tamaño</b>. Contar casos solo vale cuando todos son del mismo tamaño.</Takeaway>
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
  const [hist, setHist] = useState([]); // [{ n, f }]
  const theo = mode === "moneda" ? 0.5 : 1 / 6;

  const reset = (m, t) => { setMode(m); if (t) setTarget(t); setCounts({ hit: 0, n: 0 }); setLast([]); setHist([]); };

  const run = (k) => {
    let { hit, n } = counts;
    const newLast = [...last];
    let newHist = [...hist];
    for (let i = 0; i < k; i++) {
      n++;
      let isHit, sym;
      if (mode === "moneda") { isHit = coinFlip(); sym = isHit ? "C" : "X"; }
      else { const f = rollDie(); isHit = f === target; sym = String(f); }
      if (isHit) hit++;
      newLast.push(sym);
      // Guardamos más puntos al principio (donde la línea da saltos) y menos
      // después: el eje horizontal es logarítmico.
      if (n <= 20 || i === k - 1 || n % Math.max(1, Math.floor(n / 25)) === 0) newHist.push({ n, f: hit / n });
    }
    if (newHist.length > 400) newHist = newHist.filter((p, j) => j % 2 === 0 || j === newHist.length - 1);
    setCounts({ hit, n });
    setLast(newLast.slice(-14));
    setHist(newHist);
  };

  const rel = counts.n ? counts.hit / counts.n : 0;

  // Gráfica: x = número de lanzamientos (escala logarítmica), y = frecuencia relativa.
  const W = 520, H = 200, L = 46, R = 12, T = 12, B = 40;
  const pw = W - L - R, ph = H - T - B;
  const pow = Math.max(1, Math.ceil(Math.log10(Math.max(10, counts.n))));
  const yMax = mode === "moneda" || hist.some((p) => p.f > 0.5) ? 1 : 0.5;
  const xOf = (n) => L + (Math.log10(n) / pow) * pw;
  const yOf = (f) => T + (1 - f / yMax) * ph;
  const path = hist.length > 1 ? hist.map((p, i) => `${i === 0 ? "M" : "L"} ${xOf(p.n).toFixed(1)} ${yOf(p.f).toFixed(1)}`).join(" ") : "";
  const yTicks = Array.from({ length: 6 }, (_, i) => (yMax / 5) * i);
  const xTicks = Array.from({ length: pow + 1 }, (_, i) => 10 ** i);
  const isHitSym = (s) => (mode === "moneda" ? s === "C" : Number(s) === target);

  return (
    <Card accent={C.violet}>
      <h3 className="az-display" style={hStyle}>El gran experimento</h3>
      <p style={pStyle}>La gran pregunta: si lanzas <b>muchísimas</b> veces, ¿a qué se parece lo que ves? Lanza y observa la línea.</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
        <Btn variant="soft" color={C.violet} active={mode === "moneda"} onClick={() => reset("moneda")}><Icon.coin />Moneda</Btn>
        <Btn variant="soft" color={C.violet} active={mode === "dado"} onClick={() => reset("dado")}><Icon.die />Dado</Btn>
        {mode === "dado" && (
          <span role="group" aria-label="Cara que buscas" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6, marginLeft: 6, rowGap: 8 }}>
            <span style={{ fontWeight: 800, color: C.muted, fontSize: 14 }}>busco el</span>
            {[1, 2, 3, 4, 5, 6].map((f) => (
              <button key={f} type="button" aria-pressed={target === f} onClick={() => reset("dado", f)} style={{
                width: 44, height: 44, borderRadius: 11, cursor: "pointer", fontWeight: 800, fontSize: 16,
                border: "2px solid " + (target === f ? TXT[C.violet] : C.line),
                background: target === f ? TXT[C.violet] : "#fff", color: target === f ? "#fff" : C.ink,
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
          <div style={statLabel}>{mode === "moneda" ? "Caras" : `Veces que salió el ${target}`}</div>
          <div className="az-mono" style={{ fontSize: 30, fontWeight: 700, color: C.ink }}>{counts.hit} <span style={{ fontSize: 18, color: C.muted }}>de {counts.n}</span></div>
          <div style={{ ...statLabel, marginTop: 6 }}>Frecuencia relativa</div>
          <div className="az-mono" style={{ fontSize: 30, fontWeight: 700, color: TXT[C.violet] }}>{counts.n ? pct(rel) : "—"}</div>
          <div style={{ ...statLabel, marginTop: 6 }}>Probabilidad teórica</div>
          <div className="az-mono" style={{ fontSize: 20, fontWeight: 700, color: TXT[C.green] }}>{mode === "moneda" ? `1/2 = 50${PCT}` : `1/6 ≈ 16,7${PCT}`}</div>
        </div>
        <figure style={{ flex: "2 1 320px", minWidth: "min(280px, 100%)", margin: 0 }}>
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img"
            aria-label={counts.n ? `Gráfica: tras ${counts.n} lanzamientos la frecuencia relativa es ${pct(rel)}; la probabilidad teórica es ${mode === "moneda" ? "50 %" : "16,7 %"}.` : "Gráfica vacía: todavía no has lanzado."}
            style={{ background: "#F6F8FC", borderRadius: 12, border: "1px solid " + C.line, display: "block" }}>
            {yTicks.map((v) => (
              <g key={v}>
                <line x1={L} x2={W - R} y1={yOf(v)} y2={yOf(v)} stroke={C.line} />
                <text x={L - 6} y={yOf(v) + 4} textAnchor="end" fontSize="11" fill={C.muted} fontWeight="700" style={{ fontFamily: "var(--font-mono), monospace" }}>{Math.round(v * 100)}%</text>
              </g>
            ))}
            {xTicks.map((v) => (
              <g key={v}>
                <line x1={xOf(v)} x2={xOf(v)} y1={T} y2={T + ph} stroke={C.line} />
                <text x={xOf(v)} y={T + ph + 15} textAnchor="middle" fontSize="11" fill={C.muted} fontWeight="700" style={{ fontFamily: "var(--font-mono), monospace" }}>{v.toLocaleString("es-ES")}</text>
              </g>
            ))}
            <line x1={L} x2={L} y1={T} y2={T + ph} stroke={C.ink} strokeWidth="1.5" />
            <line x1={L} x2={W - R} y1={T + ph} y2={T + ph} stroke={C.ink} strokeWidth="1.5" />
            <line x1={L} y1={yOf(theo)} x2={W - R} y2={yOf(theo)} stroke={TXT[C.green]} strokeWidth="2" strokeDasharray="6 5" />
            <text x={W - R - 4} y={yOf(theo) - 6} textAnchor="end" fontSize="12" fill={TXT[C.green]} fontWeight="700" style={{ fontFamily: "var(--font-mono), monospace" }}>teórica</text>
            {path && <path d={path} fill="none" stroke={TXT[C.violet]} strokeWidth="2.5" strokeLinejoin="round" />}
            {hist.length > 0 && <circle cx={xOf(hist[hist.length - 1].n)} cy={yOf(hist[hist.length - 1].f)} r="4" fill={TXT[C.violet]} />}
            <text x={L + pw / 2} y={H - 6} textAnchor="middle" fontSize="12" fill={C.muted} fontWeight="800">número de lanzamientos</text>
          </svg>
          <figcaption style={{ fontSize: 12.5, color: C.muted, fontWeight: 700, textAlign: "center", marginTop: 4 }}>Al principio la línea da saltos; con muchos lanzamientos suele acercarse a la teórica.</figcaption>
        </figure>
      </div>

      <div style={{ marginTop: 14, padding: 12, background: C.paper, borderRadius: 12, border: "1px solid " + C.line }}>
        <div style={{ fontWeight: 800, color: C.ink, fontSize: 14, marginBottom: 6 }}>
          Últimas tiradas{mode === "moneda" ? " (C = cara, X = cruz)" : ""}:
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {last.length === 0 ? <span style={{ color: C.muted }}>—</span> : last.map((s, i) => (
            <span key={i} className="az-mono" style={{
              width: 28, height: 28, display: "grid", placeItems: "center", borderRadius: 8, fontWeight: 700,
              background: isHitSym(s) ? TXT[C.violet] : "#fff",
              color: isHitSym(s) ? "#fff" : C.muted,
              border: "1px solid " + C.line,
            }}>{s}</span>
          ))}
        </div>
        <div style={{ fontSize: 13.5, color: C.muted, fontWeight: 700, marginTop: 8 }}>
          Aunque veas una racha, la próxima tirada vuelve a tener la misma probabilidad: <b style={{ color: C.ink }}>{mode === "moneda" ? "la moneda no se acuerda" : "el dado no se acuerda"}</b> de lo anterior.
        </div>
      </div>
      <Takeaway>Este es el <b>puente</b> entre probabilidad y estadística: con pocas tiradas manda el azar, pero con muchísimas la <b>frecuencia relativa</b> suele acercarse a la <b>probabilidad teórica</b>.</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 3A — Tablero de frecuencias
   ============================================================ */
const DEPS = [{ k: "Fútbol", c: C.green }, { k: "Baloncesto", c: C.gold }, { k: "Natación", c: C.blue }, { k: "Tenis", c: C.red }];
const VACIO = { Fútbol: 0, Baloncesto: 0, Natación: 0, Tenis: 0 };
/** Frecuencia relativa como "votos/total = decimal = porcentaje" (sin simplificar: así se ve de dónde sale). */
function relText(v, N) {
  const d = v / N;
  const d3 = round(d, 3);
  return `${v}/${N} ${eq(d, 3)} ${dec(d3)} = ${num(d3 * 100, 1)}${PCT}`;
}
function TableroFrecuencias() {
  const [v, setV] = useState(VACIO);
  const N = Object.values(v).reduce((a, b) => a + b, 0);
  const add = (k, d) => setV((s) => ({ ...s, [k]: Math.max(0, s[k] + d) }));
  const ejemplo = () => setV({ Fútbol: 12, Baloncesto: 6, Natación: 14, Tenis: 8 });
  const roundedSum = N ? round(DEPS.reduce((a, d) => a + round(v[d.k] / N, 3) * 100, 0), 1) : 0;
  return (
    <Card accent={C.blue}>
      <h3 className="az-display" style={hStyle}>Tablero de frecuencias</h3>
      <p style={pStyle}>Haz tu propia encuesta: pulsa para añadir votos. La <b>frecuencia absoluta</b> es cuántos votos tiene cada opción; la <b>relativa</b>, qué parte del total son: <b>votos ÷ total</b>.</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {DEPS.map((d) => <Btn key={d.k} color={d.c} onClick={() => add(d.k, 1)}>+ {d.k}</Btn>)}
        <Btn variant="ghost" color={C.muted} onClick={ejemplo}>Ejemplo de la clase</Btn>
        <Btn variant="ghost" color={C.muted} onClick={() => setV(VACIO)}>Vaciar</Btn>
      </div>
      <div className="az-tablewrap">
        <table style={{ width: "100%", minWidth: 480, borderCollapse: "collapse", fontSize: 14.5 }}>
          <thead><tr style={{ color: C.muted, textAlign: "left" }}>
            <th style={tdH}>Deporte</th><th style={{ ...tdH, width: "28%" }}>Votos</th><th style={tdH}>Absoluta</th><th style={tdH}>Relativa</th>
          </tr></thead>
          <tbody>
            {DEPS.map((d) => (
              <tr key={d.k} style={{ borderTop: "1px solid " + C.line }}>
                <td style={td}><b>{d.k}</b> <button type="button" className="az-tap" aria-label={`Quitar un voto a ${d.k}`} disabled={!v[d.k]} onClick={() => add(d.k, -1)} style={miniBtn}>−</button></td>
                <td style={td}><div style={{ height: 14, width: N ? `${(v[d.k] / N) * 100}%` : 0, minWidth: v[d.k] ? 6 : 0, background: d.c, borderRadius: 7, transition: "width .3s" }} /></td>
                <td style={td} className="az-mono"><b>{v[d.k]}</b></td>
                <td style={td} className="az-mono">{N ? relText(v[d.k], N) : "—"}</td>
              </tr>
            ))}
            <tr style={{ borderTop: "2px solid " + C.ink }}>
              <td style={td}><b>Total</b></td><td style={td}></td>
              <td style={td} className="az-mono"><b>{N}</b></td>
              <td style={td} className="az-mono"><b>{N ? `${N}/${N} = 1 = 100${PCT}` : "—"}</b></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="az-scrollhint" aria-hidden="true">Desliza la tabla para ver todas las columnas →</div>
      {N > 0 && (
        <div style={{ display: "grid", gap: 6, marginTop: 12, padding: "12px 14px", background: C.paper, borderRadius: 14, fontSize: 14, fontWeight: 700 }}>
          <div style={{ fontWeight: 800, color: C.ink }}>Compruébalo tú</div>
          <div className="az-mono" style={{ color: TXT[C.green] }}>{DEPS.map((d) => v[d.k]).join(" + ")} = {N} ✓ coincide con el total</div>
          <div className="az-mono" style={{ color: TXT[C.green] }}>Las relativas suman {N}/{N} = 1 = 100{PCT} ✓</div>
          {Math.abs(roundedSum - 100) > 1e-9 && (
            <div style={{ color: C.muted }}>Ojo: al redondear, los porcentajes de la tabla suman {dec(roundedSum)}{PCT}. No es un error de la tabla: es el redondeo.</div>
          )}
        </div>
      )}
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
        <div className="az-mono" style={{ fontWeight: 700, marginTop: 6 }}>{rel ? `${val}/${tot} = ${frac(val, tot)}` : val}</div>
        <div style={{ fontSize: 13, color: C.muted, fontWeight: 800 }}>{label}</div>
      </div>
    );
  };
  return (
    <Card accent={C.gold}>
      <h3 className="az-display" style={hStyle}>¿Valen lo mismo «5 votos»?</h3>
      <p style={pStyle}>Eva preguntó a <b>10</b> personas; Juan, a <b>30</b>. En las dos encuestas hubo una opción con <b>5 votos</b>. Cambia la vista y mira qué pasa.</p>
      <div role="group" aria-label="Tipo de frecuencia" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <Btn variant="soft" color={C.gold} active={!rel} onClick={() => setView("absoluta")}>Frecuencia absoluta</Btn>
        <Btn variant="soft" color={C.gold} active={rel} onClick={() => setView("relativa")}>Frecuencia relativa</Btn>
      </div>
      <div style={{ display: "flex", gap: 30, flexWrap: "wrap", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div className="az-display" style={{ color: TXT[C.blue], fontSize: 18, marginBottom: 8 }}>Eva · Playa (de 10)</div>
          {bar(5, 10, C.blue, rel ? "la mitad" : "5 votos")}
        </div>
        <div style={{ textAlign: "center" }}>
          <div className="az-display" style={{ color: TXT[C.red], fontSize: 18, marginBottom: 8 }}>Juan · Ciudad (de 30)</div>
          {bar(5, 30, C.red, rel ? "un sexto" : "5 votos")}
        </div>
      </div>
      <div role="status" style={{ marginTop: 14, textAlign: "center", fontWeight: 800, color: C.ink }}>
        {rel
          ? "¡Aquí se ve! Los mismos 5 votos son la mitad para Eva, pero solo un sexto para Juan."
          : "En frecuencia absoluta las dos barras son iguales… pero ¿significan lo mismo? Cambia a relativa."}
      </div>
      <Takeaway>Por eso existe la <b>frecuencia relativa</b>: los votos sueltos no se pueden comparar entre encuestas de distinto tamaño; la relativa sí, porque lo pone «en partes del total».</Takeaway>
    </Card>
  );
}

/* ============================================================
   LECCIÓN 4 — Laboratorio de media y moda
   ============================================================ */
function Stepper({ value, onDown, onUp, labelDown, labelUp, color = C.violet }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Btn variant="soft" color={color} ariaLabel={labelDown} onClick={onDown} style={{ width: 44, padding: 0, fontSize: 20 }}>−</Btn>
      <span className="az-mono" aria-live="polite" style={{ minWidth: 56, textAlign: "center", fontSize: 24, fontWeight: 700, color: tx(color) }}>{value}</span>
      <Btn variant="soft" color={color} ariaLabel={labelUp} onClick={onUp} style={{ width: 44, padding: 0, fontSize: 20 }}>+</Btn>
    </div>
  );
}

function MediaModaLab() {
  const [bars, setBars] = useState([3, 6, 2, 6, 4]);
  const [equal, setEqual] = useState(false);
  const [pred, setPred] = useState(5);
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
  const randomize = () => { setEqual(false); setBars((b) => b.map(() => randomIn(1, 9))); };
  const maxH = Math.max(10, ...bars, Math.ceil(mean));
  const PH = 170;
  const meanShort = `${eq(mean, 1) === "≈" ? "≈ " : ""}${num(mean, 1)}`;
  const close = Math.abs(pred - mean) < 0.5;
  return (
    <Card accent={C.green}>
      <h3 className="az-display" style={hStyle}>Laboratorio de media y moda</h3>
      <p style={pStyle}>Sube y baja las torres. La <b>moda</b> es la altura que más se repite. La <b>media</b> es lo que tendría cada torre si repartiéramos los bloques por igual.</p>

      <div className="az-tablewrap" style={{ background: "linear-gradient(180deg,#FBFCFF,#F1F4FA)", borderRadius: 16, border: "1px solid " + C.line }}>
        <div className="az-torres" style={{ position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "center", height: PH + 130, width: "max-content", minWidth: "100%", margin: "0 auto" }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 22 + (mean / maxH) * PH, height: 0, borderTop: "2px dashed " + TXT[C.violet], zIndex: 2 }}>
            <span className="az-mono" style={{ position: "absolute", right: 6, top: -20, color: TXT[C.violet], fontWeight: 700, fontSize: 13, background: "#fff", padding: "0 4px", borderRadius: 6 }}>media {meanShort}</span>
          </div>
          {bars.map((b, i) => {
            const h = (equal ? mean : b) / maxH * PH;
            const isMode = modes.includes(b) && !equal;
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <button type="button" className="az-step" aria-label={`Subir torre ${i + 1}`} onClick={() => setBar(i, +1)} style={stepBtn}><Icon.up /></button>
                  <button type="button" className="az-step" aria-label={`Bajar torre ${i + 1}`} onClick={() => setBar(i, -1)} style={stepBtn}><Icon.down /></button>
                </div>
                <div className="az-mono" style={{ fontWeight: 700, color: isMode ? TXT[C.gold] : C.ink, fontSize: 13 }}>{equal ? meanShort : b}</div>
                <div className="az-torre" style={{
                  height: Math.max(2, h), borderRadius: "8px 8px 3px 3px",
                  background: isMode ? `linear-gradient(180deg,${C.gold},#E59B17)` : `linear-gradient(180deg,${C.violet},#4B36C9)`,
                  transition: "height .6s cubic-bezier(.22,1,.36,1), background .3s",
                }} />
                <div style={{ height: 16, fontSize: 11, fontWeight: 800, color: TXT[C.gold] }}>{isMode ? "moda" : ""}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
        <Btn variant="soft" color={C.ink} onClick={addBar}>+ torre</Btn>
        <Btn variant="soft" color={C.ink} onClick={delBar}>− torre</Btn>
        <Btn variant="ghost" color={C.muted} onClick={randomize}>Torres al azar</Btn>
      </div>

      <div style={{ marginTop: 14, padding: 14, background: C.violetSoft, borderRadius: 16, display: "grid", gap: 10 }}>
        <div style={{ fontWeight: 800, color: C.ink }}>Predice: si repartimos los bloques por igual, ¿qué altura tendría cada torre?</div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <Stepper value={num(pred, 1)} labelDown="Bajar predicción" labelUp="Subir predicción"
            onDown={() => setPred((p) => Math.max(0, p - 0.5))} onUp={() => setPred((p) => Math.min(10, p + 0.5))} />
          <Btn color={C.violet} onClick={() => setEqual((e) => !e)}>{equal ? "Volver a las torres" : "Igualar y comprobar"}</Btn>
        </div>
        {equal && (
          <Feedback ok={close}>
            {close
              ? `¡Muy cerca! Predijiste ${num(pred, 1)} y la media es ${num(mean)}.`
              : `Predijiste ${num(pred, 1)}, pero al repartir cada torre queda en ${num(mean)}. Fíjate en la línea de la media.`}
          </Feedback>
        )}
      </div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 14 }}>
        <div style={statBox}>
          <div style={statLabel}>Media (promedio)</div>
          <div className="az-mono" style={{ fontSize: 24, fontWeight: 700, color: TXT[C.violet] }}>{sum} ÷ {bars.length} {eq(mean)} {num(mean)}</div>
        </div>
        <div style={statBox}>
          <div style={statLabel}>Moda (lo más repetido)</div>
          <div className="az-mono" style={{ fontSize: 24, fontWeight: 700, color: TXT[C.gold] }}>{modes.length ? modes.join(" y ") : "no hay moda"}</div>
        </div>
      </div>
      <Takeaway>La <b>media</b> contesta «¿cuánto tocaría a cada uno si repartiéramos por igual?» (necesita números). La <b>moda</b> contesta «¿qué es lo más frecuente?» y puede haber <b>varias</b>… o ninguna. Cuando la división no es exacta escribimos <b>≈</b> (aproximadamente).</Takeaway>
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
  const [sel, setSel] = useState([]); // índices que el alumno predice como centrales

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
  const midVals = medianIdx.map((i) => sorted[i]);

  const restart = () => { setOrdenado(false); setSel([]); };
  const set = (i, d) => { setData((arr) => arr.map((x, j) => (j === i ? Math.max(0, Math.min(40, x + d)) : x))); restart(); };
  const addV = () => { setData((a) => (a.length < 9 ? [...a, 6] : a)); restart(); };
  const delV = () => { setData((a) => (a.length > 2 ? a.slice(0, -1) : a)); restart(); };
  const preset = (k) => { setData(PRESETS_MR[k]); restart(); };
  const pick = (i) => setSel((s) => {
    if (s.includes(i)) return s.filter((x) => x !== i);
    const next = [...s, i];
    return next.slice(-medianIdx.length);
  });

  const selVals = sel.map((i) => data[i]).sort((a, b) => a - b);
  const right = selVals.length === midVals.length && selVals.every((v, k) => v === midVals[k]);
  const midWords = odd ? `queda el ${medianaVal}` : `quedan el ${midVals[0]} y el ${midVals[1]}`;
  const view = ordenado ? sorted : data;

  return (
    <Card accent={C.gold}>
      <h3 className="az-display" style={hStyle}>Mediana y rango</h3>
      <p style={pStyle}>La <b>mediana</b> es el valor que queda <b>justo en el medio</b> al ordenar los datos. El <b>rango</b> mide cuánto se separan: <b>mayor − menor</b>.</p>

      <div role="group" aria-label="Grupos de datos" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        {Object.keys(PRESETS_MR).map((k) => <Btn key={k} variant="soft" color={C.gold} active={sameSeq(data, PRESETS_MR[k])} onClick={() => preset(k)}>{k}</Btn>)}
      </div>

      {!ordenado && (
        <div style={{ fontWeight: 800, color: C.ink, marginBottom: 8 }}>
          Predice: {odd ? "toca el número que crees que quedará en el medio." : `hay ${n} datos (número par): toca los dos que crees que quedarán en el medio.`}
        </div>
      )}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "flex-end", padding: 14, background: "linear-gradient(180deg,#FFFDF6,#FFF7E6)", border: "1px solid " + C.line, borderRadius: 16, minHeight: 100 }}>
        {view.map((v, i) => {
          const isMedian = ordenado && medianIdx.includes(i);
          const isMin = ordenado && i === 0;
          const isMax = ordenado && i === n - 1;
          const edge = (isMin || isMax) && !isMedian;
          const chosen = !ordenado && sel.includes(i);
          const chip = {
            width: 52, height: 52, display: "grid", placeItems: "center", borderRadius: 12, fontWeight: 700, fontSize: 18,
            background: isMedian ? C.gold : edge ? C.violetSoft : chosen ? "#FFF3D6" : "#fff",
            color: C.ink,
            border: "2px solid " + (isMedian ? "#C98A10" : edge ? TXT[C.violet] : chosen ? TXT[C.gold] : C.line),
            boxShadow: isMedian || chosen ? "0 0 0 4px " + C.gold + "40" : "none",
            transition: "all .3s",
          };
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              {!ordenado && (
                <div style={{ display: "flex", gap: 3 }}>
                  <button type="button" className="az-step" aria-label={`Subir el dato ${i + 1}`} onClick={() => set(i, +1)} style={{ ...stepBtn, width: 26 }}><Icon.up /></button>
                  <button type="button" className="az-step" aria-label={`Bajar el dato ${i + 1}`} onClick={() => set(i, -1)} style={{ ...stepBtn, width: 26 }}><Icon.down /></button>
                </div>
              )}
              {ordenado
                ? <div className="az-mono" style={chip}>{v}</div>
                : <button type="button" className="az-mono" aria-pressed={chosen} aria-label={`Predecir el ${v}`} onClick={() => pick(i)} style={{ ...chip, cursor: "pointer" }}>{v}</button>}
              <div style={{ height: 14, fontSize: 11, fontWeight: 800, color: isMedian ? TXT[C.gold] : TXT[C.violet] }}>
                {isMedian ? "medio" : edge ? (isMin ? "menor" : "mayor") : ""}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
        {ordenado
          ? <Btn color={C.gold} onClick={restart}>Volver a predecir</Btn>
          : <Btn color={C.gold} onClick={() => setOrdenado(true)} disabled={sel.length === 0}>Ordenar y comprobar</Btn>}
        <Btn variant="soft" color={C.ink} onClick={addV}>+ dato</Btn>
        <Btn variant="soft" color={C.ink} onClick={delV}>− dato</Btn>
      </div>

      {ordenado && (
        <Feedback ok={right}>
          {right ? `¡Bien predicho! Al ordenar, en el medio ${midWords}.` : `Casi. Al ordenar, en el medio ${midWords}. Tú habías elegido ${selVals.join(" y ")}.`}
        </Feedback>
      )}

      {ordenado && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 16 }}>
          <div style={statBox}>
            <div style={statLabel}>Mediana (el del medio)</div>
            <div className="az-mono" style={{ fontSize: 22, fontWeight: 700, color: TXT[C.gold] }}>
              {odd ? dec(medianaVal) : `(${sorted[mid - 1]} + ${sorted[mid]}) ÷ 2 = ${num(medianaVal)}`}
            </div>
            <div style={{ fontSize: 13, color: C.muted, fontWeight: 700, marginTop: 2 }}>
              {odd ? `Hay ${n} datos (número impar): es el del centro.` : `Hay ${n} datos (número par): se hace la media de los dos del medio.`}
            </div>
          </div>
          <div style={statBox}>
            <div style={statLabel}>Rango (mayor − menor)</div>
            <div className="az-mono" style={{ fontSize: 22, fontWeight: 700, color: TXT[C.violet] }}>{max} − {min} = {rango}</div>
          </div>
          <div style={statBox}>
            <div style={statLabel}>Media (para comparar)</div>
            <div className="az-mono" style={{ fontSize: 22, fontWeight: 700, color: C.ink }}>{sum} ÷ {n} {eq(mean)} {num(mean)}</div>
          </div>
        </div>
      )}

      {ordenado && Math.abs(mean - medianaVal) >= 2 && (
        <div style={{ marginTop: 12, padding: 12, background: C.paper, borderRadius: 12, border: "1px solid " + C.line, fontWeight: 700, color: C.ink, lineHeight: 1.5 }}>
          Fíjate: la <b>media</b> ({num(mean)}) y la <b>mediana</b> ({num(medianaVal)}) salen muy distintas. Un dato muy {max - medianaVal > medianaVal - min ? "grande" : "pequeño"} «tira» de la media, pero la mediana, como solo mira el del centro, casi no se entera.
        </div>
      )}

      <Takeaway>Para la <b>mediana</b> hay que <b>ordenar primero</b>. Si hay un número <b>impar</b> de datos, es el del centro; si es <b>par</b>, se hace la media de los dos centrales. El <b>rango</b> nos dice si los datos están muy juntos o muy separados.</Takeaway>
    </Card>
  );
}
const sameSeq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/* ============================================================
   ESTILOS COMPARTIDOS
   ============================================================ */
const hStyle = { fontSize: "clamp(19px, 5.5vw, 22px)", color: C.ink, margin: "0 0 6px" };
const pStyle = { fontSize: 15.5, color: C.muted, fontWeight: 600, margin: "0 0 16px", lineHeight: 1.55, maxWidth: "70ch" };
const td = { padding: "9px 8px", color: C.ink };
const tdH = { padding: "6px 8px", fontWeight: 800, fontSize: 12.5, textTransform: "uppercase", letterSpacing: 0.4 };
const statBox = { flex: "1 1 200px", background: C.paper, borderRadius: 14, border: "1px solid " + C.line, padding: "12px 16px" };
const statLabel = { fontSize: 13, color: C.muted, fontWeight: 800 };
const miniBtn = { marginLeft: 6, border: "1px solid " + C.line, background: "#fff", borderRadius: 8, cursor: "pointer", fontWeight: 800, color: C.muted, width: 32, height: 32, fontSize: 16, verticalAlign: "middle", touchAction: "manipulation", position: "relative" };
const stepBtn = { border: "1px solid " + C.line, background: "#fff", borderRadius: 8, cursor: "pointer", color: C.ink, lineHeight: 1, touchAction: "manipulation", position: "relative", display: "grid", placeItems: "center", padding: 0 };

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
const LESSON_IDS = LESSONS.map((l) => l.id);

const store = {
  get(k) { try { return window.localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { window.localStorage.setItem(k, v); } catch { /* sin almacenamiento: no pasa nada */ } },
};

export default function App() {
  const [active, setActive] = useState("inicio");
  const [proyector, setProyector] = useState(false);
  const topRef = useRef(null);
  const firstRender = useRef(true);

  // Recupera la última lección y el modo proyector (solo en el navegador).
  useEffect(() => {
    const saved = store.get("az-leccion");
    const proj = store.get("az-proyector") === "1";
    if ((saved && LESSON_IDS.includes(saved) && saved !== "inicio") || proj) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza con localStorage tras hidratar
      if (saved && LESSON_IDS.includes(saved)) setActive(saved);
      if (proj) setProyector(true);
    }
  }, []);

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    store.set("az-leccion", active);
    topRef.current && topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [active]);

  const toggleProyector = () => setProyector((p) => { store.set("az-proyector", p ? "0" : "1"); return !p; });

  // Las lecciones no se desmontan al cambiar de pestaña: así no se pierde lo hecho.
  const panel = (id, content) => (
    <div hidden={active !== id} style={{ display: active === id ? "grid" : "none", gap: 18 }}>{content}</div>
  );

  return (
    <div className={"az-app" + (proyector ? " az-proj" : "")} ref={topRef} style={{ minHeight: "100%", color: C.ink }}>
      <style>{`
        .az-app{font-family:var(--font-body),system-ui,sans-serif;background-color:${C.paper};
          background-image:linear-gradient(${C.line} 1px,transparent 1px),linear-gradient(90deg,${C.line} 1px,transparent 1px);
          background-size:26px 26px;}
        .az-app *{box-sizing:border-box;}
        .az-app button{font-family:inherit;}
        .az-app ::selection{background:#D9D1FF;}
        .az-app :focus-visible{outline:3px solid ${C.violet};outline-offset:2px;}
        .az-btn:not(:disabled):active{transform:scale(0.96);}
        .az-app button:disabled{cursor:not-allowed;opacity:0.45;}
        /* Menú: en móvil se desliza en horizontal (con un degradado que avisa de que hay más);
           en pantallas anchas caben las 6 pestañas y se reparten en varias líneas si hace falta. */
        .az-nav{display:flex;gap:8px;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;
          padding-right:40px;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 40px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 40px),transparent);}
        .az-nav::-webkit-scrollbar{display:none;}
        @media (min-width:760px){.az-nav{flex-wrap:wrap;overflow:visible;padding-right:0;-webkit-mask-image:none;mask-image:none;}}
        .az-tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch;contain:inline-size;}
        .az-scrollhint{display:none;font-size:12.5px;font-weight:800;color:${C.muted};margin-top:4px;}
        @media (max-width:520px){.az-scrollhint{display:block;}}
        /* Contenido dentro de la zona segura (notch, esquinas y barra de inicio en PWA standalone) */
        .az-main{max-width:1060px;margin:0 auto;
          padding:calc(26px + env(safe-area-inset-top,0px)) calc(18px + env(safe-area-inset-right,0px)) calc(60px + env(safe-area-inset-bottom,0px)) calc(18px + env(safe-area-inset-left,0px));}
        /* Modo proyector: todo más grande para leerlo desde el fondo de la clase */
        .az-proj .az-main{zoom:1.25;max-width:1060px;}
        @media (max-width:699px){.az-projbtn{display:none !important;}}
        /* Franja fija que pinta el fondo bajo la barra de estado en standalone (altura 0 en navegador normal) */
        .az-statusbar{position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top,0px);
          background:rgba(238,242,248,0.92);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);
          z-index:20;pointer-events:none;}
        /* Halos táctiles: amplían la zona pulsable hasta ~44px sin cambiar el aspecto */
        .az-tap,.az-step{position:relative;}
        .az-tap::after{content:"";position:absolute;inset:-6px;}
        .az-step::after{content:"";position:absolute;inset:-3px -2px;}
        .az-step{width:44px;height:34px;}
        .az-torres{gap:12px;padding:10px 14px 0;}
        .az-torre{width:34px;}
        /* A 320-360px las 5 torres por defecto no caben: encogemos lo justo para
           que quepan sin scroll y la etiqueta de la media siga a la vista. */
        @media (max-width:359px){
          .az-step{width:34px;}
          .az-torres{gap:8px;padding:10px 10px 0;}
          .az-torre{width:30px;}
        }
        @media (prefers-reduced-motion: reduce){.az-app *{transition:none !important;animation:none !important;scroll-behavior:auto !important;}}
      `}</style>

      <div className="az-statusbar" aria-hidden="true" />

      <div className="az-main">
        {/* HERO */}
        <header style={{ marginBottom: 18, display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 14, alignItems: "center", minWidth: 0 }}>
            <Icon.logo style={{ flex: "0 0 auto" }} />
            <div style={{ minWidth: 0 }}>
              <h1 className="az-display" style={{ fontSize: "clamp(28px, 8.5vw, 42px)", lineHeight: 1.05, margin: 0, color: C.ink, fontWeight: 700 }}>
                El laboratorio del azar
              </h1>
              <p style={{ fontSize: "clamp(15px, 4.3vw, 16.5px)", color: C.muted, fontWeight: 600, maxWidth: 640, lineHeight: 1.5, margin: "4px 0 0" }}>
                6º de primaria · Probabilidad y estadística. Cada actividad: <b style={{ color: C.ink }}>predices</b>, <b style={{ color: C.ink }}>compruebas</b> y <b style={{ color: C.ink }}>entiendes por qué</b>.
              </p>
            </div>
          </div>
          <Btn variant={proyector ? "solid" : "ghost"} color={C.ink} active={proyector} onClick={toggleProyector}
            className="az-projbtn" style={{ border: "2px solid " + C.ink }}>
            <Icon.projector />Modo proyector
          </Btn>
        </header>

        {/* NAV */}
        <nav aria-label="Lecciones" className="az-nav" style={{ marginBottom: 24, position: "sticky", top: "env(safe-area-inset-top, 0px)", zIndex: 10, background: C.paper + "EE", padding: "8px 0", backdropFilter: "blur(4px)" }}>
          {LESSONS.map((l) => {
            const on = active === l.id;
            const strong = l.color === C.gold ? C.gold : tx(l.color);
            return (
              <button key={l.id} type="button" onClick={() => setActive(l.id)} aria-current={on ? "page" : undefined} style={{
                display: "flex", alignItems: "center", gap: 7, cursor: "pointer",
                fontFamily: "var(--font-display), sans-serif", fontWeight: 600, fontSize: 15,
                padding: "8px 14px", minHeight: 44, borderRadius: 999, transition: "all .15s",
                flex: "0 0 auto", whiteSpace: "nowrap",
                border: "2px solid " + strong, background: on ? strong : "#fff", color: on ? (l.color === C.gold ? C.ink : "#fff") : tx(l.color),
              }}>
                {l.n && <span className="az-mono" style={{
                  width: 22, height: 22, display: "grid", placeItems: "center", borderRadius: "50%", fontSize: 12,
                  background: on ? "#ffffff44" : l.color + "22",
                }}>{l.n}</span>}
                {l.title}
              </button>
            );
          })}
        </nav>

        {/* CONTENIDO */}
        {panel("inicio", <>
          <Card accent={C.violet}>
            <h2 className="az-display" style={hStyle}>La idea más importante de todo el tema</h2>
            <p style={pStyle}>Cuando no podemos saber seguro qué va a pasar, lo medimos con una <b>probabilidad</b>: un número entre <b>0</b> (imposible) y <b>1</b> (seguro). Esta recta aparecerá una y otra vez.</p>
            <ProbMeter markers={[
              { value: 0, color: C.red, label: "sacar un 7 en el dado" },
              { value: 0.5, color: C.violet, label: "sacar cara en la moneda" },
              { value: 1, color: C.green, label: "sacar del 1 al 6" },
            ]} />
          </Card>
          <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))" }}>
            {LESSONS.slice(1).map((l) => (
              <button key={l.id} type="button" onClick={() => setActive(l.id)} style={{
                textAlign: "left", cursor: "pointer", background: "#fff", border: "1px solid " + C.line,
                borderRadius: 18, padding: "16px 18px", color: C.ink,
                display: "flex", alignItems: "center", gap: 14,
              }}>
                <span className="az-display" style={{ flex: "0 0 50px", height: 50, borderRadius: 14, background: l.color + "24", color: tx(l.color), display: "grid", placeItems: "center", fontSize: 26, fontWeight: 700 }}>{l.n}</span>
                <span style={{ display: "grid", gap: 2, minWidth: 0 }}>
                  <span className="az-display" style={{ fontSize: 18 }}>{l.title}</span>
                  <span style={{ fontSize: 14, color: C.muted, fontWeight: 700 }}>{LESSON_SUB[l.id]}</span>
                </span>
                <span aria-hidden="true" style={{ marginLeft: "auto", color: tx(l.color), fontSize: 22 }}>→</span>
              </button>
            ))}
          </div>
        </>)}

        {panel("l1", <>
          <SectionIntro color={C.violet} num="1" title="Azar y probabilidad" text="Primero, sin números: ¿qué cosas dependen del azar y cuándo un resultado es más probable que otro?" />
          <AzarSeguro />
          <BolsaComparador />
        </>)}
        {panel("l2", <>
          <SectionIntro color={C.red} num="2" title="Mide la probabilidad" text="Ahora le ponemos número: una fracción de casos favorables entre posibles… con cuidado de que todos los casos pesen igual." />
          <LaplaceDado />
          <RuletaTramposa />
          <GranExperimento />
        </>)}
        {panel("l3", <>
          <SectionIntro color={C.blue} num="3" title="Frecuencias" text="Pasamos a la estadística: cómo se ordenan y se comparan los datos que ya hemos recogido." />
          <TableroFrecuencias />
          <EvaJuan />
        </>)}
        {panel("l4", <>
          <SectionIntro color={C.green} num="4" title="Media y moda" text="Cómo resumir muchos datos en un solo valor que los represente bien." />
          <MediaModaLab />
        </>)}
        {panel("l5", <>
          <SectionIntro color={C.gold} num="5" title="Mediana y rango" text="Para terminar la estadística: el valor que queda en el centro de los datos y cuánto se separan entre sí." />
          <MedianaRangoLab />
        </>)}

        <footer style={{ marginTop: 40, textAlign: "center", fontSize: 13.5, color: C.muted, fontWeight: 700 }}>
          <div>Hecho para estudiar juntos · predigo → compruebo → entiendo</div>
          <div style={{ marginTop: 8, color: TXT[C.violet], fontWeight: 800 }}>Hecho por Nerea con 💜</div>
        </footer>
      </div>
    </div>
  );
}

const LESSON_SUB = {
  l1: "Seguro, posible o imposible · Más y menos probable",
  l2: "La fracción del azar · La ruleta tramposa · El gran experimento",
  l3: "Frecuencia absoluta y relativa · Eva y Juan",
  l4: "El promedio y lo que más se repite",
  l5: "El valor del medio y cuánto se separan los datos",
};

function SectionIntro({ color, num, title, text }) {
  return (
    <div style={{ background: color + "14", border: "1px solid " + color + "55", borderRadius: 18, padding: "16px 20px", display: "flex", gap: 14, alignItems: "center" }}>
      <span className="az-display" style={{ fontSize: "clamp(26px, 7.5vw, 34px)", color: tx(color), lineHeight: 1, fontWeight: 700 }}>{num}</span>
      <div>
        <h2 className="az-display" style={{ fontSize: "clamp(18px, 5vw, 21px)", color: C.ink, margin: 0, fontWeight: 600 }}>{title}</h2>
        <div style={{ fontSize: 15, color: C.muted, fontWeight: 600, lineHeight: 1.45 }}>{text}</div>
      </div>
    </div>
  );
}
