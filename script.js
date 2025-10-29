// Get user's name using prompt
const userName = prompt("Please enter your name:");

// Display user's name in the header
document.getElementById("userNameDisplay").textContent = userName;


// ===== CONFIGURATION =====
const examConfig = {
  durationSeconds: 10 * 60, // 10 minutes
  violationLimit: 5,
};

// ===== QUESTIONS =====
const questions = [
  { q: "Capital of india?", choices: ["Delhi", "Mumbai", "Bangalore", "Hyderabad"], answer: 0 },
  {
    q: "Which is a mammal?",
    choices: ["Shark", "Dolphin", "Lobster", "Octopus"],
    answer: 1,
  },
  { q: "Capital of France?", choices: ["Berlin", "Paris", "Rome"], answer: 1 },
];

// ===== STATE =====
let current = 0;
let answers = Array(questions.length).fill(null);
let violations = 0;
let remaining = examConfig.durationSeconds;
let submitted = false;

// ===== ELEMENTS =====
const qText = document.getElementById("question-text");
const choicesBox = document.getElementById("choices");
const timer = document.getElementById("timer");
const warn = document.getElementById("warningArea");
const vioText = document.getElementById("violations");

// ===== FUNCTIONS =====
function renderQuestion() {
  const q = questions[current];
  qText.textContent = `${current + 1}. ${q.q}`;
  choicesBox.innerHTML = "";

  q.choices.forEach((c, i) => {
    const div = document.createElement("div");
    div.className = "choice";
    div.textContent = c;

    if (answers[current] === i) div.style.background = "#bfdbfe";

    div.onclick = () => {
      answers[current] = i;
      renderQuestion();
    };

    choicesBox.appendChild(div);
  });
}

function showWarning(msg) {
  warn.textContent = msg;
  setTimeout(() => (warn.textContent = ""), 3000);
}

function recordViolation(reason) {
  violations++;
  vioText.textContent = `Violations: ${violations}`;
  showWarning(reason);

  if (violations >= examConfig.violationLimit) {
    submitExam("Auto-submitted: too many violations");
  }
}

function updateTimer() {
    if (submitted) return;

    // enforce a 3-minute test
    examConfig.durationSeconds = 3 * 60;
    if (remaining > examConfig.durationSeconds) remaining = examConfig.durationSeconds;

    if (remaining <= 0) return submitExam("Time up");

    remaining--;
    const m = String(Math.floor(remaining / 60)).padStart(2, "0");
    const s = String(remaining % 60).padStart(2, "0");
    timer.textContent = `Time: ${m}:${s}`;
}

function submitExam(reason = "submitted") {
    submitted = true;
    document.getElementById("quiz").classList.add("hidden");
    const res = document.getElementById("result");
    res.classList.remove("hidden");

    // Calculate correct answers
    let correct = 0;
    answers.forEach((answer, index) => {
        if (answer === questions[index].answer) {
            correct++;
        }
    });

    // Display results
    document.getElementById("resultText").textContent =
        `${reason}. You got ${correct} out of ${questions.length} correct.
        Violations recorded: ${violations}.`;
}

// ===== BUTTONS =====
document.getElementById("prevBtn").onclick = () => {
  if (current > 0) {
    current--;
    renderQuestion();
  }
};
document.getElementById("nextBtn").onclick = () => {
  if (current < questions.length - 1) {
    current++;
    renderQuestion();
  }
};
document.getElementById("submitBtn").onclick = () => {
  if (confirm("Submit exam now?")) submitExam();
};

// ===== TIMER =====
setInterval(updateTimer, 1000);

// ===== RENDER FIRST QUESTION =====
renderQuestion();

// ===== ANTI CHEAT SECTION =====

// Disable right-click
document.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  recordViolation("Right click not allowed");
});

// Disable copy/paste
["copy", "paste", "cut"].forEach((ev) =>
  document.addEventListener(ev, (e) => {
    e.preventDefault();
    recordViolation(`${ev} blocked`);
  })
);

// Detect tab switching
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    recordViolation("Switched tab or minimized");
  }
});

// Detect devtools shortcuts
window.addEventListener("keydown", (e) => {
  if (
    e.key === "F12" ||
    (e.ctrlKey && e.shiftKey && ["I", "C", "J"].includes(e.key.toUpperCase()))
  ) {
    e.preventDefault();
    recordViolation("Developer tools blocked");
  }
});

// Disable selection
document.addEventListener("selectstart", (e) => e.preventDefault());
