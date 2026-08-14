// =====================================================
// SERIESMASH
// Algoritmo basado en CourseMash
// Comparación A/B + Ranking Elo
// =====================================================


// =====================================================
// 1) DATOS
// =====================================================

const series = [

  "Stranger Things",

  "Wednesday",

  "The Last of Us",

  "Bridgerton",

  "Black Mirror",

  "The Bear",

  "Dark",

  "The Boys",

  "Arcane",

  "Breaking Bad"

];


const segmentos = {

  "S1":
    "Adolescentes y jóvenes",

  "S2":
    "Adultos",

  "SF":
    "Fan de ciencia ficción",

  "SD":
    "Fan de drama",

  "SC":
    "Fan de comedia",

  "SA":
    "Fan de acción"

};


const contextos = {

  "E":
    "¿Cuál serie recomiendas más para ENTRETENERSE?",

  "M":
    "¿Cuál serie escogerías para hacer una MARATÓN?",

  "Q":
    "¿Cuál serie recomendarías por su CALIDAD NARRATIVA?"

};


// =====================================================
// 2) CONFIGURACIÓN ELO
// =====================================================

const RATING_INICIAL = 1000;

const K = 32;


// =====================================================
// 3) STORAGE
// =====================================================

const STORAGE_KEY =
  "seriesmash_state_v1";


// =====================================================
// 4) ESTADO INICIAL
// =====================================================

function defaultState() {

  const buckets = {};


  for (const seg of Object.keys(segmentos)) {

    for (const ctx of Object.keys(contextos)) {

      const key =
        `${seg}__${ctx}`;

      buckets[key] = {};


      series.forEach(
        serie => {

          buckets[key][serie] =
            RATING_INICIAL;

        }
      );

    }

  }


  return {

    buckets,

    votes: []

  };

}


// =====================================================
// 5) CARGAR ESTADO
// =====================================================

function loadState() {

  const raw =
    localStorage.getItem(STORAGE_KEY);


  if (!raw) {

    return defaultState();

  }


  try {

    return JSON.parse(raw);

  }

  catch {

    return defaultState();

  }

}


// =====================================================
// 6) GUARDAR ESTADO
// =====================================================

function saveState() {

  localStorage.setItem(

    STORAGE_KEY,

    JSON.stringify(state)

  );

}


let state =
  loadState();


// =====================================================
// 7) FUNCIONES ELO
// =====================================================

function expectedScore(
  ra,
  rb
) {

  return 1 /
    (
      1 +
      Math.pow(
        10,
        (rb - ra) / 400
      )
    );

}


function updateElo(
  bucket,
  serieA,
  serieB,
  winner
) {

  const ra =
    bucket[serieA];

  const rb =
    bucket[serieB];


  const ea =
    expectedScore(
      ra,
      rb
    );


  const eb =
    expectedScore(
      rb,
      ra
    );


  const sa =
    winner === "A"
      ? 1
      : 0;


  const sb =
    winner === "B"
      ? 1
      : 0;


  bucket[serieA] =
    ra + K * (sa - ea);


  bucket[serieB] =
    rb + K * (sb - eb);

}


// =====================================================
// 8) CREAR DUELO ALEATORIO
// =====================================================

function randomPair() {

  const a =
    series[
      Math.floor(
        Math.random() *
        series.length
      )
    ];


  let b = a;


  while (b === a) {

    b =
      series[
        Math.floor(
          Math.random() *
          series.length
        )
      ];

  }


  return [a, b];

}


// =====================================================
// 9) CLAVE DEL RANKING
// =====================================================

function bucketKey(
  seg,
  ctx
) {

  return `${seg}__${ctx}`;

}


// =====================================================
// 10) TOP N
// =====================================================

function topN(
  bucket,
  n = 10
) {

  const arr =
    Object.entries(bucket)
      .map(
        ([serie, rating]) => ({
          serie,
          rating
        })
      );


  arr.sort(
    (x, y) =>
      y.rating - x.rating
  );


  return arr.slice(
    0,
    n
  );

}


// =====================================================
// 11) ELEMENTOS HTML
// =====================================================

const segmentSelect =
  document.getElementById(
    "segmentSelect"
  );


const contextSelect =
  document.getElementById(
    "contextSelect"
  );


const questionEl =
  document.getElementById(
    "question"
  );


const labelA =
  document.getElementById(
    "labelA"
  );


const labelB =
  document.getElementById(
    "labelB"
  );


const btnA =
  document.getElementById(
    "btnA"
  );


const btnB =
  document.getElementById(
    "btnB"
  );


const btnNewPair =
  document.getElementById(
    "btnNewPair"
  );


const btnShowTop =
  document.getElementById(
    "btnShowTop"
  );


const topBox =
  document.getElementById(
    "topBox"
  );


const btnReset =
  document.getElementById(
    "btnReset"
  );


const btnExport =
  document.getElementById(
    "btnExport"
  );


let currentA = null;

let currentB = null;


