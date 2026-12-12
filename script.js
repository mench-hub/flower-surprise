const tastoMagico = document.getElementById('tasto-magico');
const tastoApriFiori = document.getElementById('tasto-apri-fiori');
const schermataSorpresa = document.getElementById('schermata-sorpresa');
const bouquetAscii = document.getElementById('bouquet-ascii');

let tentativi = 0;

const frasiFuga = [
  "Concentrati",
  "Dai 💗"
];
const fraseExtra = "Ancora? 🥱";

function centraTastoInPixel() {
  if (tentativi > 0) return;
  const xCentrale = Math.round((window.innerWidth - tastoMagico.offsetWidth) / 2);
  const yCentrale = Math.round((window.innerHeight - tastoMagico.offsetHeight) / 2);
  tastoMagico.style.left = `${xCentrale}px`;
  tastoMagico.style.top = `${yCentrale}px`;
}

function spostaTasto() {
  const margine = 24;
  const larghezzaSchermo = window.innerWidth;
  const altezzaSchermo = window.innerHeight;
  const larghezzaTasto = tastoMagico.offsetWidth;
  const altezzaTasto = tastoMagico.offsetHeight;

  const maxX = Math.max(margine, larghezzaSchermo - larghezzaTasto - margine);
  const maxY = Math.max(margine, altezzaSchermo - altezzaTasto - margine);

  const nuovaX = Math.floor(Math.random() * (maxX - margine)) + margine;
  const nuovaY = Math.floor(Math.random() * (maxY - margine)) + margine;

  tastoMagico.style.left = `${nuovaX}px`;
  tastoMagico.style.top = `${nuovaY}px`;
  posizionaBottoneFioriSopra();
}
function posizionaBottoneFioriSopra() {
  if (tastoApriFiori.classList.contains('nascosto')) return;

  const margine = 12;
  const xGrande = parseFloat(tastoMagico.style.left) || 0;
  const yGrande = parseFloat(tastoMagico.style.top) || 0;

  let xMini = xGrande + (tastoMagico.offsetWidth - tastoApriFiori.offsetWidth) / 2;
  let yMini = yGrande - tastoApriFiori.offsetHeight - 10;

  // Se il bottone grande è troppo in alto, mettilo appena sotto
  if (yMini < margine) {
    yMini = yGrande + tastoMagico.offsetHeight + 10;
  }

  const maxX = Math.max(margine, window.innerWidth - tastoApriFiori.offsetWidth - margine);
  const maxY = Math.max(margine, window.innerHeight - tastoApriFiori.offsetHeight - margine);

  xMini = Math.min(Math.max(margine, xMini), maxX);
  yMini = Math.min(Math.max(margine, yMini), maxY);

  tastoApriFiori.style.left = `${Math.round(xMini)}px`;
  tastoApriFiori.style.top = `${Math.round(yMini)}px`;
}


window.addEventListener('DOMContentLoaded', centraTastoInPixel);
window.addEventListener('resize', centraTastoInPixel);

tastoMagico.addEventListener('click', () => {
  tentativi++;

  if (tentativi <= 2) {
    tastoMagico.textContent = frasiFuga[tentativi - 1];
    spostaTasto();
  } else if (tentativi === 3) {
    tastoMagico.textContent = "Preso! ✨";
    tastoApriFiori.classList.remove('nascosto');
    spostaTasto();
  } else {
    tastoMagico.textContent = fraseExtra;
    spostaTasto();
  }
});

tastoApriFiori.addEventListener('click', () => {
  apriSorpresa();
});

// --- MOTORE 3D ASCII DEL MAZZO DI FIORI ---
function apriSorpresa() {
  schermataSorpresa.classList.remove('nascosto');
  avviaAnimazioneBouquet();
}

