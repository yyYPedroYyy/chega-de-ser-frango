
/* ============================================================
   FRANGÃO — Aplicativo de Academia
   HTML + CSS + JavaScript puro
   Dados salvos no localStorage
   ============================================================ */
"use strict";

/* ---------- Ficha inicial vazia ---------- */
const INITIAL_PROFILE = {
  personName: "",
  fichaName: "Minha ficha",
  workouts: []
};

const DAY_NAMES = [
  "", "Segunda", "Terça", "Quarta", "Quinta",
  "Sexta", "Sábado", "Domingo"
];

const LEVELS = [
  [0, "Iniciante"],
  [200, "Aquecendo"],
  [500, "Focado"],
  [1000, "Consistente"],
  [1800, "Forte"],
  [3000, "Monstro"],
  [5000, "Toguro"],
  [8000, "Toguro 100%"],
  [12000, "Lenda da Academia"],
  [18000, "Lenda Viva"]
];

const PHRASES = [
  "Sem desculpa hoje, campeão.",
  "Um treino de cada vez. Bora!",
  "O Frangão tá de olho em você. 😎",
  "Constância vence motivação.",
  "Hoje é dia de subir de nível!"
];

/* ---------- Estado ---------- */
const KEY = "app-de-academia-v1";

function defaultState() {
  return {
    ...structuredClone(INITIAL_PROFILE),
    xp: 0,
    dailyGoal: 100,
    history: [],
    records: {},
    lastLoads: {}
  };
}

let state;

try {
  const stored = JSON.parse(localStorage.getItem(KEY));
  state = { ...defaultState(), ...(stored || {}) };

  // Remove automaticamente a ficha antiga do Toguro.
  // Mantém XP, histórico e recordes.
  if (state.fichaName === "TOGURO 100%") {
    state.fichaName = "Minha ficha";
    state.workouts = [];
  }
} catch {
  state = defaultState();
}

const save = () =>
  localStorage.setItem(KEY, JSON.stringify(state));

/* ---------- Utilidades ---------- */
const $ = (s) => document.querySelector(s);

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const jsDayToFicha = (d = new Date()) =>
  d.getDay() === 0 ? 7 : d.getDay();

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;

  clearTimeout(t._timer);
  t._timer = setTimeout(() => (t.hidden = true), 3600);
}

function levelInfo(xp) {
  let i = 0;

  LEVELS.forEach(([min], idx) => {
    if (xp >= min) i = idx;
  });

  const next = LEVELS[i + 1];

  return {
    level: i + 1,
    name: LEVELS[i][1],
    next,
    pct: next
      ? Math.min(100, ((xp - LEVELS[i][0]) /
          (next[0] - LEVELS[i][0])) * 100)
      : 100
  };
}

