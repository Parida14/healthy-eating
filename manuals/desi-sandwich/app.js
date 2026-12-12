const recipes = [
  ["Egg", "Masala egg", 7, "Onion|Chutney|Turmeric|Pepper|Chilli|Salt"],
  [
    "Chicken",
    "Tandoori chicken",
    5,
    "Cucumber|Onion|Dahi|Tandoori masala|Lemon",
  ],
  ["Paneer", "Paneer tikka", 10, "Onion|Capsicum|Dahi|Tandoori masala|Lemon"],
  ["Chana", "Masala chana", 5, "Onion|Dahi|Lemon|Chaat masala|Jeera"],
  [
    "Avocado",
    "Avocado egg chaat",
    5,
    "Boiled egg|Lemon|Chaat masala|Pepper|Chilli",
  ],
  [
    "Potato",
    "Bombay vegetable",
    5,
    "Cucumber|Tomato|Onion|Chutney|Chaat masala",
  ],
  ["Dahi", "Spicy dahi crunch", 5, "Carrot|Capsicum|Onion|Jeera|Salt|Chilli"],
  ["Aloo", "Masala aloo", 5, "Onion|Chutney|Jeera|Chilli|Salt"],
];
const groups = {
  Bread: ["Whole wheat", "Multigrain", "Sourdough"],
  Veggies: ["Onion", "Cucumber", "Capsicum", "Tomato", "Carrot"],
  Spreads: ["Chutney", "Dahi", "Avocado"],
  "Spices & extras": [
    "Chaat masala",
    "Tandoori masala",
    "Jeera",
    "Lemon",
    "Pepper",
    "Chilli",
    "Turmeric",
    "Salt",
    "Aloo",
    "Boiled egg",
  ],
};
const $ = (s) => document.querySelector(s),
  view = $("#view"),
  modal = $("dialog");
let id = 2,
  bread = "Whole wheat",
  items = defaults(),
  page = "Build",
  step = 0,
  day = "Sunday",
  favs = read("saved", []),
  list = read("list", {}),
  tasks = read("tasks", {}),
  timer;
