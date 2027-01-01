
"use strict";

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

  if (state.fichaName === "TOGURO 100%") {
    state.fichaName = "Minha ficha";
    state.workouts = [];
  }
} catch {
  state = defaultState();
}

const save = () =>
  localStorage.setItem(KEY, JSON.stringify(state));

const $ = (selector) => document.querySelector(selector);

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

const todayKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const jsDayToFicha = (date = new Date()) =>
  date.getDay() === 0 ? 7 : date.getDay();

function toast(message) {
  const element = $("#toast");

  element.textContent = message;
  element.hidden = false;

  clearTimeout(element._timer);
  element._timer = setTimeout(() => {
    element.hidden = true;
  }, 3600);
}

function levelInfo(xp) {
  let index = 0;

  LEVELS.forEach(([min], i) => {
    if (xp >= min) index = i;
  });

  const next = LEVELS[index + 1];

  return {
    level: index + 1,
    name: LEVELS[index][1],
    next,
    pct: next
      ? Math.min(100, ((xp - LEVELS[index][0]) /
          (next[0] - LEVELS[index][0])) * 100)
      : 100
  };
}

function computeStreak() {
  const done = new Set(state.history.map((item) => item.date));

  if (!done.size) return 0;

  const trainingDays = new Set(state.workouts.map((workout) => workout.day));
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
    .filter((item) => item.date === dateKey)
    .reduce((sum, item) => sum + item.xp, 0);

const totalVolume = () =>
  state.history.reduce((sum, item) => sum + (item.volume || 0), 0);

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
    ok: () => state.history.some((item) => xpOn(item.date) >= state.dailyGoal)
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

function workoutOfDay(day) {
  return state.workouts.find((workout) => workout.day === day);
}

function doneThisWeek(day) {
  const now = new Date();
  now.setHours(12, 0, 0, 0);

  const monday = new Date(now);
  monday.setDate(now.getDate() - (jsDayToFicha(now) - 1));

  const target = new Date(monday);
  target.setDate(monday.getDate() + day - 1);

  return state.history.some((item) => item.date === todayKey(target));
}

function renderHome() {
  const streak = computeStreak();
  const level = levelInfo(state.xp);

  $("#streakTop").textContent = streak;
  $("#xpTop").textContent = state.xp;
  $("#levelTop").textContent = level.level;
  $("#fichaNameTop").textContent = state.fichaName;

  $("#hello").textContent =
    `Bora treinar, ${state.personName || "campeão"}!`;

  $("#mascotPhrase").textContent =
    PHRASES[state.history.length % PHRASES.length];

  $("#levelName").textContent =
    `Nível ${level.level} · ${level.name}`;

  $("#levelNext").textContent = level.next
    ? `— faltam ${level.next[0] - state.xp} XP p/ ${level.next[1]}`
    : "— nível máximo!";

  $("#levelBar").style.width = level.pct + "%";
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
      today.exercises.map((exercise) =>
        `${exercise.name} ${exercise.sets}x${exercise.reps}`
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
      const workout = workoutOfDay(day);
      const done = doneThisWeek(day);
      const isToday = day === jsDayToFicha();

      const classes = [
        "node",
        workout ? "" : "rest",
        done ? "done" : "",
        isToday ? "today-node" : ""
      ].join(" ");

      const icon = done ? "✅" : workout ? "🏋️" : "😴";

      return `<div class="${classes}">
        <button ${workout ? `data-start-day="${day}"` : "disabled"}
          aria-label="${esc(DAY_NAMES[day])}">${icon}</button>
        <b>${DAY_NAMES[day]}</b>
        <small>${workout ? esc(workout.title) : "Descanso"}</small>
      </div>`;
    }).join("");

  document.querySelectorAll("[data-start-day]").forEach((button) => {
    button.onclick = () =>
      startWorkout(workoutOfDay(+button.dataset.startDay));
  });
}