/* ---------- Sequência de treinos ---------- */
function computeStreak() {
  const done = new Set(state.history.map((h) => h.date));

  if (!done.size) return 0;

  const trainingDays = new Set(state.workouts.map((w) => w.day));
  let streak = 0;

  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  if (!done.has(todayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let guard = 0; guard < 3660; guard++) {
    const isTraining = trainingDays.has(jsDayToFicha(cursor));

    if (done.has(todayKey(cursor))) {
      streak++;
    } else if (isTraining) {
      break;
    }

    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

const xpOn = (dateKey) =>
  state.history
    .filter((h) => h.date === dateKey)
    .reduce((s, h) => s + h.xp, 0);

const totalVolume = () =>
  state.history.reduce((s, h) => s + (h.volume || 0), 0);

/* ---------- Conquistas ---------- */
const ACHIEVEMENTS = [
  {
    icon: "🌱",
    name: "Primeiro Empurrão",
    desc: "Conclua o 1º treino",
    ok: () => state.history.length >= 1
  },
  {
    icon: "🔥",
    name: "Pegando Fogo",
    desc: "Sequência de 3 dias",
    ok: () => computeStreak() >= 3
  },
  {
    icon: "📅",
    name: "Semana Completa",
    desc: "4 treinos concluídos",
    ok: () => state.history.length >= 4
  },
  {
    icon: "⭐",
    name: "Caçador de XP",
    desc: "Acumule 500 XP",
    ok: () => state.xp >= 500
  },
  {
    icon: "💪",
    name: "Força Bruta",
    desc: "Recorde de 60 kg ou mais",
    ok: () => Object.values(state.records).some((kg) => kg >= 60)
  },
  {
    icon: "🏋️",
    name: "Cem Quilos",
    desc: "Recorde de 100 kg ou mais",
    ok: () => Object.values(state.records).some((kg) => kg >= 100)
  },
  {
    icon: "🎯",
    name: "Meta Batida",
    desc: "Bata a meta diária de XP",
    ok: () => state.history.some(
      (h) => xpOn(h.date) >= state.dailyGoal
    )
  },
  {
    icon: "🔁",
    name: "Constância",
    desc: "10 treinos concluídos",
    ok: () => state.history.length >= 10
  },
  {
    icon: "🌋",
    name: "Sequência Lendária",
    desc: "Sequência de 14 dias",
    ok: () => computeStreak() >= 14
  },
  {
    icon: "📈",
    name: "Subindo de Nível",
    desc: "Alcance o nível 5",
    ok: () => levelInfo(state.xp).level >= 5
  },
  {
    icon: "🦍",
    name: "Modo Toguro",
    desc: "25 treinos concluídos",
    ok: () => state.history.length >= 25
  },
  {
    icon: "⚡",
    name: "Volume Monstro",
    desc: "50.000 kg de volume total",
    ok: () => totalVolume() >= 50000
  },
  {
    icon: "👑",
    name: "Rei da Academia",
    desc: "50 treinos concluídos",
    ok: () => state.history.length >= 50
  },
  {
    icon: "🌟",
    name: "Estrela do XP",
    desc: "Acumule 5.000 XP",
    ok: () => state.xp >= 5000
  },
  {
    icon: "🏆",
    name: "Lenda Viva",
    desc: "Alcance o nível 10",
    ok: () => levelInfo(state.xp).level >= 10
  }
];

/* ---------- Início e trilha ---------- */
function workoutOfDay(day) {
  return state.workouts.find((w) => w.day === day);
}

function doneThisWeek(day) {
  const now = new Date();
  now.setHours(12, 0, 0, 0);

  const monday = new Date(now);
  monday.setDate(now.getDate() - (jsDayToFicha(now) - 1));

  const target = new Date(monday);
  target.setDate(monday.getDate() + day - 1);

  return state.history.some((h) => h.date === todayKey(target));
}

function renderHome() {
  const streak = computeStreak();
  const lv = levelInfo(state.xp);

  $("#streakTop").textContent = streak;
  $("#xpTop").textContent = state.xp;
  $("#levelTop").textContent = lv.level;
  $("#fichaNameTop").textContent = state.fichaName;

  $("#hello").textContent =
    `Bora treinar, ${state.personName || "campeão"}!`;

  $("#mascotPhrase").textContent =
    PHRASES[state.history.length % PHRASES.length];

  $("#levelName").textContent =
    `Nível ${lv.level} · ${lv.name}`;

  $("#levelNext").textContent = lv.next
    ? `— faltam ${lv.next[0] - state.xp} XP p/ ${lv.next[1]}`
    : "— nível máximo!";

  $("#levelBar").style.width = lv.pct + "%";

  $("#dailyGoal").value = state.dailyGoal;

  const todayXp = xpOn(todayKey());

  $("#dailyBar").style.width =
    Math.min(100, (todayXp / state.dailyGoal) * 100) + "%";

  $("#dailyText").textContent =
    `${todayXp} de ${state.dailyGoal} XP hoje` +
    (todayXp >= state.dailyGoal ? " — meta batida! 🎉" : "");

  const today = workoutOfDay(jsDayToFicha());

  if (today) {
    $("#todayTitle").textContent =
      `${DAY_NAMES[today.day]} — ${today.title}`;

    $("#todaySummary").textContent =
      today.exercises.map(
        (e) => `${e.name} ${e.sets}x${e.reps}`
      ).join(" · ");

    $("#startToday").disabled = false;
    $("#startToday").textContent = "▶ Começar treino";
    $("#startToday").onclick = () => startWorkout(today);

  } else {
    $("#todayTitle").textContent = state.workouts.length
      ? "Dia de descanso 😴"
      : "Sua ficha está vazia 💪";

    $("#todaySummary").textContent = state.workouts.length
      ? "Recuperação também é treino. A sequência não quebra hoje."
      : "Acesse a aba Ficha e adicione seu primeiro treino.";

    $("#startToday").disabled = true;

    $("#startToday").textContent = state.workouts.length
      ? "Descanso merecido"
      : "Adicione um treino na aba Ficha";
  }

  $("#trail").innerHTML = [1, 2, 3, 4, 5, 6, 7]
    .map((day) => {
      const w = workoutOfDay(day);
      const done = doneThisWeek(day);
      const isToday = day === jsDayToFicha();

      const cls = [
        "node",
        w ? "" : "rest",
        done ? "done" : "",
        isToday ? "today-node" : ""
      ].join(" ");

      const icon = done ? "✅" : w ? "🏋️" : "😴";

      return `<div class="${cls}">
        <button ${w ? `data-start-day="${day}"` : "disabled"}
          aria-label="${esc(DAY_NAMES[day])}">${icon}</button>
        <b>${DAY_NAMES[day]}</b>
        <small>${w ? esc(w.title) : "Descanso"}</small>
      </div>`;
    }).join("");

  document.querySelectorAll("[data-start-day]").forEach((b) => {
    b.onclick = () =>
      startWorkout(workoutOfDay(+b.dataset.startDay));
  });
}

/* ---------- Progresso e conquistas ---------- */
function renderProgress() {
  $("#statWorkouts").textContent = state.history.length;
  $("#statXp").textContent = state.xp;
  $("#statStreak").textContent = computeStreak();

  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));

    return {
      label: DAY_NAMES[jsDayToFicha(d)].slice(0, 3),
      xp: xpOn(todayKey(d))
    };
  });

  const max = Math.max(10, ...days.map((d) => d.xp));

  $("#weekChart").innerHTML = days.map((d) =>
    `<div class="col">
      <b>${d.xp || ""}</b>
      <i style="height:${(d.xp / max) * 78}%"></i>
      <small>${d.label}</small>
    </div>`
  ).join("");

  const rec = Object.entries(state.records)
    .sort((a, b) => b[1] - a[1]);

  $("#records").innerHTML = rec.length
    ? rec.map(([n, kg]) =>
        `<li><span>${esc(n)}</span><b>${kg} kg</b></li>`
      ).join("")
    : `<li class="muted">Nenhum recorde ainda — conclua um treino registrando as cargas.</li>`;

  $("#history").innerHTML = state.history.length
    ? [...state.history].reverse().slice(0, 30).map((h) =>
        `<li>
          <span>${esc(h.title)}<br>
            <span class="muted">
              ${h.date.split("-").reverse().join("/")} ·
              volume ${Math.round(h.volume || 0)} kg
            </span>
          </span>
          <b>+${h.xp} XP</b>
        </li>`
      ).join("")
    : `<li class="muted">Nenhum treino concluído ainda.</li>`;
}

