import { draftFor, exhibits } from "./catalog.js";

const get = id => document.getElementById(id);
const exhibitDialog = get("exhibit-dialog");
const draftDialog = get("draft-dialog");
const notebookDialog = get("notebook-dialog");
const storageKey = "unfinished-museum.v1";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    const resting = Array.isArray(saved.resting) ? saved.resting.filter(id => Object.hasOwn(exhibits, id)) : [];
    const drafts = Array.isArray(saved.drafts) ? saved.drafts.filter(item =>
      item && typeof item.key === "string" && typeof item.title === "string" &&
      typeof item.text === "string" && Array.isArray(item.ids) && draftFor(item.ids)) : [];
    return { resting, drafts };
  } catch {
    return { resting: [], drafts: [] };
  }
}

let { resting, drafts } = load();
let table = [];
let activeExhibit;
let activeDraft;
let draftOrigin;
let savedSessionCount = 0;

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ resting, drafts }));
    return true;
  } catch {
    return false;
  }
}

function node(tag, className, contents) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (contents) element.textContent = contents;
  return element;
}

function announce(message) {
  get("live-status").textContent = message;
}

function renderGallery() {
  for (const [id, item] of Object.entries(exhibits)) {
    const button = node("button", "exhibit");
    button.type = "button";
    button.id = "object-" + id;
    const display = node("span", "display " + id);
    display.setAttribute("aria-hidden", "true");
    display.append(node("span", "artifact"), node("span", "pedestal"));
    const plaque = node("span", "plaque");
    plaque.append(node("span", "catalog-number", item.number), node("strong", "", item.title),
      node("span", "plaque-caption", item.caption), node("span", "gallery-state"));
    button.append(display, plaque);
    button.addEventListener("click", () => openExhibit(id));
    get("exhibits").append(button);
  }
  renderLabels();
}

function renderLabels() {
  for (const id of Object.keys(exhibits)) {
    const state = resting.includes(id) ? "Resting" : table.includes(id) ? "On the table" : "Open exhibit ↗";
    get("object-" + id).querySelector(".gallery-state").textContent = state;
  }
}

function openExhibit(id) {
  activeExhibit = id;
  const item = exhibits[id];
  const title = node("h2", "", item.title);
  title.id = "exhibit-title";
  get("exhibit-detail").replaceChildren(node("p", "eyebrow", "Exhibit " + item.number + " · " + item.material),
    title, node("p", "story", item.story), node("p", "contribution", item.contribution));
  get("exhibit-status").textContent = "";
  updateExhibitActions();
  exhibitDialog.showModal();
}

function updateExhibitActions() {
  const onTable = table.includes(activeExhibit);
  const atRest = resting.includes(activeExhibit);
  get("rest").textContent = atRest ? "Wake exhibit" : "Let it rest";
  get("revive").disabled = atRest;
  get("place").textContent = onTable ? "View curator’s table" : "Place on curator’s table";
  get("place").disabled = atRest || (table.length === 2 && !onTable);
  if (table.length === 2 && !onTable && !atRest) {
    get("exhibit-status").textContent = "The table is full. Remove an exhibit to make room.";
  }
}

function renderTable() {
  const slots = [0, 1].map(index => {
    const slot = node("li", "slot");
    const id = table[index];
    if (!id) {
      slot.append(node("span", "slot-mark", "✧"), node("span", "", "Empty place " + (index + 1)));
      return slot;
    }
    const item = exhibits[id];
    const mark = node("span", "slot-mark", item.mark);
    mark.setAttribute("aria-hidden", "true");
    const remove = node("button", "text-button remove", "Remove");
    remove.type = "button";
    remove.setAttribute("aria-label", "Remove " + item.title);
    remove.addEventListener("click", () => {
      table = table.filter(other => other !== id);
      renderTable();
      get("table-title").focus();
      announce(item.title + " removed from the table.");
    });
    slot.classList.add("occupied");
    slot.append(mark, node("strong", "", item.title), remove);
    return slot;
  });
  get("table-slots").replaceChildren(...slots);
  get("nav-count").textContent = table.length ? String(table.length) : "";
  get("combine").disabled = table.length !== 2;
  renderLabels();
}