function renderProgress() {
  $("#statWorkouts").textContent = state.history.length;
  $("#statXp").textContent = state.xp;
  $("#statStreak").textContent = computeStreak();

  const days = [...Array(7)].map((_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    return {
      label: DAY_NAMES[jsDayToFicha(date)].slice(0, 3),
      xp: xpOn(todayKey(date))
    };
  });

  const max = Math.max(10, ...days.map((day) => day.xp));

  $("#weekChart").innerHTML = days.map((day) =>
    `<div class="col">
      <b>${day.xp || ""}</b>
      <i style="height:${(day.xp / max) * 78}%"></i>
      <small>${day.label}</small>
    </div>`
  ).join("");

  const records = Object.entries(state.records)
    .sort((a, b) => b[1] - a[1]);

  $("#records").innerHTML = records.length
    ? records.map(([name, kg]) =>
        `<li><span>${esc(name)}</span><b>${kg} kg</b></li>`
      ).join("")
    : `<li class="muted">Nenhum recorde ainda — conclua um treino registrando as cargas.</li>`;

  $("#history").innerHTML = state.history.length
    ? [...state.history].reverse().slice(0, 30).map((item) =>
        `<li>
          <span>${esc(item.title)}<br>
            <span class="muted">
              ${item.date.split("-").reverse().join("/")} ·
              volume ${Math.round(item.volume || 0)} kg
            </span>
          </span>
          <b>+${item.xp} XP</b>
        </li>`
      ).join("")
    : `<li class="muted">Nenhum treino concluído ainda.</li>`;
}

function renderAchievements() {
  const unlocked = ACHIEVEMENTS.filter((achievement) => achievement.ok()).length;

  $("#achSummary").textContent =
    `${unlocked} de ${ACHIEVEMENTS.length} conquistas desbloqueadas`;

  $("#achievements").innerHTML = ACHIEVEMENTS.map((achievement) => {
    const ok = achievement.ok();

    return `<div class="ach ${ok ? "" : "locked"}">
      <div class="icon">${ok ? achievement.icon : "🔒"}</div>
      <b>${achievement.name}</b>
      <p>${achievement.desc}</p>
    </div>`;
  }).join("");
}

let session = null;
let restTimer = null;

function startWorkout(workout) {
  if (!workout || !workout.exercises.length) {
    return toast("Adicione exercícios antes de começar o treino.");
  }

  session = {
    workout,
    index: 0,
    results: workout.exercises.map((exercise) => ({
      name: exercise.name,
      sets: Array.from({ length: exercise.sets }, () => ({
        kg: state.lastLoads[exercise.name] ?? "",
        reps: /^\d+$/.test(exercise.reps) ? exercise.reps : "",
        done: false
      }))
    }))
  };

  $("#workoutScreen").hidden = false;
  renderExercise();
}

function renderExercise() {
  const { workout, index, results } = session;
  const exercise = workout.exercises[index];
  const result = results[index];

  $("#wTitle").textContent = workout.title;
  $("#wStep").textContent =
    `Exercício ${index + 1} de ${workout.exercises.length}`;

  $("#wBar").style.width =
    (index / workout.exercises.length) * 100 + "%";

  $("#wExercise").textContent = exercise.name;

  $("#wTarget").textContent =
    `Meta: ${exercise.sets} séries × ${exercise.reps} repetições`;

  $("#wSets").innerHTML = result.sets.map((set, index) => `
    <div class="set-row">
      <b>${index + 1}ª</b>
      <input type="number" inputmode="decimal" min="0" step="0.5"
        placeholder="kg" value="${esc(set.kg)}"
        data-kg="${index}" aria-label="Carga em kg">

      <input type="number" inputmode="numeric" min="0"
        placeholder="reps" value="${esc(set.reps)}"
        data-reps="${index}" aria-label="Repetições">

      <button class="set-check ${set.done ? "done" : ""}"
        data-check="${index}" aria-label="Marcar série feita">
        ${set.done ? "✅" : "○"}
      </button>
    </div>
  `).join("");

  document.querySelectorAll("[data-kg]").forEach((element) => {
    element.oninput = () => {
      result.sets[+element.dataset.kg].kg = element.value;
    };
  });

  document.querySelectorAll("[data-reps]").forEach((element) => {
    element.oninput = () => {
      result.sets[+element.dataset.reps].reps = element.value;
    };
  });

  document.querySelectorAll("[data-check]").forEach((element) => {
    element.onclick = () => {
      const set = result.sets[+element.dataset.check];
      set.done = !set.done;

      renderExercise();

      if (set.done) startRest(60);
    };
  });

  $("#nextExercise").textContent =
    index === workout.exercises.length - 1
      ? "🏁 Concluir treino"
      : "Próximo exercício →";
}

