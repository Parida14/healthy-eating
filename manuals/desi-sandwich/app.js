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
  favs = read("saved", []);
const timers = new Set();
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
// Estimated kcal, protein, carbs and fat per 100 g. See README for assumptions.
const foods = {
  "Whole wheat": [252, 12.5, 42.7, 3.5],
  Multigrain: [265, 13.4, 43.3, 4.2],
  Sourdough: [272, 10.8, 51.9, 2.4],
  Egg: [143, 12.6, 0.7, 9.5],
  "Boiled egg": [155, 12.6, 1.1, 10.6],
  Chicken: [165, 31, 0, 3.6],
  Paneer: [314, 20, 4.5, 25],
  Chana: [139, 7, 22.5, 2.8],
  Avocado: [160, 2, 8.5, 14.7],
  Aloo: [87, 1.9, 20.1, 0.1],
  Dahi: [73, 9.95, 3.94, 1.92],
  Onion: [40, 1.1, 9.3, 0.1],
  Cucumber: [15, 0.7, 3.6, 0.1],
  Capsicum: [20, 0.9, 4.6, 0.2],
  Tomato: [18, 0.9, 3.9, 0.2],
  Carrot: [41, 0.9, 9.6, 0.2],
  Chutney: [40, 2, 7, 1],
  Oil: [884, 0, 0, 100],
  Lemon: [22, 0.4, 6.9, 0.2],
  Chilli: [40, 2, 9, 0.2],
  "Chaat masala": [200, 7, 35, 4],
  "Tandoori masala": [280, 10, 45, 7],
  Jeera: [375, 18, 44, 22],
  Pepper: [251, 10, 64, 3],
  Turmeric: [312, 10, 67, 3],
  Salt: [0, 0, 0, 0],
};
function nutrition(i, loaf, extras) {
  const base = recipes[i][0];
  const portions = {
    Egg: 100,
    Chicken: 115,
    Paneer: 100,
    Chana: 82,
    Avocado: 75,
    Potato: 60,
    Dahi: 120,
    Aloo: 120,
  };
  const grams = {
    Onion: i === 6 ? 10 : 20,
    Cucumber: 28,
    Capsicum: i === 6 ? 18 : 30,
    Tomato: 40,
    Carrot: 15,
    Chutney: 15,
    Dahi: i === 3 ? 60 : i === 2 ? 15 : 30,
    Avocado: 37.5,
    "Chaat masala": i === 3 ? 2 : 1,
    "Tandoori masala": 2,
    Jeera: 0.5,
    Lemon: 5,
    Pepper: i === 0 ? 0.6 : 0.2,
    Chilli: 3,
    Turmeric: 0.75,
    Salt: 0,
    Aloo: 60,
    "Boiled egg": i === 4 ? 100 : 50,
  };
  const totals = [0, 0, 0, 0];
  function add(key, weight) {
    foods[key].forEach((v, j) => (totals[j] += (v * weight) / 100));
  }
  add(loaf, 64);
  add(base === "Potato" ? "Aloo" : base, portions[base]);
  if (["Egg", "Chicken", "Paneer"].includes(base)) add("Oil", 4.5);
  extras.forEach((x) => add(x, grams[x]));
  const [kcal, protein, carbs, fat] = totals.map(Math.round);
  const summary = `≈${kcal} kcal · ${protein}g protein`;
  const prep = [
    i === 1 && "cooked chicken",
    extras.includes("Boiled egg") && "hard-boiled eggs",
    ([5, 7].includes(i) || extras.includes("Aloo")) && "boiled potato",
  ].filter(Boolean);
  const timing = prep.length
    ? "Have ready: " + prep.join(", ")
    : "Cooking time";
  return `<time title="${timing}">${recipes[i][2]} min${prep.length ? " with prep" : ""}</time> <b title="Per sandwich · ${carbs}g carbs · ${fat}g fat">${summary}</b>`;
}
function render() {
  $("nav").innerHTML = ["Build", "Recipes", "Meal prep", "Keep on hand"]
    .map((p) => button(p, "page:" + p, page === p))
    .join("");
  const [base] = recipes[id];
  if (page === "Build") {
    view.innerHTML = `<div class="builder"><section><div class="line"><h1>Pick a filling</h1>${button("Shuffle ↻", "shuffle")}</div>
<div class="options bases">${recipes.map(([x], i) => button(x === "Potato" ? "Bombay veg" : x, "base:" + i, id === i)).join("")}</div>
<p class="hint">Good pairings are preselected. Tap to add or remove.</p>
${Object.entries(groups)
  .map(
    ([k, options]) =>
      `<div class="group"><strong>${k}</strong><div class="options">${options
        .map((x) => {
          const included = x === base || (base === "Potato" && x === "Aloo");
          if (included)
            return `<button disabled aria-pressed="true" title="Already included as the filling">${x}</button>`;
          return button(
            x,
            (k === "Bread" ? "bread:" : "item:") + x,
            bread === x || items.includes(x),
          );
        })
        .join("")}</div></div>`,
  )
  .join("")}</section>
<aside><div class="plate">${sandwich(base)}</div><div class="line"><h2>${title()}</h2>${button(favs.some((f) => f.key === signature()) ? "♥" : "♡", "save", false, "heart")}</div>
<div class="macros">${nutrition(id, bread, items)}</div>
<div class="actions">${button("Start cooking →", "cook", false, "primary")}</div></aside></div>`;
    $(".heart").ariaLabel = "Toggle favourite";
  } else if (page === "Recipes") {
    const card = (
      i,
      act,
      label,
      loaf = "Whole wheat",
      extras = recipes[i][3].split("|"),
    ) =>
      `<button class="tile" data-act="${act}">${sandwich(recipes[i][0])}<strong>${label}</strong><span>${nutrition(i, loaf, extras)}</span></button>`;
    view.innerHTML =
      "<h1>Recipes</h1>" +
      (favs.length
        ? '<h3>Favourites</h3><div class="grid">' +
          favs
            .map((f, i) =>
              card(
                f.data[0],
                "fav:" + i,
                f.name + " · " + f.data[1],
                f.data[1],
                f.data[2],
              ),
            )
            .join("") +
          "</div><h3>All eight</h3>"
        : "") +
      '<div class="grid">' +
      recipes.map(([, n], i) => card(i, "base:" + i, n)).join("") +
      "</div>";
  } else if (page === "Meal prep") prep();
  else pantry();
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
  const ingredients = [
    `2 slices of ${bread.toLowerCase()} bread`,
    main,
    ...(hot ? ["1 tsp oil"] : []),
    ...items.map((x) => qty[x]),
  ];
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
  return { ingredients, steps };
}
function cook() {
  const { ingredients, steps } = guide();
  modal.innerHTML = `<div class="line cook-head"><div><small>1 sandwich</small><h2 id="dish">${title()}</h2></div>
  <div class="actions">${button("Print", "print")}${button("Close ×", "close")}</div></div>
  <div class="recipe-flow">
  <section class="ingredients"><h3>Ingredients</h3><ul>${ingredients.map((x) => `<li>${x}</li>`).join("")}</ul></section>
  <section><h3>Method</h3><ol>${steps.map(([name, body, seconds]) => `<li><div class="line"><strong>${name}</strong>${seconds ? button("Start " + seconds / 60 + " min timer", "time:" + seconds) : ""}</div><p>${body}</p></li>`).join("")}</ol></section></div>`;
  modal.showModal();
  modal.scrollTop = 0;
}
modal.onclose = () => {
  timers.forEach(clearInterval);
  timers.clear();
};
const batch = [
  [
    "Chicken",
    "2 portions",
    [
      "Cut 340 g boneless chicken on a separate board. Wash hands, board and utensils.",
      "Heat 2 tsp oil over medium heat. Add chicken, salt and pepper.",
      "Turn for 7–10 minutes. Check the thickest piece reaches 74°C with a food thermometer.",
      "Divide into two shallow boxes. Refrigerate promptly or freeze one portion.",
    ],
  ],
  [
    "Eggs",
    "2 eggs",
    [
      "Cover eggs with 2.5 cm of cold water. Bring to a boil.",
      "Turn off heat, cover and leave for 12 minutes.",
      "Chill in ice water for 5 minutes. Dry and refrigerate in the shell.",
    ],
  ],
  [
    "Potatoes",
    "1 potato",
    [
      "Boil a small potato for 12–20 minutes until a fork slides in easily.",
      "Use now or cut into portions and refrigerate promptly.",
    ],
  ],
  [
    "Green chutney",
    "Small batch",
    [
      "Blend 1 cup coriander, ½ cup mint, 1 green chilli and ½ tsp cumin.",
      "Add 1 tbsp lemon juice, a pinch of salt and 1–2 tbsp water. Blend until smooth.",
      "Refrigerate promptly or freeze small portions. For store-bought chutney, follow the label.",
    ],
  ],
];
const storage = [
  ["Cooked chicken", "Shallow airtight box per portion", "3–4 days"],
  ["Boiled potatoes", "Shallow box with lid", "3–4 days"],
  ["Hard-boiled eggs", "Lidded box, shells on", "7 days"],
  ["Egg or chicken filling", "Small airtight box", "3–4 days"],
  ["Chopped veg", "Separate lidded boxes", "2–3 days*"],
  ["Fresh chutney", "Clean jar with tight lid", "2–3 days*"],
];
function prep() {
  view.innerHTML = `<section class="prep">
  <div class="line prep-top"><h1>Meal prep</h1><div class="prep-switch">${button("Prep", "panel:prep", true)}${button("Storage", "panel:storage")}</div></div>
  <div class="prep-layout" data-panel="prep">
  <div class="prep-days">
  <article><h2>Sunday</h2>
    <dl>
      <dt>Cook</dt><dd>Cook chicken or boil potatoes.</dd>
      <dt>Veg</dt><dd>Dice onion. Wash cucumber and capsicum.</dd>
      <dt>Store</dt><dd>Freeze chicken for later in the week.</dd>
    </dl>
  </article>
  <article><h2>Wednesday</h2>
    <dl>
      <dt>Prep</dt><dd>Boil eggs or potatoes. Thaw chicken in the fridge.</dd>
      <dt>Veg</dt><dd>Slice capsicum, dice onion and grate carrot.</dd>
      <dt>Check</dt><dd>Restock bread, paneer, avocado and dahi.</dd>
    </dl>
  </article>
  <section class="prep-guide"><h2>Quick guides</h2>
  ${batch.map(([name, amount, steps]) => `<details name="guides"><summary><strong>${name}</strong><span>${amount}</span></summary><ol>${steps.map((line) => `<li>${line}</li>`).join("")}</ol></details>`).join("")}
  </section></div>
  <section class="storage">
  <h2>Storage &amp; safety</h2>
  <p class="chill"><strong>Fridge at 4°C or colder.</strong> Refrigerate within 2 hours, or 1 hour above 32°C. Discard food left out longer.</p>
  <table aria-label="Refrigerated storage"><thead><tr><th>Food</th><th>Container</th><th>Fridge</th></tr></thead>
  <tbody>${storage.map((row) => `<tr><th scope="row">${row[0]}</th><td>${row[1]}</td><td>${row[2]}</td></tr>`).join("")}</tbody></table>
  <p class="note">* Freshness targets for veg and chutney. Slice cucumber and tomato just before eating.</p>
  <ul><li>Use clean, food-safe containers. Date each portion from the day you cooked it, even if you mix it into a filling later.</li>
  <li>Freeze extra bread in a freezer bag. Toast from frozen.</li>
  <li>Pack cold sandwiches in an insulated bag with ice packs.</li></ul>
  <div class="sources"><a href="https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts">Fridge times ↗</a> · <a href="https://ask.fsis.usda.gov/article/How-do-I-handle-leftovers-safely">Leftovers ↗</a> · <a href="https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures">Temperatures ↗</a></div>
  </section></div></section>`;
}
function pantry() {
  const staples = [
    [
      "Bread & fillings",
      [
        ["Bread", "1 loaf, any kind"],
        ["Eggs", "2"],
        ["Paneer", "100 g"],
        ["Canned chana", "1 can"],
        ["Thick plain dahi", "250 g"],
        ["Chicken breast", "170 g raw, frozen"],
      ],
    ],
    [
      "Fresh produce",
      [
        ["Onions", "2 small"],
        ["Potatoes", "2 small"],
        ["Cucumber & tomato", "1 each"],
        ["Capsicum & carrot", "1 each"],
        ["Lemon", "1"],
        ["Green chillies", "2–3"],
      ],
    ],
    [
      "Spices & spreads",
      [
        ["Green chutney", "1 small jar"],
        ["Chaat masala", ""],
        ["Tandoori masala", ""],
        ["Roasted jeera", ""],
        ["Turmeric & black pepper", ""],
        ["Salt & cooking oil", ""],
      ],
    ],
  ];
  view.innerHTML = `<section class="pantry">
    <h1>Keep on hand</h1>
    <p>These staples cover <strong>7 of 8 recipes</strong>. Quantities are enough to make each of those seven once.</p>
    <div class="stock">${staples.map(([heading, rows]) => `<article><h2>${heading}</h2><dl>${rows.map(([item, amount]) => `<div><dt>${item}</dt><dd>${amount}</dd></div>`).join("")}</dl></article>`).join("")}</div>
    <div class="bonus"><img src="${imageRoot}avocado.webp" alt="" width="82" height="66" loading="lazy"><div><strong>Want all eight?</strong><p>Add one ripe avocado for avocado egg chaat.</p></div>${button("View recipe →", "base:4")}</div>
    <p class="hint">Whole wheat, multigrain or sourdough all work. For homemade chutney, add fresh coriander and mint.</p>
  </section>`;
}
document.onclick = (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const [act, x] = el.dataset.act.split(":");
  switch (act) {
    case "panel":
      $(".prep-layout").dataset.panel = x;
      for (const control of document.querySelectorAll(".prep-switch button"))
        control.setAttribute("aria-pressed", String(control === el));
      return;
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
    case "cook":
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
        if (t <= 0) {
          clearInterval(timer);
          timers.delete(timer);
        }
      }
      const timer = setInterval(tick, 250);
      timers.add(timer);
      tick();
      return;
    }
  }
  render();
  if (["page", "fav", "base"].includes(act)) window.scrollTo(0, 0);
  else
    Array.from(document.querySelectorAll("[data-act]"))
      .find((b) => b.dataset.act === el.dataset.act)
      ?.focus({ preventScroll: true });
};
render();
