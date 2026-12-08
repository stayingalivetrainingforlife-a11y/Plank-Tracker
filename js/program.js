/* Programme data: 8-week progressive plank plan */
const PROGRAMME = {
  phases: [
    { id: 1, weeks: [1, 2], name: "Foundation", front: 30, side: 20, deadbug: 45, birddog: 60, taps: 45, bridge: 45, rounds: 2, focus: "Learn the brace: ribs down, glutes tight, keep breathing." },
    { id: 2, weeks: [3, 4], name: "Build", front: 40, side: 30, deadbug: 45, birddog: 60, taps: 45, bridge: 45, rounds: 2, focus: "Longer holds. Quality still beats seconds." },
    { id: 3, weeks: [5, 6], name: "Strength", front: 50, side: 35, deadbug: 50, birddog: 60, taps: 50, bridge: 50, rounds: 2, focus: "Add plank reach-outs. Four front sets now." },
    { id: 4, weeks: [7, 8], name: "Peak", front: 60, side: 45, deadbug: 50, birddog: 60, taps: 50, bridge: 50, rounds: 3, focus: "Peak week. Re-test at the end of week 8." }
  ],
  sessions: {
    A: { name: "Session A — Front plank focus", day: 1 },
    B: { name: "Session B — Side plank + anti-rotation", day: 3 },
    C: { name: "Session C — Mixed circuit", day: 5 }
  },
  restBetweenSets: 60,
  restBetweenExercises: 30,
  transition: 10
};

function phaseForWeek(week) {
  if (week > 8) return PROGRAMME.phases[3];
  return PROGRAMME.phases.find((p) => week >= p.weeks[0] && week <= p.weeks[1]) || PROGRAMME.phases[0];
}

function sessionDays() { return { 1: "A", 3: "B", 5: "C" }; }

function buildSteps(key, phase) {
  const P = PROGRAMME;
  const steps = [];
  const push = (ex, label, seconds, type) => steps.push({ ex, label, seconds, type: type || "timed" });

  push("march", "Warm-up: march on the spot", 60);
  push("catcow", "Warm-up: cat-cow", 45);
  push("bridge", "Warm-up: glute bridge", 45, "reps");

  if (key === "A") {
    for (let s = 1; s <= 3; s++) {
      push("frontplank", `Front plank — set ${s} of 3`, phase.front);
      if (s < 3) push("rest", "Rest", P.restBetweenSets, "rest");
    }
    push("rest", "Rest", P.restBetweenExercises, "rest");
    for (let s = 1; s <= 3; s++) {
      push("deadbug", `Dead bug — set ${s} (8 per side)`, phase.deadbug, "reps");
      if (s < 3) push("rest", "Rest", P.restBetweenExercises, "rest");
    }
    for (let s = 1; s <= 2; s++) {
      push("bridge", `Glute bridge — set ${s} (12 reps)`, phase.bridge, "reps");
      if (s < 2) push("rest", "Rest", P.restBetweenExercises, "rest");
    }
  }

  if (key === "B") {
    for (let s = 1; s <= 3; s++) {
      push("sideplank", `Side plank right — set ${s}`, phase.side);
      push("rest", "Transition", P.transition, "rest");
      push("sideplank", `Side plank left — set ${s}`, phase.side);
      if (s < 3) push("rest", "Rest", P.restBetweenSets, "rest");
    }
    push("rest", "Rest", P.restBetweenExercises, "rest");
    for (let s = 1; s <= 3; s++) {
      push("birddog", `Bird-dog — set ${s} (8 per side)`, phase.birddog, "reps");
      if (s < 3) push("rest", "Rest", P.restBetweenExercises, "rest");
    }
    for (let s = 1; s <= 2; s++) {
      push("taps", `Shoulder taps — set ${s} (10 taps)`, phase.taps, "reps");
      if (s < 2) push("rest", "Rest", P.restBetweenExercises, "rest");
    }
  }

  if (key === "C") {
    for (let r = 1; r <= phase.rounds; r++) {
      push("frontplank", `Round ${r}: front plank`, phase.front);
      push("rest", "Rest", P.restBetweenExercises, "rest");
      push("sideplank", `Round ${r}: side plank right`, phase.side);
      push("rest", "Transition", P.transition, "rest");
      push("sideplank", `Round ${r}: side plank left`, phase.side);
      push("rest", "Rest", P.restBetweenSets, "rest");
      push("birddog", `Round ${r}: bird-dog (8 per side)`, phase.birddog, "reps");
      if (r < phase.rounds) push("rest", "Rest", P.restBetweenExercises, "rest");
    }
  }

  if (phase.id >= 3 && (key === "A" || key === "C")) {
    for (let s = 1; s <= 2; s++) {
      push("reachout", `Plank reach-out — set ${s} (6 per side)`, 45, "reps");
      if (s < 2) push("rest", "Rest", P.restBetweenExercises, "rest");
    }
  }
  return steps;
}

