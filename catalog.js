export const exhibits = {
  radio: {
    number: "01", title: "Radio for the Rain", material: "An unfinished radio", mark: "◉",
    caption: "It was meant to tune in to weather.",
    story: "Someone wired a dial to a contact microphone, hoping to tune from a single drop to a full downpour. The dial turned. The tuning never worked. The label beside it still reads ‘light rain’.",
    contribution: "Turns overlooked sounds into material for a short listening ritual."
  },
  map: {
    number: "02", title: "The Map of Almosts", material: "An unfinished map", mark: "◇",
    caption: "It only charts the roads you didn’t take.",
    story: "A mapmaker started recording routes they nearly walked. The legend has one sign: a dotted line for the turn you thought about taking. Every line ends at its first corner.",
    contribution: "Turns a path you nearly took into a route worth trying."
  },
  lantern: {
    number: "03", title: "Lantern for a Stranger", material: "An unfinished lantern", mark: "✦",
    caption: "It was built to pass the light on.",
    story: "A lantern maker cut one extra window for a paper note. Each person who borrowed the lantern was meant to leave a message for the next. The first slip is still blank.",
    contribution: "Gives one person a small way to leave a trace for the next."
  }
};

const experiments = {
  radio: {
    title: "One minute of weather",
    text: "Take your phone to a window or sheltered doorway. Spend two minutes recording three ten-second clips of the weather. Play them back with your eyes closed. Write one detail you only noticed on playback. The test works if you can tell two clips apart by that detail."
  },
  map: {
    title: "The first unmade turn",
    text: "Draw the first two turns of a walk you do often. Circle one turn you usually pass. Spend ten minutes taking it and write down one detail that would help another person find the spot again. The test works if they can follow your directions to that detail."
  },
  lantern: {
    title: "A note for the next person",
    text: "Fold a piece of paper into a stand and write one thing worth noticing in this room. Leave a line for the next reader and invite one person to add a detail within ten minutes. The test works if their detail points to something you had missed."
  },
  "map+radio": {
    title: "A detour you can hear",
    text: "Give yourself 15 minutes. Mark one turn you usually pass on a hand-drawn map. Take the turn and record ten seconds of sound before and after it. Give the two clips and your map to a friend. The test works if they can match a clip to its side of the turn and name the sound that gave it away."
  },
  "lantern+radio": {
    title: "A listening note for a stranger",
    text: "Give yourself 15 minutes. Record ten seconds of a quiet sound nearby. Leave a folded note for a friend with one clue and ask them to find and record the same sound. The test works if they find it using the clue and add one new clue for the person after them."
  },
  "lantern+map": {
    title: "Pass on an unmade turn",
    text: "Give yourself 15 minutes. Draw one turn you nearly took and write one question about what could be around it. Hand the folded map to a friend. Ask them to take the turn and add a tiny map of a new possibility. The test works if two people leave two different possible routes on the same sheet."
  }
};

export function draftFor(ids) {
  if (new Set(ids).size !== ids.length || !ids.every(id => Object.hasOwn(exhibits, id))) return null;
  const experiment = experiments[[...ids].sort().join("+")];
  return experiment ? { ...experiment, ids: [...ids] } : null;
}
