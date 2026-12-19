const STORAGE_KEY = "meine-einkaufsliste-v1";
let items = [];

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (Array.isArray(saved)) items = saved;
} catch {
  items = [];
}

const $ = (id) => document.getElementById(id);

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function render() {
  const list = $("items");
  list.innerHTML = "";

  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "item" + (item.done ? " checked" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.done;
    checkbox.setAttribute("aria-label", item.name + " erledigt");
    checkbox.addEventListener("change", () => {
      item.done = checkbox.checked;
      save();
      render();
    });

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = item.name;

    const category = document.createElement("span");
    category.className = "tag";
    category.textContent = item.category;

    const remove = document.createElement("button");
    remove.className = "del";
    remove.type = "button";
    remove.textContent = "✕";
    remove.setAttribute("aria-label", item.name + " löschen");
    remove.addEventListener("click", () => {
      items = items.filter((entry) => entry.id !== item.id);
      save();
      render();
    });

    li.append(checkbox, name, category, remove);
    list.append(li);
  });

  const done = items.filter((item) => item.done).length;
  const total = items.length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  $("count").textContent = `${total} Artikel · ${done} erledigt`;
  $("progressText").textContent = `${percent} % erledigt`;
  $("progress").style.width = `${percent}%`;
  $("empty").hidden = total > 0;
}

$("addForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("itemInput").value.trim();
  if (!name) return;

  items.push({
    id: Date.now() + Math.random(),
    name,
    category: $("category").value,
    done: false
  });

  $("itemInput").value = "";
  save();
  render();
  $("itemInput").focus();
});

$("clearDone").addEventListener("click", () => {
  items = items.filter((item) => !item.done);
  save();
  render();
});

$("clearAll").addEventListener("click", () => {
  if (items.length && confirm("Möchtest du wirklich die ganze Einkaufsliste löschen?")) {
    items = [];
    save();
    render();
  }
});

$("printBtn").addEventListener("click", () => window.print());

$("exportBtn").addEventListener("click", () => {
  const content = "MEINE EINKAUFSLISTE\n\n" +
    (items.length
      ? items.map((item) => `${item.done ? "[x]" : "[ ]"} ${item.name} (${item.category})`).join("\n")
      : "Noch keine Artikel");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "einkaufsliste.txt";
  link.click();
  URL.revokeObjectURL(url);
});

render();
