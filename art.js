function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("he:" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem("he:" + key, JSON.stringify(value));
  } catch {}
}
document.documentElement.classList.toggle("dark", read("dark", false));
document.querySelector("#mode").onclick = () =>
  save("dark", document.documentElement.classList.toggle("dark"));
function sandwich(
  base = "Paneer",
  items = ["Tomato", "Cucumber", "Onion", "Chutney"],
  bread = "Whole wheat",
) {
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const slice =
    "M-120 -6 Q-143 -20 -116 -34 L-28 -77 Q-4 -90 23 -78 L119 -35 Q146 -21 125 -5 L34 49 Q11 63 -16 51Z";
  const crust =
    bread === "Multigrain"
      ? "#9d4e26"
      : bread === "Sourdough"
        ? "#e8943e"
        : "#c06725";
  const toast = (y) =>
    `<g transform="translate(0 ${y})"><path d="${slice}" transform="translate(0 16)" fill="${crust}" stroke="#8e481f" stroke-width="3"/><path d="${slice}" fill="#f8b858" stroke="${crust}" stroke-width="7"/><path d="${slice}" transform="scale(.9)" fill="url(#crumb)"/>${repeat(52, (i) => `<ellipse cx="${((i % 8) - 3.5) * 16}" cy="${Math.floor(i / 8) * 12 - 48}" rx="3" ry="1.6" transform="rotate(${i * 37} 0 -12)" fill="${i % 3 ? "#e7a242" : "#fff1ae"}"/>`)}</g>`;
  let parts = [],
    y = 230;
  const layer = (html, h = 13) => {
    parts.push(`<g transform="translate(0 ${y})">${html}</g>`);
    y -= h;
  };
  layer(toast(0), 8);
  const row = (color, inside, ring = false) =>
    repeat(
      7,
      (i) =>
        `<g transform="translate(${(i - 3) * 33} ${35 - Math.abs(i - 3) * 17})"><ellipse rx="32" ry="16" cy="4" fill="${color}"/><ellipse rx="31" ry="15" fill="${inside}" stroke="${color}" stroke-width="3"/>${ring ? "" : repeat(5, (j) => `<ellipse rx="2" ry="5" fill="#fff6bb" opacity=".75" transform="scale(1 .5) rotate(${j * 72}) translate(0 13)"/>`)}</g>`,
    );
  if (items.includes("Chutney")) layer(row("#26643b", "#589838", true), 7);
  if (items.includes("Dahi")) layer(row("#ebd6ae", "#fffbe7", true), 7);
  const palette = {
    Egg: "#ffcb36",
    Chicken: "#e47837",
    Paneer: "#ffe6a2",
    Chana: "#ce7d31",
    Aloo: "#ffca40",
    Dahi: "#fffaf2",
    Avocado: "#99c83e",
    Potato: "#ffdf92",
  };
  layer(
    repeat(
      11,
      (i) =>
        `<g transform="translate(${(i - 5) * 20} ${30 - Math.abs(i - 5) * 10}) rotate(${i % 2 ? 10 : -8})"><rect x="-17" y="-24" width="36" height="39" rx="${base === "Paneer" ? 6 : 17}" fill="${palette[base]}" stroke="#aa582e" stroke-width="2"/><path d="M-12 -13l11 -5m5 22l7 -3" stroke="#cd692f" stroke-width="4" stroke-linecap="round"/></g>`,
    ),
    29,
  );
  for (let [name, c, d] of [
    ["Boiled egg", "#fffbe9", "#ffd44e"],
    ["Aloo", "#d38724", "#ffcf58"],
    ["Tomato", "#ce3725", "#ff6344"],
    ["Cucumber", "#247147", "#bcdf75"],
    ["Carrot", "#f36d13", "#ffb52f"],
    ["Capsicum", "#257846", "#78b346"],
    ["Onion", "#984584", "#f5b9dd"],
    ["Avocado", "#477833", "#a5cb50"],
  ])
    if (items.includes(name)) layer(row(c, d, name === "Onion"), 11);
  layer(toast(0));
  return `<svg viewBox="-190 -12 380 332" role="img" aria-label="${base} sandwich"><defs><radialGradient id="crumb"><stop stop-color="#fff1b0"/><stop offset="1" stop-color="#ffd07a"/></radialGradient></defs><ellipse cy="229" rx="173" ry="82" fill="#ce892f" opacity=".35"/><ellipse cy="220" rx="173" ry="82" fill="#fff9dd"/><ellipse cy="220" rx="156" ry="71" fill="#f2e5bd" stroke="#44724e" stroke-width="2"/>${parts.join("")}</svg>`;
}
if (document.querySelector("#art"))
  document.querySelector("#art").innerHTML = sandwich();