function defaults() {
  return recipes[id][3].split("|");
}
function current() {
  return [id, bread, items];
}
function signature() {
  return JSON.stringify([id, bread, [...items].sort()]);
}
function title() {
  return items.length === defaults().length &&
    items.every((x) => defaults().includes(x))
    ? recipes[id][1]
    : recipes[id][0] + " sandwich";
}
function button(label, action, active = false, cls = "") {
  return `<button data-act="${action}" class="${cls}" ${active ? 'aria-pressed="true"' : ""}>${label}</button>`;
}
function render() {
  $("nav").innerHTML = ["Build", "Recipes", "Meal prep", "Groceries"]
    .map((p) => button(p, "page:" + p, page === p))
    .join("");
  const [base, name, time] = recipes[id];
  if (page === "Build") {
    view.innerHTML = `<div class="builder"><section><div class="line"><h1>Pick a filling</h1>${button("Shuffle ↻", "shuffle")}</div>
<div class="options bases">${recipes.map(([x], i) => button(x === "Potato" ? "Bombay veg" : x, "base:" + i, id === i)).join("")}</div>
<p class="hint">Good pairings are preselected. Tap to add or remove.</p>
${Object.entries(groups)
  .map(
    ([k, options]) =>
      `<div class="group"><strong>${k}</strong><div class="options">${options
        .filter((x) => x !== base && !(base === "Potato" && x === "Aloo"))
        .sort((a, b) => defaults().includes(b) - defaults().includes(a))
        .map((x) =>
          button(
            x,
            (k === "Bread" ? "bread:" : "item:") + x,
            bread === x || items.includes(x),
          ),
        )
        .join("")}</div></div>`,
  )
  .join("")}</section>
<aside><div class="plate">${sandwich(base, items, bread)}</div><div class="line"><h2>${title()}</h2>${button(favs.some((f) => f.key === signature()) ? "♥" : "♡", "save", false, "heart")}</div>
<p>1 sandwich · ~${time} min${[1, 4, 5, 7].includes(id) || items.includes("Boiled egg") || items.includes("Aloo") ? " with prep" : ""}</p>
<div class="actions">${button("Start cooking →", "cook", false, "primary")}${button("＋ Groceries", "add")}</div><div role="status"></div></aside></div>`;
    $(".heart").ariaLabel = "Toggle favourite";
  } else if (page === "Recipes") {
    const card = ([i, b, a], act, label) =>
      `<button class="tile" data-act="${act}">${sandwich(recipes[i][0], a, b)}<strong>${label}</strong><span>${recipes[i][2]} min · Customize →</span></button>`;
    view.innerHTML =
      "<h1>Recipes</h1>" +
      (favs.length
        ? '<h3>Favourites</h3><div class="grid">' +
          favs
            .map((f, i) => card(f.data, "fav:" + i, f.name + " · " + f.data[1]))
            .join("") +
          "</div><h3>All eight</h3>"
        : "") +
      '<div class="grid">' +
      recipes
        .map(([x, n, t, s], i) =>
          card([i, "Whole wheat", s.split("|")], "base:" + i, n),
        )
        .join("") +
      "</div>";
  } else if (page === "Meal prep") prep();
  else checklist();
}
const has = (x) => items.includes(x);
function guide() {
  const base = recipes[id][0],
    hot = id === 0 || id === 2;
  const qty = {
    Onion:
      id === 6
        ? "1 tbsp chopped onion"
        : id === 5
          ? "2–3 thin onion slices"
          : "2 tbsp chopped onion",
    Cucumber: "4 cucumber slices",
    Capsicum: id === 6 ? "2 tbsp chopped capsicum" : "¼ sliced capsicum",
    Tomato: "2–3 thin tomato slices",
    Carrot: "¼ grated carrot",
    Chutney: "1 tbsp green chutney",
    Dahi:
      (id === 3 ? "¼ cup" : id === 2 ? "1 tbsp" : "2 tbsp") +
      " thick plain Greek yogurt",
    Avocado: "¼ mashed avocado",
    "Chaat masala": (id === 3 ? "½" : "¼") + " tsp chaat masala",
    "Tandoori masala": "½ tsp tandoori masala",
    Jeera: "¼ tsp roasted cumin",
    Lemon: "1 tsp lemon juice",
    Pepper: id === 0 ? "¼ tsp black pepper" : "a pinch of black pepper",
    Chilli: "chopped green chilli to taste",
    Turmeric: "¼ tsp turmeric",
    Salt: "a pinch of salt",
    Aloo: "½ small boiled potato, sliced",
    "Boiled egg": id === 4 ? "2 hard-boiled eggs" : "1 hard-boiled egg",
  };
  const main = [
    "2 eggs",
    "115 g chopped cooked chicken",
    "100 g cubed paneer",
    "½ cup drained, rinsed canned chickpeas",
    "½ medium avocado",
    "½ small boiled potato, sliced",
    "½ cup thick plain Greek yogurt",
    "1 small boiled potato",
  ][id];
  const steps = [],
    push = (...a) => steps.push(a);
  push(
    "Gather for one",
    [
      `2 slices of ${bread.toLowerCase()} bread`,
      main,
      ...(hot ? ["1 tsp oil"] : []),
      ...items.map((x) => qty[x]),
    ].join(" • "),
  );
  if (id === 1)
    push(
      "Check the chicken",
      "Use fully cooked chicken. For raw chicken, follow Meal prep → Chicken first. Serve chilled or reheat to 74°C before mixing.",
    );
  if ([5, 7].includes(id) || has("Aloo") || has("Boiled egg"))
    push(
      "Prep ahead",
      [
        [5, 7].includes(id) || has("Aloo")
          ? "Use boiled potato. If raw, boil separately for 12–20 minutes until fork-tender."
          : "",
        has("Boiled egg")
          ? "Peel and slice the hard-boiled egg. See Meal prep for boiling instructions."
          : "",
      ].join(" "),
    );
  push(
    "Toast the bread",
    "Toast both slices until crisp, or use a dry tawa over medium heat for 1–2 minutes per side.",
    60,
  );
  const picked = (...a) =>
    a
      .filter(has)
      .map((x) => qty[x])
      .join(", ");
  const veg = picked(
    "Onion",
    "Capsicum",
    "Carrot",
    ...(id === 0 ? ["Chilli"] : []),
  );
  const seasoning = picked(
    "Turmeric",
    "Pepper",
    "Salt",
    "Jeera",
    "Chaat masala",
    "Tandoori masala",
    ...(id === 0 ? [] : ["Chilli"]),
  );
  if (hot) {
    if (id === 2 && (seasoning || has("Dahi")))
      push(
        "Coat the paneer",
        "Toss the paneer with " +
          picked(
            "Dahi",
            ...groups["Spices & extras"].filter(
              (x) => !["Boiled egg", "Lemon", "Aloo"].includes(x),
            ),
          ) +
          ".",
      );
    if (veg)
      push(
        "Soften the vegetables",
        "Heat 1 tsp oil over medium heat. Cook " + veg + " for 2 minutes.",
        120,
      );
    const pan = veg ? "" : "Heat 1 tsp oil over medium heat. ";
    if (!id)
      push(
        "Scramble the eggs",
        pan +
          "Beat 2 eggs" +
          (seasoning ? " with " + seasoning : "") +
          ". Pour into the pan and stir gently for 2–3 minutes until fully set.",
        120,
      );
    else
      push(
        "Brown the paneer",
        pan + "Add paneer and turn gently for 3–4 minutes until golden.",
        180,
      );
  } else {
    const mix = [
      id === 5 ? "" : veg,
      id === 5 ? "" : picked("Dahi", "Lemon"),
      id === 5 ? "" : seasoning,
    ]
      .filter(Boolean)
      .join(", ");
    push(
      "Make the filling",
      [
        "",
        "Place the chicken in a bowl.",
        "",
        "Roughly crush the chickpeas with a fork.",
        "Mash the avocado.",
        "Slice the boiled potato thinly.",
        "Spoon thick yogurt into a bowl. Drain any excess liquid.",
        "Mash the boiled potato with a fork.",
      ][id] + (mix ? " Mix in " + mix + "." : ""),
    );
  }
  const spread = picked(
      "Chutney",
      "Avocado",
      ...([0, 5].includes(id) ? ["Dahi"] : []),
    ),
    layers = picked(
      "Cucumber",
      "Tomato",
      "Aloo",
      "Boiled egg",
      ...(id === 5 ? ["Onion", "Capsicum", "Carrot"] : []),
    );
  push(
    "Stack and serve",
    [
      spread ? "Spread " + spread + " on the toast." : "",
      "Add the filling.",
      layers
        ? (has("Tomato") || has("Cucumber")
            ? "Pat wet vegetables dry and layer on "
            : "Layer on ") +
          layers +
          "."
        : "",
      id === 5 && seasoning ? "Sprinkle with " + seasoning + "." : "",
      (hot || id === 5) && has("Lemon") ? "Finish with lemon juice." : "",
      "Close, press lightly and eat fresh.",
    ].join(" "),
  );
  return steps;
}
function cook() {
  clearInterval(timer);
  const steps = guide(),
    last = step === steps.length - 1;
  modal.innerHTML = `<div class="line"><small>${step < 0 ? "Full recipe" : "Step " + (step + 1) + " of " + steps.length}</small>${button("Close ×", "close")}</div><h2 id="dish">${title()}</h2>
${steps
  .map(
    ([name, body, seconds], i) =>
      `<section class="${step === i || step < 0 ? "" : "hide"}"><h3>${name}</h3>${
        i === 0
          ? "<ul>" +
            body
              .split(" • ")
              .map((x) => "<li>" + x + "</li>")
              .join("") +
            "</ul>"
          : "<p>" + body + "</p>"
      }${seconds && step === i ? button("Start " + seconds / 60 + " min timer", "time:" + seconds) : ""}</section>`,
  )
  .join("")}
<div class="actions">${step > 0 ? button("Back", "back") : ""}${button(step < 0 ? "Steps" : "Full recipe", "full")}${button("Print", "print")}${step >= 0 ? button(last ? "Done" : "Next →", last ? "close" : "next", false, "primary") : ""}</div>`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.onclose = () => clearInterval(timer);
const batch = {
  Chicken:
    "For two portions, cut 340 g raw boneless breast on a separate board. Wash hands and utensils. Heat 2 tsp oil on medium, add chicken, salt and pepper. Turn for 7–10 minutes, until the thickest pieces reach 74°C (165°F). Divide into two shallow containers and chill promptly. Freeze the later portion if needed. Thaw in the fridge.",
  Eggs: "Cover 2 eggs with 2.5 cm cold water. Bring to a full boil. Turn off heat, cover for 12 minutes, then chill in ice water for 5 minutes. Dry and refrigerate in shells.",
  Potatoes:
    "Boil a small potato in water for 12–20 minutes until a fork slides in easily. Refrigerate promptly if saving for later.",
  "Green chutney":
    "Use a jar or blend 1 cup coriander, ½ cup mint, 1 green chilli, ½ tsp cumin, 1 tbsp lemon juice, a pinch of salt and 1–2 tbsp water. Keep chilled or freeze small portions.",
  "Storage & safety":
    'Keep the fridge at 4°C or below. Chill perishables within 2 hours, or 1 hour above 32°C. Allow 3–4 days for cooked chicken and prepared egg or chicken fillings, 7 days for hard-boiled eggs. Aim for 2–3 days for chopped vegetables and homemade chutney. Slice juicy vegetables fresh. Freeze sliced bread. Carry sandwiches with ice packs. <a href="https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts">Storage chart ↗</a> · <a href="https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures">Cooking temperatures ↗</a> · <a href="https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety">Handling ↗</a>',
};
function checks(data, keys, prefix = "") {
  return (
    `<progress value="${keys.filter((k) => data[prefix + k]).length}" max="${keys.length}"></progress>` +
    keys
      .map(
        (k) =>
          `<label><input type="checkbox" data-key="${prefix + k}" ${data[prefix + k] ? "checked" : ""}><span>${k}</span></label>`,
      )
      .join("")
  );
}
function prep() {
  const keys =
    day === "Sunday"
      ? [
          "Check bread, eggs, chana and dahi",
          "Cook chicken or boil potatoes as needed",
          "Chop onion and wash vegetables",
          "Check chutney and date chilled portions",
        ]
      : [
          "Restock bread, paneer, avocado and dahi",
          "Cook fresh chicken or thaw in the fridge",
          "Boil eggs or potatoes if needed",
          "Slice capsicum, chop onion and grate carrot",
        ];
  view.innerHTML = `<div class="builder"><section><h1>Meal prep</h1><p>Prep only what you’ll use. Assemble fresh.</p>${["Sunday", "Wednesday"].map((d) => button(d, "day:" + d, d === day)).join("")}${checks(tasks, keys, day)}${button("Reset this day", "reset")}</section><section><h2>Batch basics</h2>${Object.entries(
    batch,
  )
    .map(
      ([k, v]) =>
        "<details><summary>" + k + "</summary><p>" + v + "</p></details>",
    )
    .join("")}</section></div>`;
}
function checklist() {
  view.innerHTML =
    '<section class="narrow"><h1>Groceries</h1><p>Combined shopping list · saved on this device</p>' +
    (Object.keys(list).length
      ? checks(list, Object.keys(list)) +
        button("Reset checks", "reset") +
        button("Clear list", "clear")
      : "<p>Choose a sandwich and tap “＋ Groceries” to add its ingredients.</p>") +
    button("Build a sandwich", "page:Build", false, "primary") +
    "</section>";
}
document.onchange = (e) => {
  if (!e.target.dataset.key) return;
  const shop = page === "Groceries",
    data = shop ? list : tasks;
  data[e.target.dataset.key] = e.target.checked;
  save(shop ? "list" : "tasks", data);
  $("progress").value = document.querySelectorAll("input:checked").length;
};
document.onclick = (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const [act, x] = el.dataset.act.split(":");
  switch (act) {
    case "page":
      page = x;
      break;
    case "base":
    case "shuffle":
      id =
        act === "shuffle" ? (id + 1 + Math.floor(Math.random() * 7)) % 8 : +x;
      items = defaults();
      if (page === "Recipes") bread = "Whole wheat";
      page = "Build";
      break;
    case "bread":
      bread = x;
      break;
    case "item":
      items = has(x) ? items.filter((t) => t !== x) : [...items, x];
      break;
    case "save": {
      const key = signature();
      favs = favs.some((f) => f.key === key)
        ? favs.filter((f) => f.key !== key)
        : [...favs, { key, name: title(), data: current() }];
      save("saved", favs);
      break;
    }
    case "fav":
      [id, bread, items] = favs[x].data;
      page = "Build";
      break;
    case "add": {
      const names = {
        Egg: "Eggs",
        "Boiled egg": "Eggs",
        Potato: "Potatoes",
        Aloo: "Potatoes",
        Chana: "Canned chickpeas",
        Chicken: "Chicken breast",
        Dahi: "Thick Greek yogurt",
        Chutney: "Green chutney",
        Jeera: "Roasted cumin",
      };
      for (let k of [
        bread + " bread",
        recipes[id][0],
        ...items,
        ...([0, 2].includes(id) ? ["Oil"] : []),
      ])
        list[names[k] || k] ??= false;
      save("list", list);
      $("[role=status]").textContent = "Added to groceries ✓";
      return;
    }
    case "cook":
      step = 0;
      return cook();
    case "next":
      step++;
      return cook();
    case "back":
      step--;
      return cook();
    case "full":
      step = step < 0 ? 0 : -1;
      return cook();
    case "close":
      return modal.close();
    case "print":
      return window.print();
    case "time": {
      el.disabled = true;
      const end = Date.now() + x * 1000;
      function tick() {
        let t = Math.ceil((end - Date.now()) / 1000);
        el.textContent =
          t > 0
            ? Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0")
            : "Time’s up!";
        if (t <= 0) clearInterval(timer);
      }
      timer = setInterval(tick, 250);
      tick();
      return;
    }
    case "day":
      day = x;
      break;
    case "clear":
      if (confirm("Remove all groceries?")) {
        list = {};
        save("list", list);
      }
      break;
    case "reset":
      if (page === "Groceries") {
        for (let k in list) list[k] = false;
        save("list", list);
      } else {
        for (let k in tasks) if (k.startsWith(day)) tasks[k] = false;
        save("tasks", tasks);
      }
      break;
  }
  render();
  if (["page", "fav", "base"].includes(act)) window.scrollTo(0, 0);
  else
    Array.from(document.querySelectorAll("[data-act]"))
      .find((b) => b.dataset.act === el.dataset.act)
      ?.focus({ preventScroll: true });
};
render();
