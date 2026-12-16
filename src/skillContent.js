// Questions assume production React, one mounted component and no remount.
export const concepts = [
  { id: "effects", title: "Effect dependencies", notes: "An effect runs after mount. With [] it skips later renders. With [count] it runs again when count changes.",
    prompt: "When does React run an effect again? Explain what the dependency array controls.",
    probe: "If the component renders again, how does React decide whether to run your effect?",
    tasks: [
      ["After mount, count changes once. Which effect runs again?", "useEffect(syncA, []);\nuseEffect(syncB, [count]);", ["Only syncA", "Only syncB", "Both"], 1],
      ["Only theme changes. Which effect runs again?", "useEffect(load, [userId]);\nuseEffect(paint, [theme]);", ["Only paint", "Only load", "Both"], 0]
    ] },
  { id: "state", title: "State updates", notes: "A handler reads the state snapshot of its render. Functional updates receive the latest queued value.",
    prompt: "Explain how React processes two state updates in the same click handler.",
    probe: "Does calling a setter change the value captured by the current handler?",
    tasks: [
      ["Starting at 0, what appears after this click?", "setCount(count + 1);\nsetCount(count + 1);", ["0", "1", "2"], 1],
      ["Starting at 3, what appears after this click?", "setCount(n => n + 1);\nsetCount(n => n + 1);", ["4", "3", "5"], 2]
    ] },
  { id: "keys", title: "List identity", notes: "Stable keys let React match siblings across renders. An index key associates component state with position when a list is reordered.",
    prompt: "Explain what a key tells React about a row when a list changes order.",
    probe: "If two editable rows swap places, how does React know which row owns a draft?",
    tasks: [
      ["Rows reorder. Which key keeps a draft with its item?", "items.map((item, i) => <Row key={/* ? */} item={item} />)", ["i", "item.id (stable)", "Math.random()"], 1],
      ["A new row is prepended. Where does the old first row’s local state stay?", "items.map((item, i) => <Row key={i} item={item} />)", ["At index 0", "With the old item", "In every row"], 0]
    ] }
];
