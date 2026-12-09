 (() => {
   "use strict";
   const KEY = "calisthenics-challenge-v1";
   const exercises = {
     pullups: { name: "Trazioni", goal: 50, enabled: true, color: "#1685ff", barGradient: "linear-gradient(180deg,#4ea3ff,#1685ff)" },
     dips: { name: "Dip", goal: 40, enabled: true, color: "#20c878", barGradient: "linear-gradient(180deg,#59e3a2,#20c878)" },
     pushups: { name: "Piegamenti", goal: 60, enabled: true, color: "#ff741c", barGradient: "linear-gradient(180deg,#ff9e5e,#ff741c)" },
     squats: { name: "Squat", goal: 80, enabled: false, color: "#06b6d4", barGradient: "linear-gradient(180deg,#4fd4ec,#06b6d4)" },
     hspu: { name: "Push-up verticale", goal: 20, enabled: false, color: "#a855f7", barGradient: "linear-gradient(180deg,#c58bfa,#a855f7)" },
     pike: { name: "Pike push-up", goal: 40, enabled: false, color: "#ec4899", barGradient: "linear-gradient(180deg,#f587be,#ec4899)" },
     legraises: { name: "Leg raises", goal: 40, enabled: false, color: "#84cc16", barGradient: "linear-gradient(180deg,#aee64e,#84cc16)" }
   };
   const exerciseKeys = Object.keys(exercises);

   const todayKey = () => {
     const d = new Date();
     return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
   };

   const freshDay = () => {
     const day = {};
     exerciseKeys.forEach(k => { day[k] = 0; });
     return day;
   };

   const normalizeDay = (raw) => {
     const base = freshDay();
     if (!raw || typeof raw !== "object") return base;
     exerciseKeys.forEach(k => {
       const n = Number(raw[k]);
       base[k] = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
     });
     return base;
   };

   const defaultGoals = () => {
     const g = {};
     exerciseKeys.forEach(k => { g[k] = exercises[k].goal; });
     return g;
   };

   const defaultEnabled = () => {
     const e = {};
     exerciseKeys.forEach(k => { e[k] = exercises[k].enabled; });
     return e;
   };

   let state = loadState();
   let selected = firstActiveKey();
   let toastTimer;

   function firstActiveKey() {
     return exerciseKeys.find(k => state.enabled[k]) || exerciseKeys[0];
   }

   function loadState() {
     const fallbackGoals = defaultGoals();
     const fallbackEnabled = defaultEnabled();
     try {
       const saved = JSON.parse(localStorage.getItem(KEY));
       if (saved && saved.days && typeof saved.days === "object") {
         const goals = { ...fallbackGoals };
         if (saved.goals && typeof saved.goals === "object") {
           exerciseKeys.forEach(k => {
             const v = Number(saved.goals[k]);
             if (Number.isInteger(v) && v >= 1 && v <= 9999) goals[k] = v;
           });
         }
         const enabled = { ...fallbackEnabled };
         if (saved.enabled && typeof saved.enabled === "object") {
           exerciseKeys.forEach(k => {
             if (typeof saved.enabled[k] === "boolean") enabled[k] = saved.enabled[k];
           });
         }
         const days = {};
         Object.keys(saved.days).forEach(dateKey => {
           days[dateKey] = normalizeDay(saved.days[dateKey]);
         });
         const todayStr = todayKey();
         days[todayStr] = normalizeDay(days[todayStr]);
         return { goals, enabled, days, today: todayStr };
       }
     } catch (e) {
       console.warn("Dati locali non leggibili:", e);
     }
     const todayStr = todayKey();
     return {
       goals: fallbackGoals,
       enabled: fallbackEnabled,
       days: { [todayStr]: freshDay() },
       today: todayStr
     };
   }

   function save() {
     localStorage.setItem(KEY, JSON.stringify(state));
   }

   function today() {
     const key = todayKey();
     if (!state.days[key]) state.days[key] = freshDay();
     return state.days[key];
   }

   function activeKeys() {
     return exerciseKeys.filter(k => state.enabled[k]);
   }

   function total(obj, keys = exerciseKeys) {
     return keys.reduce((sum, k) => sum + (Number(obj[k]) || 0), 0);
   }

   function goalTotal() {
     return activeKeys().reduce((sum, k) => sum + state.goals[k], 0);
   }

   function setText(id, value) {
     const el = document.getElementById(id);
     if (el) el.textContent = value;
   }

   function showToast(message) {
     const el = document.getElementById("toast");
     el.textContent = message;
     el.classList.add("show");
     clearTimeout(toastTimer);
     toastTimer = setTimeout(() => el.classList.remove("show"), 1900);
   }

   function showView(name) {
     document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
     document.getElementById(name + "View").classList.add("active");
     document.querySelectorAll(".nav-item").forEach(v => v.classList.remove("selected"));
     if (name === "dashboard") document.getElementById("navHome").classList.add("selected");
     if (name === "stats") document.getElementById("navStats").classList.add("selected");
     window.scrollTo({ top: 0, behavior: "smooth" });
   }

   function miniArt(key) {
     const arts = {
       pullups: `<svg viewBox="0 0 160 110"><path class="bar" d="M25 25H135"/><path class="limb" d="M67 40L48 25M93 40L112 25M67 40L93 40M72 40L65 75M88 40L96 75"/><circle class="head" cx="80" cy="29" r="9"/><path class="body" d="M68 40Q80 34 92 40L96 68Q80 77 64 68Z"/><path class="limb" d="M65 75L59 94M96 75L102 94"/></svg>`,
       dips: `<svg viewBox="0 0 160 110"><path class="bar" d="M34 28V94M126 28V94M34 48H126"/><circle class="head" cx="80" cy="27" r="9"/><path class="body" d="M69 39Q80 34 91 39L94 67Q80 74 66 67Z"/><path class="limb" d="M69 43L49 48L42 61M91 43L111 48L118 61M70 67L62 91M90 67L98 91"/></svg>`,
       pushups: `<svg viewBox="0 0 160 110"><path class="floor" d="M20 88H140"/><circle class="head" cx="119" cy="36" r="8"/><path class="body" d="M49 58Q78 48 111 42L119 51Q85 69 52 72Z"/><path class="limb" d="M54 65L36 86M82 61L72 87M111 48L126 82M47 70L35 86"/></svg>`,
       squats: `<svg viewBox="0 0 160 110"><path class="floor" d="M20 92H140"/><circle class="head" cx="84" cy="36" r="8"/><path class="body" d="M72 46L92 48L86 68L68 66Z"/><path class="limb" d="M82 48L108 56M68 66L50 74L54 92M86 68L102 76L98 92"/></svg>`,
       hspu: `<svg viewBox="0 0 160 110"><path class="floor" d="M20 92H140"/><circle class="head" cx="80" cy="76" r="8"/><path class="body" d="M73 42H87L85 67H75Z"/><path class="limb" d="M74 67L56 92M86 67L104 92M75 42L68 22M85 42L92 22"/></svg>`,
       pike: `<svg viewBox="0 0 160 110"><path class="floor" d="M20 92H140"/><circle class="head" cx="62" cy="72" r="8"/><path class="body" d="M68 64L96 36L104 43L76 70Z"/><path class="limb" d="M68 64L52 92M100 40L124 92"/></svg>`,
       legraises: `<svg viewBox="0 0 160 110"><path class="bar" d="M25 22H135"/><path class="limb" d="M68 36L52 22M92 36L108 22"/><circle class="head" cx="80" cy="27" r="8"/><path class="body" d="M70 36H90L88 64H72Z"/><path class="limb" d="M76 64L64 34M84 64L96 34"/></svg>`
     };
     return arts[key] || arts.pushups;
   }

   function renderActivityGrid() {
     const grid = document.getElementById("activityGrid");
     const keys = activeKeys();
     if (!keys.length) {
       grid.innerHTML = `<div class="empty-activities"><p>Nessuna attività attiva al momento.</p><button class="primary-button" id="emptyManageBtn">Attiva almeno un esercizio</button></div>`;
       const btn = document.getElementById("emptyManageBtn");
       if (btn) btn.addEventListener("click", openGoals);
       return;
     }
     const counts = today();
     grid.innerHTML = keys.map(key => {
       const ex = exercises[key];
       const count = counts[key] || 0;
       const goal = state.goals[key];
       const pct = Math.min(100, (count / goal) * 100);
       return `
         <button class="activity-card ${key}" data-activity="${key}">
           <div class="activity-art" aria-hidden="true">${miniArt(key)}</div>
           <div class="activity-name">${ex.name}</div>
           <div class="activity-count"><strong id="${key}Count">${count}</strong><span>/ <i id="${key}Goal">${goal}</i> rep</span></div>
           <div class="mini-track"><i id="${key}Bar" style="width:${pct}%;background:${ex.color}"></i></div>
           <span class="card-arrow">↗</span>
         </button>`;
     }).join("");

     grid.querySelectorAll(".activity-card").forEach(card => {
       card.addEventListener("click", () => {
         selected = card.dataset.activity;
         renderExercise();
         showView("exercise");
       });
     });
   }

   function render() {
     const counts = today();
     const keys = activeKeys();
     const done = total(counts, keys);
     const target = goalTotal();
     const pct = target > 0 ? Math.min(100, Math.round((done / target) * 100)) : 0;
     const barPct = target > 0 ? Math.min(100, (done / target) * 100) : 0;

     setText("totalProgressText", `${done} / ${target}`);
     setText("totalPercent", `${pct}%`);
     document.getElementById("totalProgressBar").style.width = `${barPct}%`;
     setText(
       "dailyFoot",
       target === 0
         ? "Attiva almeno un esercizio per impostare un obiettivo."
         : done >= target
           ? "Obiettivo totale raggiunto. Grande lavoro! 💪"
           : `${Math.max(0, target - done)} ripetizioni al tuo obiettivo totale.`
     );

     renderActivityGrid();
     setText("todayLabel", new Date().toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }).toUpperCase());
     setText("streakCount", calculateStreak());
     renderLegend("weekLegend");
     renderWeek("weekBars", false);
     renderExercise();
     renderStats();
   }

   function calculateStreak() {
     let n = 0;
     const d = new Date();
     for (let i = 0; i < 365; i++) {
       const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
       const v = state.days[key];
       if (v && total(v) > 0) {
         n++;
         d.setDate(d.getDate() - 1);
       } else {
         break;
       }
     }
     return n;
   }

   function renderLegend(id) {
     const el = document.getElementById(id);
     if (!el) return;
     const visibleKeys = exerciseKeys.filter(k => state.enabled[k] || Object.values(state.days).some(d => (d[k] || 0) > 0));
     el.innerHTML = visibleKeys.map(k => `<span class="legend-item"><i class="legend-dot" style="background:${exercises[k].color}"></i>${exercises[k].name}</span>`).join("");
   }

   function renderWeek(id, large) {
     const el = document.getElementById(id);
     if (!el) return;
     const days = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];
     const now = new Date();
     const entries = [];
     for (let i = 6; i >= 0; i--) {
       const d = new Date(now);
       d.setDate(now.getDate() - i);
       const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
       const dayData = normalizeDay(state.days[key]);
       entries.push({ label: days[d.getDay()], dayData, sum: total(dayData) });
     }

     const maxSum = Math.max(1, ...entries.map(x => x.sum));
     const maxColPx = large ? 132 : 76;

     el.innerHTML = entries.map(x => {
       const colHeight = x.sum > 0 ? Math.max(8, Math.round((x.sum / maxSum) * maxColPx)) : 4;
       const segments = x.sum > 0
         ? exerciseKeys
             .filter(k => x.dayData[k] > 0)
             .map(k => {
               const segPx = Math.max(3, Math.round((x.dayData[k] / x.sum) * colHeight));
               return `<span class="stacked-seg" style="height:${segPx}px;background:${exercises[k].barGradient}" title="${exercises[k].name}: ${x.dayData[k]}"></span>`;
             })
             .join("")
         : `<span class="stacked-seg" style="height:4px;background:#ffffff1c"></span>`;

       const breakdown = exerciseKeys.filter(k => x.dayData[k] > 0).map(k => `${exercises[k].name}: ${x.dayData[k]}`).join(" · ");
       const titleAttr = breakdown ? `${x.sum} rep (${breakdown})` : "0 ripetizioni";

       return `
         <div class="week-day" title="${titleAttr}">
           <span class="day-total">${x.sum}</span>
           <div class="stacked-col">${segments}</div>
           <small>${x.label}</small>
         </div>`;
     }).join("");
   }

   function renderStats() {
     setText("statsToday", total(today()));
     setText("statsAllTime", Object.values(state.days).reduce((sum, d) => sum + total(d), 0));
     renderLegend("statsWeekLegend");
     renderWeek("statsWeekBars", true);
   }

   function illustration(key) {
     const svgs = {
       pullups: `<svg viewBox="0 0 300 210" role="img" aria-label="Trazioni"><path class="bar" d="M45 32H255"/><circle class="person" cx="150" cy="75" r="15"/><path class="person" d="M132 91Q150 81 168 91L176 137Q150 150 124 137Z"/><path class="limb" d="M134 96L104 55L89 34M166 96L196 55L211 34M132 137L120 184M168 137L180 184"/></svg>`,
       dips: `<svg viewBox="0 0 300 210" role="img" aria-label="Dip"><path class="bar" d="M55 60V185M245 60V185M55 92H245"/><circle class="person" cx="150" cy="57" r="15"/><path class="person" d="M132 75Q150 66 168 75L175 124Q150 136 125 124Z"/><path class="limb" d="M135 82L95 92L72 110M165 82L205 92L228 110M134 124L122 177M166 124L178 177"/></svg>`,
       pushups: `<svg viewBox="0 0 300 210" role="img" aria-label="Piegamenti"><path class="floor" d="M28 178H272"/><circle class="person" cx="231" cy="75" r="14"/><path class="person" d="M211 83Q177 87 140 112L151 132Q190 113 228 94Z"/><path class="limb" d="M143 119L100 151L78 176M178 108L160 150L150 176M220 91L244 139L254 176M144 124L100 151"/></svg>`,
       squats: `<svg viewBox="0 0 300 210" role="img" aria-label="Squat"><path class="floor" d="M28 178H272"/><circle class="person" cx="156" cy="68" r="14"/><path class="person" d="M136 86L170 90L160 128L128 124Z"/><path class="limb" d="M154 90L198 104M128 124L96 140L104 176M160 128L188 142L180 176"/></svg>`,
       hspu: `<svg viewBox="0 0 300 210" role="img" aria-label="Push-up in verticale"><path class="floor" d="M28 178H272"/><circle class="person" cx="150" cy="148" r="14"/><path class="person" d="M138 82H162L159 130H141Z"/><path class="limb" d="M140 130L106 176M160 130L194 176M142 82L130 44M158 82L170 44"/></svg>`,
       pike: `<svg viewBox="0 0 300 210" role="img" aria-label="Pike push-up"><path class="floor" d="M28 178H272"/><circle class="person" cx="116" cy="136" r="13"/><path class="person" d="M128 122L182 68L196 82L142 134Z"/><path class="limb" d="M128 122L98 176M188 76L232 176"/></svg>`,
       legraises: `<svg viewBox="0 0 300 210" role="img" aria-label="Leg raises"><path class="bar" d="M45 32H255"/><path class="limb" d="M132 56L102 32M168 56L198 32"/><circle class="person" cx="150" cy="43" r="13"/><path class="person" d="M135 58H165L162 108H138Z"/><path class="limb" d="M144 108L124 52M156 108L176 52"/></svg>`
     };
     return svgs[key] || svgs.pushups;
   }

   function renderExercise() {
     if (!state.enabled[selected]) selected = firstActiveKey();
     const ex = exercises[selected];
     const count = today()[selected] || 0;
     const goal = state.goals[selected];
     setText("exerciseName", ex.name);
     setText("exerciseCount", count);
     setText("exerciseGoal", goal);
     document.getElementById("exerciseIllustration").innerHTML = illustration(selected);
     document.getElementById("exerciseProgressBar").style.width = `${Math.min(100, (count / goal) * 100)}%`;
     document.getElementById("addRep").style.background = ex.barGradient;
     const encouragement = count >= goal
       ? "Obiettivo raggiunto! Sei una macchina. 🔥"
       : count === 0
         ? "Si comincia. Sei più vicino di quanto pensi."
         : `Ancora ${goal - count} rep per raggiungere il tuo obiettivo!`;
     setText("exerciseEncouragement", encouragement);
     document.getElementById("undoRep").disabled = count === 0;
     document.getElementById("undoRep").style.opacity = count === 0 ? ".35" : "1";
   }

   function openGoals() {
     const list = document.getElementById("goalsList");
     list.innerHTML = exerciseKeys.map(key => {
       const ex = exercises[key];
       const isChecked = !!state.enabled[key];
       const goalVal = state.goals[key];
       return `
         <div class="goal-row" style="border-left-color:${ex.color}">
           <label class="goal-toggle">
             <input type="checkbox" data-enable="${key}" ${isChecked ? "checked" : ""}>
             <span class="goal-dot" style="background:${ex.color}"></span>
             <span>${ex.name}</span>
           </label>
           <input type="number" min="1" max="9999" data-goal="${key}" value="${goalVal}" ${isChecked ? "" : "disabled"}>
         </div>`;
     }).join("");

     list.querySelectorAll("[data-enable]").forEach(chk => {
       chk.addEventListener("change", () => {
         const input = list.querySelector(`[data-goal="${chk.dataset.enable}"]`);
         if (input) input.disabled = !chk.checked;
       });
     });

     document.getElementById("goalsModal").classList.add("open");
   }

   function closeGoals() {
     document.getElementById("goalsModal").classList.remove("open");
   }

   function changeRep(delta) {
     const key = todayKey();
     const counts = normalizeDay(state.days[key]);
     counts[selected] = Math.max(0, (counts[selected] || 0) + delta);
     state.days[key] = counts;
     save();
     render();
     if (delta > 0 && counts[selected] === state.goals[selected]) {
       showToast("Obiettivo di " + exercises[selected].name + " raggiunto! 🏆");
     } else if (delta > 0) {
       showToast("+1 ripetizione registrata");
     } else {
       showToast("Ultima ripetizione annullata");
     }
   }

   document.getElementById("addRep").addEventListener("click", () => changeRep(1));
   document.getElementById("undoRep").addEventListener("click", () => changeRep(-1));
   document.getElementById("backHome").addEventListener("click", () => showView("dashboard"));
   document.getElementById("homeBrand").addEventListener("click", e => { e.preventDefault(); showView("dashboard"); });
   document.getElementById("navHome").addEventListener("click", () => showView("dashboard"));
   document.getElementById("navStats").addEventListener("click", () => showView("stats"));
   document.getElementById("openStats").addEventListener("click", () => showView("stats"));
   document.getElementById("statsBack").addEventListener("click", () => showView("dashboard"));
   document.getElementById("navSettings").addEventListener("click", openGoals);
   document.getElementById("settingsOpen").addEventListener("click", openGoals);
   document.getElementById("editGoals").addEventListener("click", openGoals);
   document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", closeGoals));
   document.getElementById("goalsModal").addEventListener("click", e => { if (e.target.id === "goalsModal") closeGoals(); });

   document.getElementById("saveGoals").addEventListener("click", () => {
     const nextEnabled = {};
     const nextGoals = {};
     for (const key of exerciseKeys) {
       const chk = document.querySelector(`[data-enable="${key}"]`);
       const inp = document.querySelector(`[data-goal="${key}"]`);
       const val = Number(inp.value);
       if (!Number.isInteger(val) || val < 1 || val > 9999) {
         showToast("Inserisci obiettivi da 1 a 9999.");
         return;
       }
       nextEnabled[key] = !!chk.checked;
       nextGoals[key] = val;
     }
     state.enabled = nextEnabled;
     state.goals = nextGoals;
     if (!state.enabled[selected]) selected = firstActiveKey();
     save();
     closeGoals();
     render();
     showToast("Attività e obiettivi salvati!");
   });

   let activeDate = todayKey();
   setInterval(() => {
     if (todayKey() !== activeDate) {
       activeDate = todayKey();
       state.days[activeDate] = normalizeDay(state.days[activeDate]);
       save();
       render();
     }
   }, 30000);

   if ("serviceWorker" in navigator && location.protocol !== "file:") {
     window.addEventListener("load", () => {
       navigator.serviceWorker.register("./sw.js").catch(err => console.warn("Service worker non registrato:", err));
     });
   }

   render();
 })();
