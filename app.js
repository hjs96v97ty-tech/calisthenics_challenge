(() => {
  "use strict";
  const KEY = "calisthenics-challenge-v1";
  const exercises = {
    pullups: { name: "Trazioni", goal: 50, color: "#1685ff" },
    dips: { name: "Dip", goal: 40, color: "#20c878" },
    pushups: { name: "Piegamenti", goal: 60, color: "#ff741c" }
  };
  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  };
  const freshDay = () => ({ pullups: 0, dips: 0, pushups: 0 });
  let state = loadState();
  let selected = "pullups";
  let toastTimer;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.goals && saved.days) {
        saved.today = todayKey();
        saved.days[saved.today] ||= freshDay();
        return saved;
      }
    } catch (e) { console.warn("Dati locali non leggibili:", e); }
    return { goals: { pullups: 50, dips: 40, pushups: 60 }, days: { [todayKey()]: freshDay() }, today: todayKey() };
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function today() { return state.days[todayKey()] || freshDay(); }
  function total(obj) { return Object.values(obj).reduce((a,b)=>a+b,0); }
  function goalTotal() { return total(state.goals); }
  function setText(id, value) { const el = document.getElementById(id); if (el) el.textContent = value; }
  function showToast(message) {
    const el = document.getElementById("toast");
    el.textContent = message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(()=>el.classList.remove("show"),1900);
  }
  function showView(name) {
    document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
    document.getElementById(name+"View").classList.add("active");
    document.querySelectorAll(".nav-item").forEach(v=>v.classList.remove("selected"));
    if(name==="dashboard") document.getElementById("navHome").classList.add("selected");
    if(name==="stats") document.getElementById("navStats").classList.add("selected");
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function render() {
    const counts = today();
    const done = total(counts), target = goalTotal();
    setText("totalProgressText", `${done} / ${target}`);
    setText("totalPercent", `${Math.min(100,Math.round(done/target*100))}%`);
    document.getElementById("totalProgressBar").style.width = `${Math.min(100,done/target*100)}%`;
    setText("dailyFoot", done >= target ? "Obiettivo totale raggiunto. Grande lavoro! 💪" : `${Math.max(0,target-done)} ripetizioni al tuo obiettivo totale.`);
    Object.keys(exercises).forEach(key=>{
      setText(key+"Count",counts[key]);
      setText(key+"Goal",state.goals[key]);
      document.getElementById(key+"Bar").style.width = `${Math.min(100,counts[key]/state.goals[key]*100)}%`;
    });
    setText("todayLabel",new Date().toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long"}).toUpperCase());
    setText("streakCount",calculateStreak());
    renderWeek("weekBars",false);
    renderExercise();
    renderStats();
  }
  function calculateStreak() {
    let n=0, d=new Date();
    for(let i=0;i<365;i++){
      const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      const v=state.days[key];
      if(v && total(v)>0){n++;d.setDate(d.getDate()-1);} else break;
    }
    return n;
  }
  function renderWeek(id,large) {
    const el=document.getElementById(id); if(!el)return;
    const days=["Dom","Lun","Mar","Mer","Gio","Ven","Sab"], now=new Date(), entries=[];
    for(let i=6;i>=0;i--){
      const d=new Date(now);d.setDate(now.getDate()-i);
      const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      entries.push({label:days[d.getDay()],value:total(state.days[key]||freshDay())});
    }
    const max=Math.max(1,...entries.map(x=>x.value));
    el.innerHTML=entries.map(x=>`<div class="week-day"><i style="--bar-height:${Math.max(5,x.value/max* (large?95:52))}px" title="${x.value} ripetizioni"></i><small>${x.label}</small></div>`).join("");
  }
  function renderStats() {
    setText("statsToday",total(today()));
    setText("statsAllTime",Object.values(state.days).reduce((sum,d)=>sum+total(d),0));
    renderWeek("statsWeekBars",true);
  }
  function illustration(key) {
    const svgs = {
      pullups:`<svg viewBox="0 0 300 210" role="img" aria-label="Illustrazione animata di una trazione"><path class="bar" d="M45 32H255"/><circle class="person" cx="150" cy="75" r="15"/><path class="person" d="M132 91Q150 81 168 91L176 137Q150 150 124 137Z"/><path class="limb" d="M134 96L104 55L89 34M166 96L196 55L211 34M132 137L120 184M168 137L180 184"/></svg>`,
      dips:`<svg viewBox="0 0 300 210" role="img" aria-label="Illustrazione animata di un dip"><path class="bar" d="M55 60V185M245 60V185M55 92H245"/><circle class="person" cx="150" cy="57" r="15"/><path class="person" d="M132 75Q150 66 168 75L175 124Q150 136 125 124Z"/><path class="limb" d="M135 82L95 92L72 110M165 82L205 92L228 110M134 124L122 177M166 124L178 177"/></svg>`,
      pushups:`<svg viewBox="0 0 300 210" role="img" aria-label="Illustrazione animata di un piegamento"><path class="floor" d="M28 178H272"/><circle class="person" cx="231" cy="75" r="14"/><path class="person" d="M211 83Q177 87 140 112L151 132Q190 113 228 94Z"/><path class="limb" d="M143 119L100 151L78 176M178 108L160 150L150 176M220 91L244 139L254 176M144 124L100 151"/></svg>`
    };
    return svgs[key];
  }
  function renderExercise() {
    const ex=exercises[selected], count=today()[selected], goal=state.goals[selected];
    setText("exerciseName",ex.name);setText("exerciseCount",count);setText("exerciseGoal",goal);
    document.getElementById("exerciseIllustration").innerHTML=illustration(selected);
    document.getElementById("exerciseProgressBar").style.width=`${Math.min(100,count/goal*100)}%`;
    document.getElementById("addRep").style.background=`linear-gradient(110deg,${ex.color},${selected==="pullups"?"#54aaff":selected==="dips"?"#65e4a8":"#ffad65"})`;
    const encouragement=count>=goal?"Obiettivo raggiunto! Sei una macchina. 🔥":count===0?"Si comincia. Sei più vicino di quanto pensi.":`Ancora ${goal-count} rep per raggiungere il tuo obiettivo!`;
    setText("exerciseEncouragement",encouragement);
    document.getElementById("undoRep").disabled=count===0;
    document.getElementById("undoRep").style.opacity=count===0?".35":"1";
  }
  function openGoals() {
    document.getElementById("goalPullups").value=state.goals.pullups;
    document.getElementById("goalDips").value=state.goals.dips;
    document.getElementById("goalPushups").value=state.goals.pushups;
    document.getElementById("goalsModal").classList.add("open");
  }
  function closeGoals() { document.getElementById("goalsModal").classList.remove("open"); }
  function changeRep(delta) {
    const counts=today();
    counts[selected]=Math.max(0,counts[selected]+delta);
    state.days[todayKey()]=counts;save();render();
    if(delta>0 && counts[selected]===state.goals[selected]) showToast("Obiettivo di "+exercises[selected].name+" raggiunto! 🏆");
    else if(delta>0) showToast("+1 ripetizione registrata");
    else showToast("Ultima ripetizione annullata");
  }
  document.querySelectorAll(".activity-card").forEach(card=>card.addEventListener("click",()=>{
    selected=card.dataset.activity;renderExercise();showView("exercise");
  }));
  document.getElementById("addRep").addEventListener("click",()=>changeRep(1));
  document.getElementById("undoRep").addEventListener("click",()=>changeRep(-1));
  document.getElementById("backHome").addEventListener("click",()=>showView("dashboard"));
  document.getElementById("homeBrand").addEventListener("click",e=>{e.preventDefault();showView("dashboard");});
  document.getElementById("navHome").addEventListener("click",()=>showView("dashboard"));
  document.getElementById("navStats").addEventListener("click",()=>showView("stats"));
  document.getElementById("openStats").addEventListener("click",()=>showView("stats"));
  document.getElementById("statsBack").addEventListener("click",()=>showView("dashboard"));
  document.getElementById("navSettings").addEventListener("click",openGoals);
  document.getElementById("settingsOpen").addEventListener("click",openGoals);
  document.getElementById("editGoals").addEventListener("click",openGoals);
  document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeGoals));
  document.getElementById("goalsModal").addEventListener("click",e=>{if(e.target.id==="goalsModal")closeGoals();});
  document.getElementById("saveGoals").addEventListener("click",()=>{
    const values={pullups:+document.getElementById("goalPullups").value,dips:+document.getElementById("goalDips").value,pushups:+document.getElementById("goalPushups").value};
    if(Object.values(values).some(v=>!Number.isInteger(v)||v<1||v>9999)){showToast("Inserisci obiettivi da 1 a 9999.");return;}
    state.goals=values;save();closeGoals();render();showToast("Obiettivi aggiornati!");
  });
  // Mantiene la giornata corretta anche se la pagina resta aperta a mezzanotte.
  let activeDate=todayKey();
  setInterval(()=>{if(todayKey()!==activeDate){activeDate=todayKey();state.days[activeDate] ||= freshDay();save();render();}},30000);
  if("serviceWorker" in navigator && location.protocol!=="file:"){
    window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(err=>console.warn("Service worker non registrato:",err)));
  }
  render();
})();