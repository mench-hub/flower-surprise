const tastoMagico = document.getElementById('tasto-magico');
const schermataSorpresa = document.getElementById('schermata-sorpresa');
const bouquetAscii = document.getElementById('bouquet-ascii');

let tentativi = 0;

const frasiFuga = [
  "Goofball 🙈",
  "Cmon 💗"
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
}

window.addEventListener('DOMContentLoaded', centraTastoInPixel);
window.addEventListener('resize', centraTastoInPixel);

tastoMagico.addEventListener('click', () => {
  tentativi++;

  if (tentativi <= 2) {
    tastoMagico.textContent = frasiFuga[tentativi - 1];
    spostaTasto();
  } else if (tentativi === 3) {
    tastoMagico.textContent = "Dun it 📸";
    spostaTasto();

    setTimeout(() => {
      apriSorpresa();
    }, 450);
  } else {
    tastoMagico.textContent = fraseExtra;
    spostaTasto();
  }
});

// --- MOTORE 3D ASCII DEL MAZZO DI FIORI ---
function apriSorpresa() {
  schermataSorpresa.classList.remove('nascosto');
  avviaAnimazioneBouquet();
}

function avviaAnimazioneBouquet() {
  const LARGHEZZA = 78;
  const ALTEZZA = 48;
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
    { x: 11, y: 33, fase: 2.7 },
    { x: 65, y: 31, fase: 3.9 }
  ];

  // Solo 5 fiori ben distanziati ad altezze diverse per non sovrapporsi
  const fiori = [
    { ox: 0.0, oy: 14.5, oz: 1.5, rMax: 3.3, petali: 6, colore: "#ff85b3", bordo: "#ffc2d1", centro: "#ffe66d" },   // Centrale alto rosa
    { ox: -6.4, oy: 10.2, oz: 2.0, rMax: 2.9, petali: 5, colore: "#64dfdf", bordo: "#caf0f8", centro: "#fff3b0" }, // Sinistra azzurro
    { ox: 6.4, oy: 10.0, oz: 1.8, rMax: 2.9, petali: 5, colore: "#ff9ebb", bordo: "#ffe5ec", centro: "#ffe66d" },  // Destra rosa chiaro
    { ox: -3.5, oy: 6.4, oz: 3.2, rMax: 2.4, petali: 5, colore: "#d8b4fe", bordo: "#f3e8ff", centro: "#fff3b0" },  // Basso sinistra lilla
    { ox: 3.6, oy: 6.2, oz: 3.0, rMax: 2.4, petali: 5, colore: "#72efdd", bordo: "#e0fbfc", centro: "#ffe66d" }   // Basso destra menta
  ];

  let angoloRotazione = 0;
  let sboccio = 0;

  function disegnaFrame() {
    angoloRotazione += 0.03;
    if (sboccio < 1) {
      sboccio = Math.min(1, sboccio + 0.011);
    }

    const gridChar = Array.from({ length: ALTEZZA }, () => Array(LARGHEZZA).fill(" "));
    const gridZ = Array.from({ length: ALTEZZA }, () => Array(LARGHEZZA).fill(-999));
    const gridColor = Array.from({ length: ALTEZZA }, () => Array(LARGHEZZA).fill("#ffffff"));

    // Stelline sullo sfondo
    stelle.forEach((s, idx) => {
      if (Math.sin(angoloRotazione * 2.4 + s.fase) > -0.35) {
        gridChar[s.y][s.x] = s.char;
        gridColor[s.y][s.x] = idx % 3 === 0 ? "#fff3b0" : (idx % 2 === 0 ? "#a9def9" : "#ffffff");
      }
    });

    // Piccoli "<3" ai lati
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

      const scala = 1.5;
      const screenX = Math.round(LARGHEZZA / 2 + rx * scala * 1.85);
      const screenY = Math.round(ALTEZZA * 0.72 - y * scala);

      if (screenX >= 0 && screenX < LARGHEZZA && screenY >= 0 && screenY < ALTEZZA) {
        if (rz > gridZ[screenY][screenX]) {
          gridZ[screenY][screenX] = rz;
          const idxChar = Math.max(1, Math.min(CARATTERI.length - 1, Math.floor(intensita * (CARATTERI.length - 1))));
          gridChar[screenY][screenX] = CARATTERI[idxChar];
          gridColor[screenY][screenX] = colore;
        }
      }
    }

    // 1. Incarto a cono in basso (trama più leggera e con pieghe visibili)
    for (let y = -10.5; y <= 1.2; y += 0.38) {
      const t = (y + 10.5) / 11.7;
      const raggio = 0.7 + t * 5.6 * (0.85 + 0.15 * sboccio);

      for (let theta = 0; theta < Math.PI * 2; theta += 0.14) {
        const piega = Math.sin(theta * 6) * 0.18;
        const px = Math.cos(theta) * (raggio + piega);
        const pz = Math.sin(theta) * (raggio + piega) * 0.6;
        // Intensità modulata per creare striature verticali invece di un blocco unico
        const luce = 0.35 + 0.45 * Math.abs(Math.cos(theta * 3 + angoloRotazione * 0.5));
        const colIncarto = y > 0.2 ? "#e0fbfc" : (y < -6 ? "#5c9ead" : "#90e0ef");
        proiettaPunto(px, y, pz, luce, colIncarto);
      }
    }

    // 2. Steli verdi ben separati + Fiori con petali distinti
    fiori.forEach((f) => {
      const apertura = 0.25 + 0.75 * sboccio;
      const fx = f.ox * (0.4 + 0.6 * sboccio);
      const fy = f.oy * (0.85 + 0.15 * sboccio);
      const fz = f.oz;

      // Stelo doppio per renderlo ben visibile tra il cono e il fiore
      for (let s = 0; s <= 1; s += 0.04) {
        const sx = fx * Math.pow(s, 0.85);
        const sy = -1.5 + (fy + 1.5) * s;
        const sz = fz * s * 0.5;
        proiettaPunto(sx, sy, sz, 0.78, "#74c69d");
        proiettaPunto(sx + 0.18, sy, sz, 0.62, "#52b788");
      }

      // Petali separati con forma a goccia e sfumatura dal centro al bordo
      const raggioAttuale = 0.6 + f.rMax * apertura;
      for (let p = 0; p < f.petali; p++) {
        const angBase = (p / f.petali) * Math.PI * 2 + 0.3;

        for (let r = 0.75; r <= raggioAttuale; r += 0.28) {
          // Larghezza del petalo: stretto alla base, più largo a metà, appuntito in punta
          const progressoR = (r - 0.75) / Math.max(0.1, raggioAttuale - 0.75);
          const larghezzaPetalo = Math.sin(progressoR * Math.PI) * 0.34;

          for (let w = -larghezzaPetalo; w <= larghezzaPetalo; w += 0.14) {
            const ang = angBase + w;
            const px = fx + Math.cos(ang) * r;
            const py = fy + Math.sin(ang) * r;
            const pz = fz + Math.cos(progressoR * 1.4) * 0.5;

            // Bordo più luminoso con caratteri più fini, interno più pieno
            const sulBordo = Math.abs(w) > larghezzaPetalo * 0.65 || progressoR > 0.85;
            const intensitaPetalo = sulBordo ? 0.68 : 0.88;
            const colPetalo = sulBordo ? f.bordo : f.colore;
            proiettaPunto(px, py, pz, intensitaPetalo, colPetalo);
          }
        }
      }

      // Pistillo centrale luminoso e ben staccato dai petali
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
    domanda: "Qual è stata la nostra primissima vacanza o gita insieme? ✈️",
    opzioni: ["Quel weekend al mare 🌊", "In montagna a camminare ⛰️", "In una città d'arte 🏛️", "Una gita fuori porta improvvisata 🚗"],
    rispostaCorretta: 0, // Indice della risposta corretta (0 = la prima, 1 = la seconda...)
    feedbackOk: "Esatto! Quel weekend è stato indimenticabile 💕",
    feedbackNo: "Mmh, non proprio! Ricordi quel viaggio al mare? 😉"
  },
  {
    domanda: "Quale cibo potremmo mangiare letteralmente ogni giorno? 🍕",
    opzioni: ["Sushi a volontà 🍣", "Pizza sempre e comunque 🍕", "Pasta fatta in casa 🍝", "Hamburger e patatine 🍔"],
    rispostaCorretta: 1,
    feedbackOk: "Esatto! Per la pizza c'è sempre spazio 😍",
    feedbackNo: "Quasi! Ma sai che la pizza vince sempre!"
  },
  {
    domanda: "Cosa ho pensato la prima volta che ti ho vista? 💭",
    opzioni: ["Che eri simpatica", "Che avevi un sorriso pazzesco", "Che mi avresti fatto perdere la testa ✨", "Tutte le precedenti!"],
    rispostaCorretta: 3,
    feedbackOk: "Centrato in pieno! Dal primo istante ❤️",
    feedbackNo: "In realtà... era un mix di tutto e molto di più! 🥰"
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