function avviaAnimazioneBouquet() {
  const LARGHEZZA = 78;
  const ALTEZZA = 50;
  const CARATTERI = " .:-=+*#%@";

  const stelle = Array.from({ length: 40 }, () => ({
    x: Math.floor(Math.random() * LARGHEZZA),
    y: Math.floor(Math.random() * ALTEZZA),
    char: Math.random() > 0.65 ? "*" : (Math.random() > 0.35 ? "." : "+"),
    fase: Math.random() * Math.PI * 2
  }));

  const cuoriDecorativi = [
    { x: 8, y: 11, fase: 0.4 },
    { x: 67, y: 13, fase: 1.8 },
    { x: 11, y: 35, fase: 2.7 },
    { x: 65, y: 33, fase: 3.9 }
  ];

  // Fiori grandi e colorati come nello screen 19.10.24, alzati sopra il collo del vaso
  const fiori = [
    { ox: 0.0, oy: 16.5, oz: 1.5, rMax: 3.5, petali: 6, colore: "#ff85b3", bordo: "#ffc2d1", centro: "#ffe66d" },
    { ox: -5.8, oy: 12.2, oz: 2.0, rMax: 3.1, petali: 5, colore: "#64dfdf", bordo: "#caf0f8", centro: "#fff3b0" },
    { ox: 5.8, oy: 12.0, oz: 1.8, rMax: 3.1, petali: 5, colore: "#ff9ebb", bordo: "#ffe5ec", centro: "#ffe66d" },
    { ox: -2.7, oy: 8.6, oz: 3.0, rMax: 2.7, petali: 5, colore: "#d8b4fe", bordo: "#f3e8ff", centro: "#fff3b0" },
    { ox: 1.6, oy: 8.4, oz: 2.9, rMax: 2.7, petali: 5, colore: "#72efdd", bordo: "#e0fbfc", centro: "#ffe66d" }
  ];

  let angoloRotazione = 0;
  let sboccio = 0;

  function disegnaFrame() {
    angoloRotazione += 0.03;
    if (sboccio < 1) {
      sboccio = Math.min(1, sboccio + 0.012);
    }

    const gridChar = Array.from({ length: ALTEZZA }, () => Array(LARGHEZZA).fill(" "));
    const gridZ = Array.from({ length: ALTEZZA }, () => Array(LARGHEZZA).fill(-999));
    const gridColor = Array.from({ length: ALTEZZA }, () => Array(LARGHEZZA).fill("#ffffff"));

    stelle.forEach((s, idx) => {
      if (Math.sin(angoloRotazione * 2.4 + s.fase) > -0.35) {
        gridChar[s.y][s.x] = s.char;
        gridColor[s.y][s.x] = idx % 3 === 0 ? "#fff3b0" : (idx % 2 === 0 ? "#a9def9" : "#ffffff");
      }
    });

    cuoriDecorativi.forEach((c, idx) => {
      const tag = "<3";
      if (Math.sin(angoloRotazione * 1.8 + c.fase) > -0.4 && c.x + 1 < LARGHEZZA) {
        gridChar[c.y][c.x] = tag[0];
        gridChar[c.y][c.x + 1] = tag[1];
        const col = idx % 2 === 0 ? "#ff9ebb" : "#a9def9";
        gridColor[c.y][c.x] = col;
        gridColor[c.y][c.x + 1] = col;
      }
    });

    function proiettaPunto(x, y, z, intensita, colore) {
      const yaw = Math.sin(angoloRotazione) * 0.42;
      const cosA = Math.cos(yaw);
      const sinA = Math.sin(yaw);
      const rx = x * cosA - z * sinA;
      const rz = x * sinA + z * cosA;

      const scala = 1.42;
      const screenX = Math.round(LARGHEZZA / 2 + rx * scala * 1.85);
      const screenY = Math.round(ALTEZZA * 0.78 - y * scala);

      if (screenX >= 0 && screenX < LARGHEZZA && screenY >= 0 && screenY < ALTEZZA) {
        if (rz > gridZ[screenY][screenX]) {
          gridZ[screenY][screenX] = rz;
          const idxChar = Math.max(1, Math.min(CARATTERI.length - 1, Math.floor(intensita * (CARATTERI.length - 1))));
          gridChar[screenY][screenX] = CARATTERI[idxChar];
          gridColor[screenY][screenX] = colore;
        }
      }
    }

    // 1. Vaso sfaccettato a collo stretto e svasato in cima
    const facce = 8;
    for (let y = -14.5; y <= 1.2; y += 0.35) {
      const t = (y + 14.5) / 15.7;

      let profiloBase;
      if (t < 0.45) {
        profiloBase = 1.6 + (t / 0.45) * 2.4;
      } else if (t < 0.82) {
        profiloBase = 4.0 - ((t - 0.45) / 0.37) * 2.35;
      } else {
        profiloBase = 1.65 + ((t - 0.82) / 0.18) * 0.45;
      }

      const sfaccettatura = 1 - 0.14 * Math.abs(Math.sin((t * 2.2) + Math.PI * 0.25));

      for (let theta = 0; theta < Math.PI * 2; theta += 0.13) {
        const angoloFaccia = Math.cos(Math.PI / facce) / Math.cos(((theta % (Math.PI * 2 / facce)) - Math.PI / facce));
        const raggio = profiloBase * angoloFaccia * sfaccettatura;

        const px = Math.cos(theta) * raggio;
        const pz = Math.sin(theta) * raggio * 0.62;

        const sulloSpigolo = Math.abs(Math.sin(theta * (facce / 2))) < 0.18;
        const luce = sulloSpigolo
          ? 0.92
          : 0.45 + 0.35 * Math.abs(Math.cos(theta + angoloRotazione * 0.5));

        const colVaso = y > 0.3 ? "#ffffff" : (sulloSpigolo ? "#caf0f8" : (y < -8 ? "#5c9ead" : "#90e0ef"));
        proiettaPunto(px, y, pz, luce, colVaso);
      }
    }

    // 2. Steli fissi + petali grandi e colorati che sbocciano
    fiori.forEach((f) => {
      const fx = f.ox;
      const fy = f.oy;
      const fz = f.oz;

      for (let s = 0; s <= 1; s += 0.04) {
        const sx = fx * Math.pow(s, 0.85);
        const sy = 0.4 + (fy - 0.4) * s;
        const sz = fz * s * 0.5;
        proiettaPunto(sx, sy, sz, 0.78, "#74c69d");
        proiettaPunto(sx + 0.18, sy, sz, 0.62, "#52b788");
      }

      const aperturaPetali = 0.22 + 0.78 * sboccio;
      const raggioAttuale = 0.7 + f.rMax * aperturaPetali;

      for (let p = 0; p < f.petali; p++) {
        const angBase = (p / f.petali) * Math.PI * 2 + 0.3;

        for (let r = 0.75; r <= raggioAttuale; r += 0.28) {
          const progressoR = (r - 0.75) / Math.max(0.1, raggioAttuale - 0.75);
          const larghezzaPetalo = Math.sin(progressoR * Math.PI) * (0.22 + 0.18 * sboccio);

          for (let w = -larghezzaPetalo; w <= larghezzaPetalo; w += 0.14) {
            const ang = angBase + w;
            const px = fx + Math.cos(ang) * r;
            const py = fy + Math.sin(ang) * r;
            const pz = fz + Math.cos(progressoR * 1.4) * 0.5;

            const sulBordo = Math.abs(w) > larghezzaPetalo * 0.65 || progressoR > 0.85;
            const intensitaPetalo = sulBordo ? 0.68 : 0.88;
            const colPetalo = sulBordo ? f.bordo : f.colore;
            proiettaPunto(px, py, pz, intensitaPetalo, colPetalo);
          }
        }
      }

      for (let a = 0; a < Math.PI * 2; a += 0.45) {
        for (let cr = 0; cr <= 0.65; cr += 0.3) {
          proiettaPunto(fx + Math.cos(a) * cr, fy + Math.sin(a) * cr, fz + 0.75, 1.0, f.centro);
        }
      }
    });

    let htmlOutput = "";
    for (let y = 0; y < ALTEZZA; y++) {
      for (let x = 0; x < LARGHEZZA; x++) {
        const ch = gridChar[y][x];
        if (ch === " ") {
          htmlOutput += " ";
        } else {
          htmlOutput += `<span style="color:${gridColor[y][x]}">${ch}</span>`;
        }
      }
      htmlOutput += "\n";
    }

    bouquetAscii.innerHTML = htmlOutput;
    requestAnimationFrame(disegnaFrame);
  }

  disegnaFrame();
}