function startRest(seconds) {
  stopRest();

  let left = seconds;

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
    ACHIEVEMENTS.filter((achievement) => achievement.ok())
      .map((achievement) => achievement.name)
  );

  const levelBefore = levelInfo(state.xp).level;

  let doneSets = 0;
  let volume = 0;

  session.results.forEach((result) => {
    result.sets.forEach((set) => {
      if (!set.done) return;

      doneSets++;

      const kg = parseFloat(set.kg) || 0;
      const reps = parseInt(set.reps) || 0;

      volume += kg * reps;

      if (kg > 0) {
        state.lastLoads[result.name] = kg;

        if (kg > (state.records[result.name] || 0)) {
          state.records[result.name] = kg;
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

  const newAchievements = ACHIEVEMENTS.filter(
    (achievement) => achievement.ok() && !before.has(achievement.name)
  );

  let message =
    `🎉 Treino concluído! +${xp} XP · 🔥 ${computeStreak()} dia(s) de sequência`;

  const newLevel = levelInfo(state.xp);

  if (newLevel.level > levelBefore) {
    message += ` · ⬆️ Nível ${newLevel.level}: ${newLevel.name}!`;
  }

  if (newAchievements.length) {
    message += ` · 🏅 Nova conquista: ${newAchievements.map((achievement) => achievement.name).join(", ")}`;
  }

  toast(message);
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

document.querySelectorAll(".rest-btn").forEach((button) => {
  button.onclick = () => startRest(+button.dataset.sec);
});

$("#restStop").onclick = stopRest;

function renderFicha() {
  $("#personName").value = state.personName;
  $("#fichaName").value = state.fichaName;

  $("#fichaEditor").innerHTML = state.workouts.length
    ? state.workouts.map((workout, wi) => `
      <div class="card workout-edit">
        <div class="row between">
          <h2>${esc(workout.title)}</h2>
          <button class="btn ghost" data-del-workout="${wi}">
            🗑 Excluir treino
          </button>
        </div>

        <label>Nome do treino
          <input type="text" value="${esc(workout.title)}"
            data-w-title="${wi}">
        </label>

        <label>Dia da semana
          <select data-w-day="${wi}">
            ${[1, 2, 3, 4, 5, 6, 7].map((day) =>
              `<option value="${day}" ${day === workout.day ? "selected" : ""}>
                ${DAY_NAMES[day]}
              </option>`
            ).join("")}
          </select>
        </label>

        ${workout.exercises.map((exercise, ei) => `
          <div class="ex-row">
            <label>Exercício
              <input type="text" value="${esc(exercise.name)}"
                data-ex-name="${wi}:${ei}">
            </label>

            <label>Séries
              <input type="number" min="1" max="10"
                value="${exercise.sets}" data-ex-sets="${wi}:${ei}">
            </label>

            <label>Reps
              <input type="text" value="${esc(exercise.reps)}"
                data-ex-reps="${wi}:${ei}" placeholder="12 ou Falha">
            </label>

            <button class="icon-btn" data-del-ex="${wi}:${ei}"
              aria-label="Excluir exercício">🗑</button>
          </div>
        `).join("")}

        ${workout.exercises.length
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

  const bind = (selector, callback) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.onchange = () => {
        callback(element);
        save();
        renderHome();
      };
    });
  };

  bind("[data-w-title]", (element) => {
    state.workouts[+element.dataset.wTitle].title =
      element.value.trim() || "Treino";
  });

  bind("[data-w-day]", (element) => {
    state.workouts[+element.dataset.wDay].day = +element.value;
  });

  bind("[data-ex-name]", (element) => {
    const [wi, ei] = element.dataset.exName.split(":").map(Number);

    state.workouts[wi].exercises[ei].name =
      element.value.trim() || "Exercício";
  });

  bind("[data-ex-sets]", (element) => {
    const [wi, ei] = element.dataset.exSets.split(":").map(Number);

    state.workouts[wi].exercises[ei].sets =
      Math.max(1, Math.min(10, parseInt(element.value) || 1));
  });

  bind("[data-ex-reps]", (element) => {
    const [wi, ei] = element.dataset.exReps.split(":").map(Number);

    state.workouts[wi].exercises[ei].reps =
      element.value.trim() || "12";
  });

  document.querySelectorAll("[data-add-ex]").forEach((button) => {
    button.onclick = () => {
      state.workouts[+button.dataset.addEx].exercises.push({
        name: "Novo exercício",
        sets: 3,
        reps: "12"
      });

      save();
      renderFicha();
    };
  });

  document.querySelectorAll("[data-del-ex]").forEach((button) => {
    button.onclick = () => {
      const [wi, ei] = button.dataset.delEx.split(":").map(Number);

      state.workouts[wi].exercises.splice(ei, 1);

      save();
      renderFicha();
      renderHome();
    };
  });

  document.querySelectorAll("[data-del-workout]").forEach((button) => {
    button.onclick = () => {
      if (!confirm("Excluir este treino da ficha?")) return;

      state.workouts.splice(+button.dataset.delWorkout, 1);

      save();
      renderFicha();
      renderHome();
    };
  });
}

$("#saveNames").onclick = () => {
  state.personName = $("#personName").value.trim() || "Campeão";
  state.fichaName = $("#fichaName").value.trim() || "Minha ficha";

  save();
  renderAll();
  toast("✅ Nomes salvos!");
};

$("#addWorkout").onclick = () => {
  const usedDays = new Set(state.workouts.map((workout) => workout.day));

  const nextDay =
    [1, 2, 3, 4, 5, 6, 7].find((day) => !usedDays.has(day)) || 1;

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
  if (!confirm("Montar uma ficha nova do zero? O progresso será mantido.")) {
    return;
  }

  state.fichaName = "Minha ficha";
  state.workouts = [];

  save();
  renderAll();

  toast("📋 Ficha limpa! Adicione seus treinos.");
};

$("#resetToguro").onclick = () => {
  if (!confirm("Apagar todos os treinos cadastrados? O XP e o histórico serão mantidos.")) {
    return;
  }

  state.fichaName = "Minha ficha";
  state.workouts = [];

  save();
  renderAll();

  toast("Ficha limpa! Agora você pode montar seus treinos.");
};

$("#resetProgress").onclick = () => {
  if (!confirm("Zerar XP, histórico, recordes e conquistas? A ficha continua.")) {
    return;
  }

  state.xp = 0;
  state.history = [];
  state.records = {};
  state.lastLoads = {};

  save();
  renderAll();

  toast("Progresso zerado. Nível 1, bora recomeçar!");
};

$("#exportFicha").onclick = () => {
  const data = {
    personName: state.personName,
    fichaName: state.fichaName,
    workouts: state.workouts
  };

  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "ficha-de-treino.json";
  link.click();

  URL.revokeObjectURL(url);
};

$("#importFicha").onchange = async (event) => {
  try {
    const file = event.target.files[0];
    if (!file) return;

    const data = JSON.parse(await file.text());

    if (!Array.isArray(data.workouts)) {
      throw new Error("Formato inválido");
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

  event.target.value = "";
};

document.querySelectorAll(".bottom-nav button").forEach((button) => {
  button.onclick = () => {
    document.querySelectorAll(".bottom-nav button").forEach((item) => {
      item.classList.toggle("active", item === button);
    });

    document.querySelectorAll(".tab").forEach((tab) => {
      tab.classList.toggle(
        "active",
        tab.id === "tab-" + button.dataset.tab
      );
    });

    renderAll();
  };
});

$("#dailyGoal").onchange = (event) => {
  state.dailyGoal = Math.max(10, parseInt(event.target.value) || 100);

  save();
  renderHome();
};

function renderAll() {
  renderHome();
  renderProgress();
  renderAchievements();
  renderFicha();
}

renderAll();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