// =====================================================
// 12) LLENAR SELECTS
// =====================================================

function fillSelect(
  selectEl,
  obj
) {

  selectEl.innerHTML = "";


  for (
    const [key, value]
    of Object.entries(obj)
  ) {

    const option =
      document.createElement(
        "option"
      );


    option.value = key;


    option.textContent =
      `${key} — ${value}`;


    selectEl.appendChild(
      option
    );

  }

}


fillSelect(
  segmentSelect,
  segmentos
);


fillSelect(
  contextSelect,
  contextos
);


// Valores iniciales

segmentSelect.value =
  "S1";

contextSelect.value =
  "E";


// =====================================================
// 13) ACTUALIZAR PREGUNTA
// =====================================================

function refreshQuestion() {

  questionEl.textContent =
    contextos[
      contextSelect.value
    ];

}


// =====================================================
// 14) NUEVO DUELO
// =====================================================

function newDuel() {

  [
    currentA,
    currentB
  ] = randomPair();


  labelA.textContent =
    currentA;


  labelB.textContent =
    currentB;


  refreshQuestion();

}


// =====================================================
// 15) MOSTRAR RANKING
// =====================================================

function renderTop() {

  const seg =
    segmentSelect.value;


  const ctx =
    contextSelect.value;


  const bucket =
    state.buckets[
      bucketKey(
        seg,
        ctx
      )
    ];


  const rows =
    topN(
      bucket,
      10
    );


  topBox.innerHTML =
    rows.map(
      (r, index) => `

        <div class="toprow">

          <div>

            <span class="rank-number">
              #${index + 1}
            </span>

            ${r.serie}

          </div>

          <div class="rating">

            ${r.rating.toFixed(1)}

          </div>

        </div>

      `
    ).join("");

}


// =====================================================
// 16) VOTAR
// =====================================================

function vote(winner) {

  const seg =
    segmentSelect.value;


  const ctx =
    contextSelect.value;


  const key =
    bucketKey(
      seg,
      ctx
    );


  const bucket =
    state.buckets[key];


  // Actualizar Elo

  updateElo(
    bucket,
    currentA,
    currentB,
    winner
  );


  // Determinar ganador

  const ganador =
    winner === "A"
      ? currentA
      : currentB;


  const perdedor =
    winner === "A"
      ? currentB
      : currentA;


  // Guardar voto

  state.votes.push({

    ts:
      new Date()
        .toISOString(),

    perfil:
      segmentos[seg],

    contexto:
      contextos[ctx],

    A:
      currentA,

    B:
      currentB,

    ganador,

    perdedor

  });


  saveState();


  renderTop();


  newDuel();

}


// =====================================================
// 17) EVENTOS
// =====================================================

btnA.addEventListener(
  "click",
  () => vote("A")
);


btnB.addEventListener(
  "click",
  () => vote("B")
);


btnNewPair.addEventListener(
  "click",
  () => newDuel()
);


btnShowTop.addEventListener(
  "click",
  () => renderTop()
);


segmentSelect.addEventListener(
  "change",
  () => {

    renderTop();

    refreshQuestion();

  }
);


contextSelect.addEventListener(
  "change",
  () => {

    renderTop();

    refreshQuestion();

  }
);


// =====================================================
// 18) REINICIAR
// =====================================================

btnReset.addEventListener(
  "click",
  () => {

    const confirmacion =
      confirm(
        "Esto borrará los rankings y votos guardados en este navegador. ¿Continuar?"
      );


    if (!confirmacion) {

      return;

    }


    state =
      defaultState();


    saveState();


    renderTop();

    newDuel();

  }
);


// =====================================================
// 19) EXPORTAR CSV
// =====================================================

btnExport.addEventListener(
  "click",
  () => {

    if (
      state.votes.length === 0
    ) {

      alert(
        "Aún no hay votos para exportar."
      );

      return;

    }


    const headers = [

      "ts",

      "perfil",

      "contexto",

      "A",

      "B",

      "ganador",

      "perdedor"

    ];


    const lines = [

      headers.join(",")

    ];


    for (
      const vote
      of state.votes
    ) {

      const row =
        headers
          .map(
            header => {

              const value =
                String(
                  vote[header] ?? ""
                )
                .replaceAll(
                  '"',
                  '""'
                );


              return `"${value}"`;

            }
          )
          .join(",");


      lines.push(row);

    }


    const blob =
      new Blob(
        [
          lines.join("\n")
        ],
        {
          type:
            "text/csv;charset=utf-8;"
        }
      );


    const url =
      URL.createObjectURL(
        blob
      );


    const a =
      document.createElement(
        "a"
      );


    a.href = url;


    a.download =
      "seriesmash_votos.csv";


    document.body.appendChild(a);


    a.click();


    a.remove();


    URL.revokeObjectURL(
      url
    );

  }
);


// =====================================================
// 20) INICIO
// =====================================================

newDuel();

renderTop();

refreshQuestion();
