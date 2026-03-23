let step = 0;
let currentLevel = "";
let solution = [];

// ─────────────── LEVEL HINTS ───────────────
const HINTS = {
    easy:   "3 steps: Remove the dot → Move shape to top-right → Expand shape",
    medium: "4 steps: Remove dot → Swap A right → Swap B left → Expand A",
    hard:   "5 steps: Remove dot → Expand cyan → Expand orange → Move cyan → Move orange"
};

// ─────────────── HELPERS ───────────────

function setMessage(text, type) {
    const el = document.getElementById("message");
    el.textContent = text;
    el.className = "message-box msg-" + type;
    if (type === "error") {
        el.style.animation = "none";
        requestAnimationFrame(() => { el.style.animation = ""; });
    }
}

function updateProgress() {
    const total = solution.length;
    const pct   = total ? (step / total) * 100 : 0;
    document.getElementById("progressFill").style.width = pct + "%";
    document.getElementById("stepLabel").textContent    = "Step " + step + " / " + total;

    // Update step dots
    const container = document.getElementById("stepDots");
    container.innerHTML = "";
    for (let i = 0; i < total; i++) {
        const dot = document.createElement("div");
        dot.className = "step-dot" +
            (i < step ? " done" : i === step ? " current" : "");
        container.appendChild(dot);
    }
}

function hideAll() {
    document.getElementById("circle").style.display              = "none";
    document.getElementById("shapeH").style.display              = "none";
    document.getElementById("mediumContainer").style.display     = "none";
    document.getElementById("easyGoal").style.display            = "none";
    document.getElementById("mediumGoalContainer").style.display = "none";
    document.getElementById("hardGoal").style.display            = "none";

    document.getElementById("btnMoveA").style.display   = "none";
    document.getElementById("btnMoveB").style.display   = "none";
    document.getElementById("btnExpandH").style.display = "none";
    document.getElementById("btnMoveH").style.display   = "none";

    document.querySelectorAll(".lvl-btn").forEach(b => b.classList.remove("active"));
}

function fadeDot(id) {
    const dot = document.getElementById(id);
    if (!dot) return;
    dot.style.opacity   = "0";
    dot.style.transform = id === "dot" && currentLevel === "easy"
        ? "translateX(-50%) scale(0)"
        : "scale(0)";
    setTimeout(() => { dot.style.display = "none"; }, 420);
}

// ─────────────── START LEVEL ───────────────

function startLevel(level) {
    step         = 0;
    currentLevel = level;

    hideAll();
    document.getElementById("btn" + level.charAt(0).toUpperCase() + level.slice(1))
            .classList.add("active");
    document.getElementById("stepTracker").style.display = "block";

    // Show level hint
    const hintEl = document.getElementById("levelHint");
    hintEl.style.display = "block";
    hintEl.textContent   = "💡 " + HINTS[level];

    if (level === "easy") {
        solution = ["delete", "move", "expand"];
        setupEasy();
    } else if (level === "medium") {
        solution = ["delete", "moveA", "moveB", "expand"];
        setupMedium();
    } else if (level === "hard") {
        solution = ["delete", "expand", "expandH", "move", "moveH"];
        setupHard();
    }

    updateProgress();
    setMessage("Level " + level.toUpperCase() + " started!  Follow the hint above ↑", "info");
}

// ─────────────── APPLY ACTION ───────────────

function applyAction(action) {
    if (!currentLevel) {
        setMessage("⚠️  Please select a level first!", "error");
        return;
    }

    // Ignore irrelevant actions silently (still show error if pressed wrong)
    if (step >= solution.length) {
        setMessage("🎉  Already solved!  Pick a new level.", "win");
        return;
    }

    if (action === solution[step]) {

        /* ── Easy / Hard: Delete dot ── */
        if (action === "delete") {
            if (currentLevel === "medium") {
                fadeDot("mediumDot");
            } else {
                fadeDot("dot");
            }
        }

        /* ── Move (main shape) ── */
        if (action === "move") {
            const shape = document.getElementById("shape");
            if (currentLevel === "easy") {
                shape.style.top  = "-18px";
                shape.style.left = "82px";
            } else if (currentLevel === "hard") {
                shape.style.top  = "12px";
                shape.style.left = "12px";
            }
        }

        /* ── Expand (main shape) ── */
        if (action === "expand") {
            const shape = document.getElementById("shape");
            if (currentLevel === "easy") {
                shape.style.width  = "50px";
                shape.style.height = "50px";
            } else if (currentLevel === "hard") {
                shape.style.width  = "42px";
                shape.style.height = "42px";
            } else if (currentLevel === "medium") {
                // Expand shapeA in medium
                const A = document.getElementById("shapeA");
                A.style.width  = "44px";
                A.style.height = "44px";
            }
        }

        /* ── Medium: Move A ── */
        if (action === "moveA") {
            document.getElementById("shapeA").style.left = "120px";
        }

        /* ── Medium: Move B ── */
        if (action === "moveB") {
            document.getElementById("shapeB").style.left = "20px";
        }

        /* ── Hard: Expand 2nd shape (orange) ── */
        if (action === "expandH") {
            const sh = document.getElementById("shapeH");
            sh.style.width  = "42px";
            sh.style.height = "42px";
        }

        /* ── Hard: Move 2nd shape (orange) to top-right ── */
        if (action === "moveH") {
            const sh = document.getElementById("shapeH");
            sh.style.top  = "10px";
            sh.style.left = "80px";
        }

        step++;
        updateProgress();

        if (step === solution.length) {
            setMessage("🎉  Goal Achieved!  Excellent work on " + currentLevel.toUpperCase() + "!", "win");
        } else {
            const remaining = solution.length - step;
            setMessage("✅  Correct!  " + remaining + " step" + (remaining > 1 ? "s" : "") + " remaining…", "success");
        }

    } else {
        // Give a helpful hint about what's expected
        const expected = solution[step]
            .replace("moveA", "Move A")
            .replace("moveB", "Move B")
            .replace("expandH", "Expand 2nd")
            .replace("moveH", "Move 2nd")
            .replace("delete", "Delete")
            .replace("expand", "Expand")
            .replace("move", "Move");
        setMessage("❌  Wrong operator!  Think about which difference to reduce next. (Hint: try " + expected + ")", "error");
    }
}

