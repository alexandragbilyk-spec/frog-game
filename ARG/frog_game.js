//  ========= 1) RIDDLES =========

const RIDDLES = [
  {
    id: "p1",
    title: "Riddle 1",
    story: "You'll need to solve the riddle",
    question: "you measure my life in hours and I serve you by expiring.I'm quick when im thin and slow when I'm fat.the wind is my enemy.What am I?", 
    image: "frog_defualt_wizard_ARG.gif",
    answer: "Candle",
    success: "✅ Correct!"
  },
  {
    id: "p2",
    title: "Riddle 2",
    story: "I am always hungry, I must always be fed.The finger I touch will soon turn red. Water will kill me, but wind gives me breath. What am I?",
    image: "frog_defualt_wizard_ARG.gif",
    answer: "Fire",
    success: "✅ Correct!"
  },
  {
    id: "p3",
    title: "Riddle 3",
    story: "At what temperature will human blood start to boil? at standard sea-level atmospheric pressure? in degrees celsuis.",
   image: "frog_defualt_wizard_ARG.gif",
    answer: "100°C",
    success: "✅ Correct! Riddle 3 solved."
  },

  // // RIDDLE TEMPLATE (copy/paste to add a new riddle)
  // {
  //   id: "p4",
  //   title: "Riddle 4: Your Title",
  //   story: "Story text goes here.",
  //   question: "Question text goes here.",
  //   image: "optional.png",        // optional
  //   answer: "ANSWER",             // what player must type
  //   success: "✅ Success message"
  // },
];

//  ========= 2) FINAL LOCK =========

const FINAL_LOCK = {
  title: "Final Lock",
  story: "You made it to the final lock. One last message to escape!",
  question: "Enter any message now.",
  answer: "",
  success: "✅ Final Lock solved! You escaped!",
  wrong: "❌ Try again."
};


//  ========= 3) TIMER + STORAGE =========

const TOTAL_SECONDS = 20 * 60;

const LS_STARTED = "ds_escape_started";
const LS_ENDTIME = "ds_escape_end_ms";
const LS_SOLVED  = "ds_escape_solved";


//  ========= 4) HELPERS =========

function loadJSON(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}

function saveJSON(key, obj) {
  localStorage.setItem(key, JSON.stringify(obj));
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}


//  ========= 5) TIMER FUNCTIONALITY =========

function isGameRunning() {
  if (localStorage.getItem(LS_STARTED) !== "true") return false;

  const endRaw = localStorage.getItem(LS_ENDTIME);
  const endMs = parseInt(endRaw || "", 10);
  return Number.isFinite(endMs) && endMs > 0;
}

function getTimeLeftSeconds() {
  if (!isGameRunning()) return TOTAL_SECONDS;

  const endMs = parseInt(localStorage.getItem(LS_ENDTIME), 10);
  return Math.max(0, Math.floor((endMs - Date.now()) / 1000));
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}

function updateTimerUI() {
  const el = document.getElementById("timer");
  if (!el) return;
  el.textContent = formatTime(getTimeLeftSeconds());
}

function runTimerLoop() {
  updateTimerUI();

  setInterval(() => {
    updateTimerUI();

    if (isGameRunning() && getTimeLeftSeconds() <= 0) {
      const successOn = document.getElementById("screen-success").classList.contains("active");
      if (!successOn) showScreen("screen-fail");
    }
  }, 250);
}


//  ========= 6) GAME START / RESTART =========
//  Start Game ALWAYS resets everything:
//  - timer
//  - solved status

function startNewGame() {
  localStorage.setItem(LS_STARTED, "true");
  localStorage.setItem(LS_ENDTIME, String(Date.now() + TOTAL_SECONDS * 1000));

  const solved = {};
  for (const r of RIDDLES) solved[r.id] = false;
  saveJSON(LS_SOLVED, solved);

  buildMenu();
  showScreen("screen-menu");
}


//  ========= 7) QUIT GAME =========
//  QUIT clears localStorage game data.
//  window.close() may be blocked by browsers, but the save data is still cleared.

function quitGame() {
  localStorage.removeItem(LS_STARTED);
  localStorage.removeItem(LS_ENDTIME);
  localStorage.removeItem(LS_SOLVED);

  window.close();

  showScreen("screen-start");
  updateTimerUI();
}


//  ========= 8) MENU BUILDING =========
//  Menu buttons are generated automatically from RIDDLES.