// --- LOGICA DEL MINI QUIZ ---

// Domande del quiz (puoi personalizzare domande, opzioni e risposte!)
const domandeQuiz = [
  {
    domanda: "Cosa pensa tua mamma di noi?",
    opzioni: ["Fuoco e paglia non possono stare insieme", "Stravede", "Tu puzzi", "Studi troppo anatomia..."],
    rispostaCorretta: 2, 
    feedbackOk: "Esatto! Dice che dovrei regalarti un profumo...",
    feedbackNo: "Sbagliato! (Anche se probabilmente hai azzeccato)"
  },
  {
    domanda: "Viaggio più bello?",
    opzioni: ["Firenze", "Corfù", "Bibione", "Cracovia"],
    rispostaCorretta: 0,
    feedbackOk: "Easy, ma tanto so che ti eri dimenticata di Bibione",
    feedbackNo: "Pippa"
  },
  {
    domanda: "Cosa pensi sia il tuo regalo? 🎁",
    opzioni: ["Birkin", "Porsche", "Laurea in medicina comprata", "Tempo al tempo..."],
    rispostaCorretta: 3,
    feedbackOk: "Aprilo allora!",
    feedbackNo: "Tempo al tempo..."
  }
];

let indiceDomandaCorrente = 0;

const quizModal = document.getElementById('quiz-modal');
const tastoQuiz = document.getElementById('tasto-quiz');
const chiudiQuiz = document.getElementById('chiudi-quiz');
const quizContainer = document.getElementById('quiz-container');
const quizVittoria = document.getElementById('quiz-vittoria');
const quizProgresso = document.getElementById('quiz-progresso');
const quizDomanda = document.getElementById('quiz-domanda');
const quizOpzioni = document.getElementById('quiz-opzioni');
const quizFeedback = document.getElementById('quiz-feedback');
const feedbackTesto = document.getElementById('feedback-testo');
const prossimaDomanda = document.getElementById('prossima-domanda');
const chiudiVittoria = document.getElementById('chiudi-vittoria');

