const byId = id => document.getElementById(id);
const topicMap = new Map(topics.map(topic => [topic[0], topic]));
let filter = "";
let route = 0;
const detail = byId("detail");

function topicLink(id, label = topicMap.get(id)[1]) {
  return `<a href="#topic/${id}">${label}</a>`;
}

function buttons(items, active) {
  return items.map(([id, label]) => `<button type="button" data-value="${id}" aria-pressed="${id === active}">${label}</button>`).join("");
}

function renderRoutes() {
  const [, note, steps] = routes[route];
  byId("route-buttons").innerHTML = buttons(routes.map(([label], i) => [i, label]), route);
  byId("route-content").innerHTML = `<p class="route-note">${note}</p><ol class="steps">${steps.map(([id, label, explanation]) =>
    `<li>${topicLink(id)}<strong>${label}</strong><p>${explanation}</p></li>`).join("")}</ol>`;
}

function renderCatalog() {
  const words = byId("query").value.toLowerCase().trim().split(/\s+/);
  const matches = topics.filter(([, name, group, description]) =>
    (!filter || group === filter) && words.every(word => (name + " " + description).toLowerCase().includes(word)));
  byId("count").textContent = `Найдено тем — ${matches.length} из ${topics.length}`;
  byId("results").innerHTML = themes.map(([id, name, summary, icon]) => {
    const group = matches.filter(topic => topic[2] === id);
    if (!group.length) return "";
    return `<section class="group"><h3><span aria-hidden="true">${icon}</span>${name}</h3><p>${summary}</p>
      <ul class="cards">${group.map(([key, title, , description]) =>
        `<li class="card">${topicLink(key, title)}<p>${description}</p></li>`).join("")}</ul></section>`;
  }).join("") || "<p>Темы не найдены. Попробуйте сократить запрос или выберите «Все темы».</p>";
}

function showTopic() {
  const topic = topicMap.get(location.hash.slice(7));
  if (!location.hash.startsWith("#topic/") || !topic) {
    if (detail.open) detail.close();
    return;
  }
  const [, name, group, description, links] = topic;
  const theme = themes.find(([id]) => id === group)[1];
  byId("detail-content").innerHTML = `<p class="eyebrow">${theme}</p><h2 id="detail-title" tabindex="-1">${name}</h2><p>${description}</p>
    <ul class="related" aria-label="Связанные темы">${links.split("|").map(link => {
      const separator = link.indexOf(":");
      return `<li>${topicLink(link.slice(0, separator))} — ${link.slice(separator + 1)}</li>`;
    }).join("")}</ul>`;
  if (!detail.open) detail.showModal();
  byId("detail-title").focus();
}

let returnHash = "#catalog";
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#topic/"]');
  if (link && !detail.open) returnHash = location.hash || (link.closest("#routes") ? "#routes" : "#catalog");
});
detail.querySelector(".close").addEventListener("click", () => detail.close());
detail.addEventListener("close", () => {
  if (location.hash.startsWith("#topic/")) history.replaceState(null, "", returnHash);
});
byId("route-buttons").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  route = Number(button.dataset.value);
  renderRoutes();
  byId("route-buttons").querySelector('[aria-pressed="true"]').focus();
});
function renderFilters() {
  byId("filters").innerHTML = buttons([["", "Все темы"], ...themes], filter);
}
byId("filters").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  filter = button.dataset.value;
  renderFilters();
  renderCatalog();
  byId("filters").querySelector('[aria-pressed="true"]').focus();
});
byId("query").addEventListener("input", renderCatalog);
window.addEventListener("hashchange", showTopic);
renderRoutes();
renderFilters();
renderCatalog();
showTopic();