function renderAchievements() {
  const unlocked = ACHIEVEMENTS.filter((a) => a.ok()).length;

  $("#achSummary").textContent =
    `${unlocked} de ${ACHIEVEMENTS.length} conquistas desbloqueadas`;

  $("#achievements").innerHTML = ACHIEVEMENTS.map((a) => {
    const ok = a.ok();

    return `<div class="ach ${ok ? "" : "locked"}">
      <div class="icon">${ok ? a.icon : "🔒"}</div>
      <b>${a.name}</b>
      <p>${a.desc}</p>
    </div>`;
  }).join("");
}

/* ---------- Treino guiado ---------- */
let session = null;
let restTimer = null;

function startWorkout(workout) {
  if (!workout || !workout.exercises.length) {
    return toast("Adicione exercícios antes de começar o treino.");
  }

  session = {
    workout,
    index: 0,
    results: workout.exercises.map((e) => ({
      name: e.name,
      sets: Array.from({ length: e.sets }, () => ({
        kg: state.lastLoads[e.name] ?? "",
        reps: /^\d+$/.test(e.reps) ? e.reps : "",
        done: false
      }))
    }))
  };

  $("#workoutScreen").hidden = false;
  renderExercise();
}

function renderExercise() {
  const { workout, index, results } = session;
  const ex = workout.exercises[index];
  const res = results[index];

  $("#wTitle").textContent = workout.title;

  $("#wStep").textContent =
    `Exercício ${index + 1} de ${workout.exercises.length}`;

  $("#wBar").style.width =
    (index / workout.exercises.length) * 100 + "%";

  $("#wExercise").textContent = ex.name;

  $("#wTarget").textContent =
    `Meta: ${ex.sets} séries × ${ex.reps} repetições`;

  $("#wSets").innerHTML = res.sets.map((s, i) => `
    <div class="set-row">
      <b>${i + 1}ª</b>
      <input type="number" inputmode="decimal" min="0" step="0.5"
        placeholder="kg" value="${esc(s.kg)}"
        data-kg="${i}" aria-label="Carga em kg">

      <input type="number" inputmode="numeric" min="0"
        placeholder="reps" value="${esc(s.reps)}"
        data-reps="${i}" aria-label="Repetições">

      <button class="set-check ${s.done ? "done" : ""}"
        data-check="${i}" aria-label="Marcar série feita">
        ${s.done ? "✅" : "○"}
      </button>
    </div>
  `).join("");

  document.querySelectorAll("[data-kg]").forEach((el) => {
    el.oninput = () =>
      (res.sets[+el.dataset.kg].kg = el.value);
  });

  document.querySelectorAll("[data-reps]").forEach((el) => {
    el.oninput = () =>
      (res.sets[+el.dataset.reps].reps = el.value);
  });

  document.querySelectorAll("[data-check]").forEach((el) => {
    el.onclick = () => {
      const s = res.sets[+el.dataset.check];
      s.done = !s.done;
      renderExercise();

      if (s.done) startRest(60);
    };
  });

  $("#nextExercise").textContent =
    index === workout.exercises.length - 1
      ? "🏁 Concluir treino"
      : "Próximo exercício →";
}

