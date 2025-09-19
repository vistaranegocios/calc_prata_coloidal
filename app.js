// Constantes calibradas a partir do exemplo fornecido (90 kg @ 24 PPM)
const REF_PPM = 24;
const DROPS_PER_ML_DEFAULT = 20;
// 5 ml / 90 kg = 0.055555... ml/kg (preventivo @ 24 PPM)
const ML_PER_KG_PREV_AT_24 = 5 / 90;
// 10x a dose de preventivo para curto prazo (tratamento)
const ML_PER_KG_TREAT_AT_24 = ML_PER_KG_PREV_AT_24 * 10;

const $ = (sel) => document.querySelector(sel);
const inputs = {
  weight: $('#weight'),
  ppm: $('#ppm'),
  dropsPerMl: $('#dropsPerMl'),
};
const out = {
  prevMl: $('#prev-ml'),
  prevDrops: $('#prev-drops'),
  treatMl: $('#treat-ml'),
  treatDrops: $('#treat-drops'),
};

function clamp(n, min, max) { return Math.min(Math.max(n, min), max); }
function fmtNumber(n) {
  // Inteiros quando próximo, senão 1 casa
  return Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1).replace('.', ',');
}

function compute() {
  const weight = clamp(parseFloat(inputs.weight.value || '0'), 1, 500);
  const ppm = clamp(parseFloat(inputs.ppm.value || '0'), 1, 500);
  const dropsPerMl = clamp(parseFloat(inputs.dropsPerMl.value || DROPS_PER_ML_DEFAULT), 5, 40);

  // ml/dia base em 24 PPM
  const basePrevMlAt24 = weight * ML_PER_KG_PREV_AT_24;
  const baseTreatMlAt24 = weight * ML_PER_KG_TREAT_AT_24;

  // Ajuste proporcional ao PPM para manter massa de prata (ml ~ 1/PPM)
  const prevMl = basePrevMlAt24 * (REF_PPM / ppm);
  const treatMl = baseTreatMlAt24 * (REF_PPM / ppm);

  const prevDrops = prevMl * dropsPerMl;
  const treatDrops = treatMl * dropsPerMl;

  out.prevMl.textContent = fmtNumber(prevMl);
  out.prevDrops.textContent = fmtNumber(prevDrops).replace(',', '.').replace('.0',''); // gotas como inteiro quando possível
  out.treatMl.textContent = fmtNumber(treatMl);
  out.treatDrops.textContent = fmtNumber(treatDrops).replace(',', '.').replace('.0','');
}

function copySection(kind) {
  const isPrev = kind === 'prev';
  const ml = isPrev ? out.prevMl.textContent : out.treatMl.textContent;
  const drops = isPrev ? out.prevDrops.textContent : out.treatDrops.textContent;
  const title = isPrev ? 'Preventivo (até 70 anos)' : 'Curto prazo (Tratamentos)';
  const weight = inputs.weight.value;
  const ppm = inputs.ppm.value;

  const text =
`${title}
Peso: ${weight} kg  •  Concentração: ${ppm} PPM
Dose diária: ${ml} ml  (${drops} gotas)`;

  navigator.clipboard?.writeText(text).then(() => {
    toast('Copiado!');
  }).catch(() => {
    // fallback simples
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast('Copiado!');
  });
}

function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    Object.assign(el.style, {
      position: 'fixed', left: '50%', bottom: '22px', transform: 'translateX(-50%)',
      background: '#111', color: '#fff', padding: '10px 14px', borderRadius: '10px',
      fontSize: '14px', border: '1px solid rgba(255,255,255,0.12)', opacity: '0',
      transition: 'opacity .15s ease', zIndex: '9999'
    });
    document.body.appendChild(el);
  }
  el.textContent = msg;
  requestAnimationFrame(() => { el.style.opacity = '1'; });
  setTimeout(() => { el.style.opacity = '0'; }, 1300);
}

// Eventos
['input', 'change'].forEach(ev => {
  inputs.weight.addEventListener(ev, compute);
  inputs.ppm.addEventListener(ev, compute);
  inputs.dropsPerMl.addEventListener(ev, compute);
});

document.querySelectorAll('.copy').forEach(btn => {
  btn.addEventListener('click', () => copySection(btn.dataset.target));
});

document.getElementById('printBtn').addEventListener('click', () => window.print());

// Inicialização com valores do exemplo (90 kg, 24 PPM, 20 gotas/ml) → 5 ml/99 gotas e 50 ml/992 gotas
compute();

