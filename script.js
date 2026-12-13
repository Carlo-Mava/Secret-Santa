(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const storageKey = "secretSantaOrganizer_v1";

  let exclusions = [];
  let generatedLinks = [];

  function getParticipants() {
    return $("names").value
      .split(/\r?\n/)
      .map((name) => name.trim())
      .filter(Boolean);
  }

  function hasUniqueNames(names) {
    const normalizedNames = names.map((name) =>
      name.toLocaleLowerCase("it-IT")
    );
    return new Set(normalizedNames).size === names.length;
  }

  function populateSelects() {
    const names = getParticipants();

    ["excludeFrom", "excludeTo"].forEach((id) => {
      const select = $(id);
      const previousValue = select.value;

      select.innerHTML = '<option value="">Seleziona…</option>';

      names.forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        select.appendChild(option);
      });

      if (names.includes(previousValue)) {
        select.value = previousValue;
      }
    });
  }

  function renderExclusions() {
    const container = $("exclusionList");
    container.innerHTML = "";

    if (exclusions.length === 0) {
      container.innerHTML =
        '<p class="hint">Nessuna esclusione impostata.</p>';
      return;
    }

    exclusions.forEach((exclusion, index) => {
      const item = document.createElement("div");
      item.className = "person";

      const description = document.createElement("span");
      description.textContent = `${exclusion[0]} → ${exclusion[1]}`;

      const removeButton = document.createElement("button");
      removeButton.className = "danger";
      removeButton.textContent = "Rimuovi";
      removeButton.addEventListener("click", () => {
        exclusions.splice(index, 1);
        renderExclusions();
      });

      item.append(description, removeButton);
      container.appendChild(item);
    });
  }

  function addExclusion(from, to) {
    if (!from || !to) {
      alert("Seleziona entrambe le persone.");
      return;
    }

    if (from === to) {
      alert("Una persona non può essere esclusa da sé stessa.");
      return;
    }

    const alreadyExists = exclusions.some(
      (exclusion) => exclusion[0] === from && exclusion[1] === to
    );

    if (alreadyExists) {
      alert("Questa esclusione esiste già.");
      return;
    }

    exclusions.push([from, to]);
    renderExclusions();
  }

  function saveData() {
    const data = {
      groupName: $("groupName").value,
      eventDate: $("eventDate").value,
      budget: $("budget").value,
      names: $("names").value,
      exclusions,
    };

    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      $("saveStatus").textContent = "Salvato su questo dispositivo.";
    } catch (error) {
      alert("Impossibile salvare i dati in questo browser.");
    }
  }

  function loadData() {
    const rawData = localStorage.getItem(storageKey);

    if (!rawData) {
      alert("Non ci sono dati salvati in questo browser.");
      return;
    }

    try {
      const data = JSON.parse(rawData);

      $("groupName").value = data.groupName || "";
      $("eventDate").value = data.eventDate || "";
      $("budget").value = data.budget || "";
      $("names").value = data.names || "";
      exclusions = Array.isArray(data.exclusions) ? data.exclusions : [];

      populateSelects();
      renderExclusions();
      $("saveStatus").textContent = "Dati caricati.";
    } catch (error) {
      alert("I dati salvati non sono leggibili.");
    }
  }

  function randomInt(max) {
    if (window.crypto && window.crypto.getRandomValues) {
      const values = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / max) * max;

      do {
        window.crypto.getRandomValues(values);
      } while (values[0] >= limit);

      return values[0] % max;
    }

    return Math.floor(Math.random() * max);
  }

  function shuffle(items) {
    const shuffled = [...items];

    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = randomInt(index + 1);
      [shuffled[index], shuffled[swapIndex]] = [
        shuffled[swapIndex],
        shuffled[index],
      ];
    }

    return shuffled;
  }

  function findAssignment(names, blockedPairs) {
    const options = {};

    names.forEach((giver) => {
      options[giver] = shuffle(
        names.filter(
          (receiver) =>
            receiver !== giver &&
            !blockedPairs.has(`${giver}\0${receiver}`)
        )
      );
    });

    const order = [...names].sort(
      (first, second) => options[first].length - options[second].length
    );
    const assignment = {};
    const usedRecipients = new Set();

    function assignNext(index) {
      if (index === order.length) {
        return true;
      }

      const giver = order[index];

      for (const receiver of options[giver]) {
        if (usedRecipients.has(receiver)) {
          continue;
        }

        assignment[giver] = receiver;
        usedRecipients.add(receiver);

        if (assignNext(index + 1)) {
          return true;
        }

        usedRecipients.delete(receiver);
        delete assignment[giver];
      }

      return false;
    }

    return assignNext(0) ? assignment : null;
  }

  function encodePayload(payload) {
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let binary = "";

    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });

    return btoa(binary)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/g, "");
  }

  function getBaseUrl() {
    return window.location.href.split("#")[0];
  }

  function buildPersonalUrl(giver, receiver, groupName) {
    const payload = {
      v: 1,
      g: giver,
      r: receiver,
      n: groupName || "Secret Santa",
    };

    return `${getBaseUrl()}#${encodePayload(payload)}`;
  }

  function renderLinks() {
    const container = $("linkList");
    container.innerHTML = "";

    generatedLinks.forEach((link) => {
      const row = document.createElement("div");
      row.className = "result";

      const info = document.createElement("div");
      const name = document.createElement("strong");
      const description = document.createElement("small");

      name.textContent = link.name;
      description.textContent = "Link personale pronto";
      info.append(name, document.createElement("br"), description);

      const copyButton = document.createElement("button");
      copyButton.textContent = "Copia link";
      copyButton.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(link.url);
          copyButton.textContent = "Copiato!";
          window.setTimeout(() => {
            copyButton.textContent = "Copia link";
          }, 1500);
        } catch (error) {
          window.prompt("Copia questo link:", link.url);
        }
      });

      row.append(info, copyButton);
      container.appendChild(row);
    });

    $("links").classList.remove("hidden");
  }

  function drawNames() {
    const names = getParticipants();

    $("drawStatus").innerHTML = "";
    $("links").classList.add("hidden");
    generatedLinks = [];

    if (names.length < 3) {
      alert("Inserisci almeno 3 partecipanti.");
      return;
    }

    if (!hasUniqueNames(names)) {
      alert("Ci sono nomi duplicati. Usa nomi distinti.");
      return;
    }

    const nameSet = new Set(names);
    const hasInvalidExclusion = exclusions.some(
      (exclusion) =>
        !nameSet.has(exclusion[0]) || !nameSet.has(exclusion[1])
    );

    if (hasInvalidExclusion) {
      alert(
        "Una o più esclusioni fanno riferimento a nomi non più presenti. " +
          "Rimuovile e riprova."
      );
      return;
    }

    const blockedPairs = new Set(
      exclusions.map((exclusion) => `${exclusion[0]}\0${exclusion[1]}`)
    );
    const assignment = findAssignment(names, blockedPairs);

    if (!assignment) {
      $("drawStatus").innerHTML =
        '<div class="notice warning">Non esiste un’estrazione valida con ' +
        "questi vincoli. Rimuovi alcune esclusioni o aggiungi partecipanti " +
        "e riprova.</div>";
      return;
    }

    const groupName = $("groupName").value.trim() || "Secret Santa";

    generatedLinks = names.map((giver) => ({
      name: giver,
      url: buildPersonalUrl(giver, assignment[giver], groupName),
    }));

    renderLinks();

    $("drawStatus").innerHTML =
      '<div class="notice">Estrazione completata! Sono stati creati ' +
      `${names.length} link personali. Salvali e inviali individualmente.</div>`;

    saveData();
  }

  async function copyAllLinks() {
    const text = generatedLinks
      .map((link) => `${link.name}: ${link.url}`)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      $("copyAll").textContent = "Elenco copiato!";
      window.setTimeout(() => {
        $("copyAll").textContent = "Copia elenco link";
      }, 1600);
    } catch (error) {
      window.prompt("Copia l'elenco:", text);
    }
  }

  function downloadLinks() {
    const text = generatedLinks
      .map((link) => `${link.name}: ${link.url}`)
      .join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");

    downloadLink.href = url;
    downloadLink.download = "link-secret-santa.txt";
    downloadLink.click();
    URL.revokeObjectURL(url);
  }

  function clearData() {
    const confirmed = confirm(
      "Vuoi cancellare partecipanti, esclusioni e link generati da questa pagina?"
    );

    if (!confirmed) {
      return;
    }

    $("groupName").value = "";
    $("eventDate").value = "";
    $("budget").value = "";
    $("names").value = "";

    exclusions = [];
    generatedLinks = [];

    localStorage.removeItem(storageKey);
    populateSelects();
    renderExclusions();

    $("links").classList.add("hidden");
    $("drawStatus").innerHTML = "";
    $("saveStatus").textContent = "";
  }

  function showReveal() {
    try {
      const token = window.location.hash.slice(1);

      if (!token) {
        return;
      }

      const base64 = token.replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
      const bytes = Uint8Array.from(atob(padded), (character) =>
        character.charCodeAt(0)
      );
      const data = JSON.parse(new TextDecoder().decode(bytes));

      if (
        data.v !== 1 ||
        typeof data.g !== "string" ||
        typeof data.r !== "string"
      ) {
        throw new Error("Link non valido.");
      }

      $("organizer").classList.add("hidden");
      $("reveal").classList.remove("hidden");
      $("recipient").textContent = data.r;
      document.title = `La tua assegnazione — ${data.n}`;
    } catch (error) {
      $("organizer").classList.remove("hidden");
      $("reveal").classList.add("hidden");
    }
  }

  function initialize() {
    $("names").addEventListener("input", populateSelects);
    $("saveBtn").addEventListener("click", saveData);
    $("loadBtn").addEventListener("click", loadData);

    $("addExclusion").addEventListener("click", () => {
      addExclusion($("excludeFrom").value, $("excludeTo").value);
    });

    $("addMutual").addEventListener("click", () => {
      const firstPerson = $("excludeFrom").value;
      const secondPerson = $("excludeTo").value;

      if (!firstPerson || !secondPerson || firstPerson === secondPerson) {
        alert("Seleziona due persone diverse.");
        return;
      }

      addExclusion(firstPerson, secondPerson);
      addExclusion(secondPerson, firstPerson);
    });

    $("drawBtn").addEventListener("click", drawNames);
    $("copyAll").addEventListener("click", copyAllLinks);
    $("download").addEventListener("click", downloadLinks);
    $("clearBtn").addEventListener("click", clearData);

    showReveal();
    populateSelects();
    renderExclusions();
  }

  initialize();
})();