function startRest(sec) {
  stopRest();

  let left = sec;

  const show = () => {
    $("#restTime").textContent =
      `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  };

  show();

  restTimer = setInterval(() => {
    if (--left < 0) {
      stopRest();
      toast("⏰ Descanso acabou — próxima série!");
    } else {
      show();
    }
  }, 1000);
}

function stopRest() {
  clearInterval(restTimer);
  restTimer = null;
}

function finishWorkout() {
  const before = new Set(
    ACHIEVEMENTS.filter((a) => a.ok()).map((a) => a.name)
  );

  const levelBefore = levelInfo(state.xp).level;

  let doneSets = 0;
  let volume = 0;

  session.results.forEach((r) => {
    r.sets.forEach((s) => {
      if (!s.done) return;

      doneSets++;

      const kg = parseFloat(s.kg) || 0;
      const reps = parseInt(s.reps) || 0;

      volume += kg * reps;

      if (kg > 0) {
        state.lastLoads[r.name] = kg;

        if (kg > (state.records[r.name] || 0)) {
          state.records[r.name] = kg;
        }
      }
    });
  });

  if (!doneSets) {
    return toast("Marque pelo menos uma série como feita ✅");
  }

  const xp = doneSets * 10 + 50;

  state.xp += xp;

  state.history.push({
    date: todayKey(),
    title: session.workout.title,
    xp,
    volume
  });

  save();

  $("#workoutScreen").hidden = true;
  stopRest();
  session = null;

  renderAll();

  const newAch = ACHIEVEMENTS.filter(
    (a) => a.ok() && !before.has(a.name)
  );

  let msg =
    `🎉 Treino concluído! +${xp} XP · 🔥 ${computeStreak()} dia(s) de sequência`;

  if (levelInfo(state.xp).level > levelBefore) {
    msg += ` · ⬆️ Nível ${levelInfo(state.xp).level}: ${levelInfo(state.xp).name}!`;
  }

  if (newAch.length) {
    msg += ` · 🏅 Nova conquista: ${newAch.map((a) => a.name).join(", ")}`;
  }

  toast(msg);
}

$("#nextExercise").onclick = () => {
  if (session.index < session.workout.exercises.length - 1) {
    session.index++;
    stopRest();
    renderExercise();
  } else {
    finishWorkout();
  }
};

$("#closeWorkout").onclick = () => {
  if (confirm("Sair do treino sem salvar?")) {
    $("#workoutScreen").hidden = true;
    stopRest();
    session = null;
  }
};

document.querySelectorAll(".rest-btn").forEach((b) => {
  b.onclick = () => startRest(+b.dataset.sec);
});

$("#restStop").onclick = stopRest;

/* ---------- Editor de ficha ---------- */
function renderFicha() {
  $("#personName").value = state.personName;
  $("#fichaName").value = state.fichaName;

  $("#fichaEditor").innerHTML = state.workouts.length
    ? state.workouts.map((w, wi) => `
      <div class="card workout-edit">
        <div class="row between">
          <h2>${esc(w.title)}</h2>
          <button class="btn ghost" data-del-workout="${wi}">
            🗑 Excluir treino
          </button>
        </div>

        <label>Nome do treino
          <input type="text" value="${esc(w.title)}"
            data-w-title="${wi}">
        </label>

        <label>Dia da semana
          <select data-w-day="${wi}">
            ${[1,2,3,4,5,6,7].map((d) =>
              `<option value="${d}" ${d === w.day ? "selected" : ""}>
                ${DAY_NAMES[d]}
              </option>`
            ).join("")}
          </select>
        </label>

        ${w.exercises.map((e, ei) => `
          <div class="ex-row">
            <label>Exercício
              <input type="text" value="${esc(e.name)}"
                data-ex-name="${wi}:${ei}">
            </label>

            <label>Séries
              <input type="number" min="1" max="10"
                value="${e.sets}" data-ex-sets="${wi}:${ei}">
            </label>

            <label>Reps
              <input type="text" value="${esc(e.reps)}"
                data-ex-reps="${wi}:${ei}" placeholder="12 ou Falha">
            </label>

            <button class="icon-btn" data-del-ex="${wi}:${ei}"
              aria-label="Excluir exercício">🗑</button>
          </div>
        `).join("")}

        ${w.exercises.length
          ? ""
          : '<p class="muted">Nenhum exercício cadastrado neste treino ainda.</p>'}

        <button class="btn" data-add-ex="${wi}">
          + Exercício
        </button>
      </div>
    `).join("")
    : `<p class="muted">
        Você ainda não tem treinos. Toque em “+ Adicionar treino”
        para criar sua ficha.
      </p>`;

  const bind = (sel, fn) => {
    document.querySelectorAll(sel).forEach((el) => {
      el.onchange = () => {
        fn(el);
        save();
        renderHome();
      };
    });
  };

  bind("[data-w-title]", (el) => {
    state.workouts[+el.dataset.wTitle].title =
      el.value.trim() || "Treino";
  });

  bind("[data-w-day]", (el) => {
    state.workouts[+el.dataset.wDay].day = +el.value;
  });

  bind("[data-ex-name]", (el) => {
    const [wi, ei] = el.dataset.exName.split(":").map(Number);
    state.workouts[wi].exercises[ei].name =
      el.value.trim() || "Exercício";
  });

  bind("[data-ex-sets]", (el) => {
    const [wi, ei] = el.dataset.exSets.split(":").map(Number);

    state.workouts[wi].exercises[ei].sets =
      Math.max(1, Math.min(10, parseInt(el.value) || 1));
  });

  bind("[data-ex-reps]", (el) => {
    const [wi, ei] = el.dataset.exReps.split(":").map(Number);

    state.workouts[wi].exercises[ei].reps =
      el.value.trim() || "12";
  });

  document.querySelectorAll("[data-add-ex]").forEach((b) => {
    b.onclick = () => {
      state.workouts[+b.dataset.addEx].exercises.push({
        name: "Novo exercício",
        sets: 3,
        reps: "12"
      });

      save();
      renderFicha();
    };
  });

  document.querySelectorAll("[data-del-ex]").forEach((b) => {
    b.onclick = () => {
      const [wi, ei] = b.dataset.delEx.split(":").map(Number);

      state.workouts[wi].exercises.splice(ei, 1);

      save();
      renderFicha();
      renderHome();
    };
  });

  document.querySelectorAll("[data-del-workout]").forEach((b) => {
    b.onclick = () => {
      if (!confirm("Excluir este treino da ficha?")) return;

      state.workouts.splice(+b.dataset.delWorkout, 1);

      save();
      renderFicha();
      renderHome();
    };
  });
}

/* ---------- Botões da ficha ---------- */
$("#saveNames").onclick = () => {
  state.personName = $("#personName").value.trim() || "Campeão";
  state.fichaName = $("#fichaName").value.trim() || "Minha ficha";

  save();
  renderAll();
  toast("✅ Nomes salvos!");
};

$("#addWorkout").onclick = () => {
  const usedDays = new Set(state.workouts.map((w) => w.day));

  const nextDay =
    [1, 2, 3, 4, 5, 6, 7].find((d) => !usedDays.has(d)) || 1;

  state.workouts.push({
    day: nextDay,
    title: `Treino ${String.fromCharCode(65 + state.workouts.length)}`,
    exercises: []
  });

  save();
  renderFicha();
  renderHome();

  toast("💪 Treino criado! Agora adicione os exercícios.");
};

$("#newFicha").onclick = () => {
  if (!confirm(
    "Montar uma ficha nova do zero? O progresso será mantido."
  )) return;

  state.fichaName = "Minha ficha";
  state.workouts = [];

  save();
  renderAll();

  toast("📋 Ficha limpa! Adicione seus treinos.");
};

/* Botão antigo do Toguro agora limpa a ficha */
$("#resetToguro").onclick = () => {
  if (!confirm(
    "Apagar todos os treinos cadastrados? O XP e o histórico serão mantidos."
  )) return;

  state.fichaName = "Minha ficha";
  state.workouts = [];

  save();
  renderAll();

  toast("Ficha limpa! Agora você pode montar seus treinos.");
};

$("#resetProgress").onclick = () => {
  if (!confirm(
    "Zerar XP, histórico, recordes e conquistas? A ficha continua."
  )) return;

  state.xp = 0;
  state.history = [];
  state.records = {};
  state.lastLoads = {};

  save();
  renderAll();

  toast("Progresso zerado. Nível 1, bora recomeçar!");
};

/* ---------- Exportar e importar ficha ---------- */
$("#exportFicha").onclick = () => {
  const data = {
    personName: state.personName,
    fichaName: state.fichaName,
    workouts: state.workouts
  };

  const a = document.createElement("a");

  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json"
    })
  );

  a.download = "ficha-de-treino.json";
  a.click();

  URL.revokeObjectURL(a.href);
};

$("#importFicha").onchange = async (ev) => {
  try {
    const data = JSON.parse(await ev.target.files[0].text());

    if (!Array.isArray(data.workouts)) {
      throw new Error("formato inválido");
    }

    state.personName = data.personName || state.personName;
    state.fichaName = data.fichaName || state.fichaName;
    state.workouts = data.workouts;

    save();
    renderAll();

    toast("✅ Ficha importada!");
  } catch {
    toast("⚠️ Arquivo inválido — importe um JSON exportado pelo app.");
  }

  ev.target.value = "";
};

/* ---------- Navegação ---------- */
document.querySelectorAll(".bottom-nav button").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll(".bottom-nav button")
      .forEach((x) => x.classList.toggle("active", x === b));

    document.querySelectorAll(".tab")
      .forEach((t) =>
        t.classList.toggle(
          "active",
          t.id === "tab-" + b.dataset.tab
        )
      );

    renderAll();
  };
});

$("#dailyGoal").onchange = (ev) => {
  state.dailyGoal = Math.max(
    10,
    parseInt(ev.target.value) || 100
  );

  save();
  renderHome();
};

/* ---------- Renderização geral ---------- */
function renderAll() {
  renderHome();
  renderProgress();
  renderAchievements();
  renderFicha();
}

renderAll();

/* ---------- PWA ---------- */
if ("serviceWorker" in navigator &&
    location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
