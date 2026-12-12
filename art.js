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
const imageRoot = new URL("images/", document.currentScript.src);
function sandwich(base = "Paneer") {
  return `<img src="${imageRoot}${base.toLowerCase()}.webp" width="758" height="502" alt="${base} sandwich" decoding="async" loading="lazy">`;
}
const cover = document.querySelector("#art");
if (cover) cover.innerHTML = sandwich();