function buildMenu() {
  const grid = document.getElementById("menuGrid");
  const solved = loadJSON(LS_SOLVED, {});
  grid.innerHTML = "";

  for (const r of RIDDLES) {
    const btn = document.createElement("button");
    btn.className = "menuBtn";

    const status = solved[r.id] ? "✅ Solved" : "🔒 Not Solved";
    btn.innerHTML = `${r.title}<span class="status">${status}</span>`;

    btn.addEventListener("click", () => openRiddle(r.id));

    grid.appendChild(btn);
  }

  updateFinalLockButton();
}


//  ========= 9) FINAL LOCK BUTTON UNLOCKING =========
//  Final Lock unlocks when ALL riddles are solved.

function updateFinalLockButton() {
  const solved = loadJSON(LS_SOLVED, {});

  const allSolved = RIDDLES.every(r => solved[r.id] === true);

  const btnFinal = document.getElementById("btnFinalLock");
  const statusFinal = document.getElementById("statusFinal");

  btnFinal.disabled = !allSolved;
  statusFinal.textContent = allSolved ? "✅ Unlocked" : "🔒 Locked";
}


//  ========= 10) RIDDLE SCREEN =========

let currentRiddle = null;

function openRiddle(id) {
  currentRiddle = RIDDLES.find(r => r.id === id);
  if (!currentRiddle) return;

  document.getElementById("pTitle").textContent = currentRiddle.title;
  document.getElementById("pStory").textContent = currentRiddle.story;
  document.getElementById("pQuestion").textContent = currentRiddle.question;

  // Riddle Images (optional per riddle)
  const img = document.getElementById("pImage");
  if (img) {
    if (currentRiddle.image) {
      img.src = currentRiddle.image;
      img.style.display = "block";
    } else {
      img.src = "";
      img.style.display = "none";
    }
  }

  document.getElementById("pAnswer").value = "";
  document.getElementById("pMsg").textContent = "";

  showScreen("screen-puzzle");
}

function checkRiddleAnswer() {
  if (!currentRiddle) return;

  const user = document.getElementById("pAnswer").value.trim().toUpperCase();
  const correct = String(currentRiddle.answer).trim().toUpperCase();

  const msg = document.getElementById("pMsg");

  if (user === correct) {
    msg.textContent = currentRiddle.success;

    const solved = loadJSON(LS_SOLVED, {});
    solved[currentRiddle.id] = true;
    saveJSON(LS_SOLVED, solved);

    // Rebuild menu + re-check Final Lock unlock conditions
    buildMenu();
    updateFinalLockButton();
  } else {
    msg.textContent = "❌ Not correct. Try again.";
  }
}

//  ========= 11) FINAL LOCK ROOM =========

function openFinalLock() {
  document.getElementById("finalInput").value = "";
  document.getElementById("finalMsg").textContent = "";
  showScreen("screen-final");
}

function checkFinalCode() {
  const solved = loadJSON(LS_SOLVED, {});
  const msg = document.getElementById("finalMsg");

  const allSolved = RIDDLES.every(r => solved[r.id] === true);
  if (!allSolved) {
    msg.textContent = "⚠ Solve all riddles before attempting the Final Lock.";
    return;
  }

  const guess = document.getElementById("finalInput").value.trim();

  if (guess.length > 0) {
    showScreen("screen-success");
  } else {
    msg.textContent = "⚠ Type any message to continue.";
  }
}


//  ========= 12) WIRE BUTTONS =========

function wireUI() {
  document.getElementById("btnStartGame").addEventListener("click", startNewGame);

  document.getElementById("btnFinalLock").addEventListener("click", openFinalLock);
  document.getElementById("btnQuit").addEventListener("click", quitGame);

  document.getElementById("btnCheckAnswer").addEventListener("click", checkRiddleAnswer);
  document.getElementById("btnBackToMenu").addEventListener("click", () => {
    buildMenu();
    showScreen("screen-menu");
  });

  document.getElementById("btnFinalCheck").addEventListener("click", checkFinalCode);
  document.getElementById("btnFinalBack").addEventListener("click", () => {
    buildMenu();
    showScreen("screen-menu");
  });

  document.getElementById("btnPlayAgain").addEventListener("click", startNewGame);
  document.getElementById("btnTryAgain").addEventListener("click", startNewGame);
}


//  ========= 13) INITIALIZE =========
//
//  Runs once when page loads.
//  Timer will display, but will not count down until Start Game is pressed.

wireUI();
runTimerLoop();
updateTimerUI();