const EXERCISES = {
  march: {
    name: "March on the spot", anim: "march",
    cues: ["Tall posture", "Relaxed shoulders", "Lift knees comfortably"],
    steps: ["Stand tall and march briskly", "Swing the arms naturally", "Keep breathing through the nose"]
  },
  catcow: {
    name: "Cat-cow", anim: "catcow",
    cues: ["Move slowly with the breath", "No forcing at end range"],
    steps: ["On hands and knees", "Breathe out, round the spine up (cat)", "Breathe in, gently arch down (cow)"]
  },
  frontplank: {
    name: "Front plank", anim: "frontplank",
    cues: ["Elbows under shoulders", "Glutes squeezed hard", "Ribs down — no sagging", "Breathe throughout"],
    steps: ["Forearms down, elbows under shoulders", "Tuck the tailbone slightly, squeeze glutes", "Head in line with the spine, eyes down", "Hold — stop the moment hips sag"]
  },
  sideplank: {
    name: "Side plank", anim: "sideplank",
    cues: ["Elbow under shoulder", "Body in one straight line", "Stack the feet", "Hips high"],
    steps: ["Lie on your side, elbow under shoulder", "Lift the hips until body is straight", "Top hand on hip or raised", "Hold, then switch sides"]
  },
  deadbug: {
    name: "Dead bug", anim: "deadbug",
    cues: ["Lower back flat on the floor", "Slow — this is not a race", "Exhale as the leg extends"],
    steps: ["Lie on your back, arms up, knees bent at 90°", "Press the lower back gently into the floor", "Extend one arm back and the opposite leg out", "Return with control, alternate sides"]
  },
  birddog: {
    name: "Bird-dog", anim: "birddog",
    cues: ["Hips level — no tilting", "Reach long, not high", "2-second hold at the top"],
    steps: ["On hands and knees, spine neutral", "Extend one arm forward and the opposite leg back", "Hold 2 seconds without wobbling", "Return slowly, alternate sides"]
  },
  bridge: {
    name: "Glute bridge", anim: "bridge",
    cues: ["Drive through the heels", "Squeeze glutes at the top", "Ribs down, no arching the back"],
    steps: ["Lie on your back, knees bent, feet flat", "Push through the heels and lift the hips", "Squeeze the glutes hard at the top", "Lower slowly, repeat"]
  },
  taps: {
    name: "Shoulder taps (knee plank)", anim: "taps",
    cues: ["Hips still — resist twisting", "Knees down to protect the lower back", "Slow and controlled"],
    steps: ["Knee plank position, hands under shoulders", "Lift one hand and tap the opposite shoulder", "Replace it, then alternate", "Keep the hips square to the floor"]
  },
  reachout: {
    name: "Plank reach-out", anim: "reachout",
    cues: ["From a solid plank", "Slide the hand forward — don't lift", "Hips completely still"],
    steps: ["Set up in a front plank", "Slide one hand forward 10 cm and back", "Keep the hips dead still", "Alternate hands"]
  },
  rest: { name: "Rest", anim: "rest", cues: [], steps: [] }
};