function openDraft(draft, origin) {
  draftOrigin = origin;
  activeDraft = draft;
  get("draft-title").value = draft.title;
  get("draft-text").value = draft.text;
  const sources = draft.ids.map(id => {
    const item = exhibits[id];
    const row = node("li", "");
    row.append(node("strong", "", item.title), node("span", "", item.contribution));
    return row;
  });
  get("draft-sources").replaceChildren(...sources);
  get("draft-status").textContent = "";
  draftDialog.showModal();
}

function currentDraft() {
  const title = get("draft-title").value.trim();
  const text = get("draft-text").value.trim();
  if (!title || !text) {
    get("draft-status").textContent = "Add a title and an experiment first.";
    get(title ? "draft-text" : "draft-title").focus();
    return null;
  }
  return { ...activeDraft, title, text };
}

function renderNotebook() {
  get("notebook-count").textContent = drafts.length ? String(drafts.length) : "";
  if (!drafts.length) {
    get("notebook-list").replaceChildren(node("p", "empty", "Your notebook is empty. Save an experiment from an exhibit or the table."));
    return;
  }
  const list = node("ul", "notebook-rows");
  for (const draft of drafts) {
    const row = node("li");
    const button = node("button", "", draft.title);
    button.type = "button";
    button.id = "notebook-entry-" + draft.key;
    button.addEventListener("click", () => {
      notebookDialog.close();
      openDraft(draft, () => {
        renderNotebook();
        notebookDialog.showModal();
        // Focus the entry for the most recently active draft (title may have changed).
        const targetId = "notebook-entry-" + activeDraft?.key;
        get(targetId)?.focus();
      });
    });
    row.append(button, node("span", "", draft.ids.map(id => exhibits[id].title).join(" + ")));
    list.append(row);
  }
  get("notebook-list").replaceChildren(list);
}

get("rest").addEventListener("click", () => {
  const wasResting = resting.includes(activeExhibit);
  if (wasResting) {
    resting = resting.filter(id => id !== activeExhibit);
  } else {
    resting = [...resting, activeExhibit];
    table = table.filter(id => id !== activeExhibit);
  }
  renderTable();
  get("exhibit-status").textContent = "";
  updateExhibitActions();
  const message = wasResting ? "Exhibit is awake." : "Exhibit is resting. You can wake it here at any time.";
  const stored = persist();
  const details = get("exhibit-status");
  details.textContent = [message, details.textContent, stored ? "" : "This change is for the current visit only."].filter(Boolean).join(" ");
});

get("place").addEventListener("click", () => {
  const id = activeExhibit;
  if (!table.includes(id)) {
    table = [...table, id];
    renderTable();
    announce(exhibits[id].title + " placed on the table. " + table.length + " of 2 places filled.");
  }
  exhibitDialog.close();
  get(table.length === 2 ? "combine" : "table-title").focus();
});
get("revive").addEventListener("click", () => {
  exhibitDialog.close();
  openDraft(draftFor([activeExhibit]), get("object-" + activeExhibit));
});
get("combine").addEventListener("click", () => {
  const draft = draftFor(table);
  if (draft) openDraft(draft, get("combine"));
});
draftDialog.addEventListener("close", () => {
  if (typeof draftOrigin === "function") draftOrigin();
  else draftOrigin?.focus();
});
notebookDialog.addEventListener("close", () => get("open-notebook").focus());

get("open-notebook").addEventListener("click", () => {
  renderNotebook();
  notebookDialog.showModal();
});
get("draft-form").addEventListener("submit", event => {
  event.preventDefault();
  const draft = currentDraft();
  if (!draft) return;
  draft.key ??= globalThis.crypto?.randomUUID?.() ?? Date.now() + "-" + ++savedSessionCount;
  activeDraft = draft;
  drafts = [draft, ...drafts.filter(item => item.key !== draft.key)];
  const stored = persist();
  renderNotebook();
  get("draft-status").textContent = stored ? "Saved to your notebook." : "Saved for this visit. Export a copy to keep it.";
});
get("export").addEventListener("click", () => {
  const draft = currentDraft();
  if (!draft) return;
  const credits = draft.ids.map(id => "• " + exhibits[id].title + " — " + exhibits[id].contribution);
  const body = [draft.title, draft.text, "Source exhibits", ...credits, "", "Museum of Unfinished Things"].join("\n\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
  const link = node("a");
  link.href = url;
  link.download = "museum-experiment.txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  get("draft-status").textContent = "Text export requested.";
});

renderGallery();
renderTable();
renderNotebook();