// Apri il quiz al click del tasto
tastoQuiz.addEventListener('click', () => {
  indiceDomandaCorrente = 0;
  quizContainer.classList.remove('nascosto');
  quizVittoria.classList.add('nascosto');
  quizFeedback.classList.add('nascosto');
  quizModal.classList.remove('nascosto');
  mostraDomanda();
});

// Chiudi quiz
chiudiQuiz.addEventListener('click', () => {
  quizModal.classList.add('nascosto');
});

chiudiVittoria.addEventListener('click', () => {
  quizModal.classList.add('nascosto');
});

function mostraDomanda() {
  quizFeedback.classList.add('nascosto');
  const d = domandeQuiz[indiceDomandaCorrente];
  
  quizProgresso.textContent = `Domanda ${indiceDomandaCorrente + 1} di ${domandeQuiz.length}`;
  quizDomanda.textContent = d.domanda;
  quizOpzioni.innerHTML = "";

  d.opzioni.forEach((opzione, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opzione-btn';
    btn.textContent = opzione;
    btn.addEventListener('click', () => verificaRisposta(idx, btn));
    quizOpzioni.appendChild(btn);
  });
}

function verificaRisposta(indiceScelto, bottoneCliccato) {
  const d = domandeQuiz[indiceDomandaCorrente];
  const tuttiBottoni = quizOpzioni.querySelectorAll('.opzione-btn');

  // Disabilita altri click
  tuttiBottoni.forEach(btn => btn.style.pointerEvents = "none");

  if (indiceScelto === d.rispostaCorretta) {
    bottoneCliccato.classList.add('esatta');
    feedbackTesto.textContent = d.feedbackOk;
    feedbackTesto.style.color = "#4ade80";
  } else {
    bottoneCliccato.classList.add('sbagliata');
    tuttiBottoni[d.rispostaCorretta].classList.add('esatta');
    feedbackTesto.textContent = d.feedbackNo;
    feedbackTesto.style.color = "#f87171";
  }

  quizFeedback.classList.remove('nascosto');
}

prossimaDomanda.addEventListener('click', () => {
  indiceDomandaCorrente++;
  if (indiceDomandaCorrente < domandeQuiz.length) {
    mostraDomanda();
  } else {
    quizContainer.classList.add('nascosto');
    quizVittoria.classList.remove('nascosto');
  }
});