// ─────────────── SETUP FUNCTIONS ───────────────

function setupEasy() {
    /*
      EASY — 3 steps
      ──────────────
      Current: 30×30 GREEN shape at center, small red dot below
      Goal   : 50×50 GREEN shape at top-right overflow, no dot
      Steps  : delete → move → expand
    */
    const shape = document.getElementById("shape");
    shape.style.background = "linear-gradient(135deg, #34d399, #059669)";
    shape.style.boxShadow  = "0 0 14px rgba(52,211,153,0.6)";
    shape.style.width      = "30px";
    shape.style.height     = "30px";
    shape.style.top        = "55px";
    shape.style.left       = "55px";
    shape.style.opacity    = "1";
    shape.style.display    = "block";

    const dot = document.getElementById("dot");
    dot.className       = "game-dot dot-easy";
    dot.style.display   = "block";
    dot.style.opacity   = "1";
    dot.style.transform = "translateX(-50%)";

    document.getElementById("circle").style.display   = "block";
    document.getElementById("easyGoal").style.display = "block";
}

function setupMedium() {
    /*
      MEDIUM — 4 steps
      ─────────────────
      Current: Yellow A (left:20), Pink B (left:130), pink dot at top
      Goal   : A moved right (left:120, bigger 44×44), B moved left (left:20), no dot
      Steps  : delete → moveA → moveB → expand
    */
    // Reset shapeA
    const A = document.getElementById("shapeA");
    A.style.left   = "20px";
    A.style.width  = "36px";
    A.style.height = "36px";

    // Reset shapeB
    const B = document.getElementById("shapeB");
    B.style.left   = "130px";
    B.style.width  = "36px";
    B.style.height = "36px";

    // Reset medium dot
    const md = document.getElementById("mediumDot");
    md.style.display   = "block";
    md.style.opacity   = "1";
    md.style.transform = "translateX(-50%)";

    document.getElementById("mediumContainer").style.display    = "block";
    document.getElementById("mediumGoalContainer").style.display = "block";
    document.getElementById("btnMoveA").style.display   = "inline-block";
    document.getElementById("btnMoveB").style.display   = "inline-block";
}

function setupHard() {
    /*
      HARD — 5 steps
      ───────────────
      Current: CYAN shape (20×20) at bottom-left  +  ORANGE shape (22×22) at top-right inside circle
               + large yellow dot at bottom-right
      Goal   : CYAN (42×42) at top-LEFT  +  ORANGE (42×42) at top-RIGHT  — no dot
      Steps  : delete → expand → expandH → move → moveH

      Differences from Easy:
        • 2 shapes instead of 1
        • Different colors (cyan + orange vs green)
        • Unique starting positions for each shape
        • Both shapes must expand AND move
        • 5 steps vs 3
    */
    const shape = document.getElementById("shape");
    shape.style.background = "linear-gradient(135deg, #38bdf8, #0284c7)";
    shape.style.boxShadow  = "0 0 14px rgba(56,189,248,0.6)";
    shape.style.width      = "20px";
    shape.style.height     = "20px";
    shape.style.top        = "95px";
    shape.style.left       = "15px";
    shape.style.opacity    = "1";
    shape.style.display    = "block";

    const shapeH = document.getElementById("shapeH");
    shapeH.style.width   = "22px";
    shapeH.style.height  = "22px";
    shapeH.style.top     = "18px";
    shapeH.style.left    = "98px";
    shapeH.style.opacity = "1";
    shapeH.style.display = "block";

    const dot = document.getElementById("dot");
    dot.className       = "game-dot dot-hard";
    dot.style.display   = "block";
    dot.style.opacity   = "1";
    dot.style.transform = "none";

    document.getElementById("circle").style.display   = "block";
    document.getElementById("hardGoal").style.display = "block";
    document.getElementById("btnExpandH").style.display = "inline-block";
    document.getElementById("btnMoveH").style.display   = "inline-block";
}