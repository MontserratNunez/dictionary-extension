let activePopup = null;

document.addEventListener("mouseup", async (event) => {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();

    if (!selectedText || selectedText.split(" ").length > 1) return;

    if (activePopup && activePopup.contains(event.target)) return;

    removePopup();

    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${selectedText}`);
        if (!response.ok) throw new Error("Word not found");

        const data = await response.json();
        const entry = data[0];

        const definition = entry.meanings[0]?.definitions[0]?.definition || "No definition found";
        const example = entry.meanings[0]?.definitions[0]?.example || "No example provided";
        const phonetic = entry.phonetics[0]?.text || "";

        const audioSources = entry.phonetics.map(p => p.audio).filter(a => a);

        const audio = audioSources.length ? normalizeAudio(audioSources[0]) : null;

        showPopup(selection, selectedText, definition, example, phonetic, audio);
    } catch {
        showPopup(selection, selectedText, "No definition found", "", "", null);
    }
});

function removePopup() {
    if (activePopup) {
        activePopup.remove();
        activePopup = null;
    }
}

function normalizeAudio(url) {
    if (url.startsWith("//")) {
        return "https:" + url;
    }
    return url;
}

function showPopup(selection, word, definition, example, phonetic, audio) {
    removePopup();

    const popup = document.createElement("div");
    popup.id = "dictionary-popup";
    popup.style.zIndex = getHeaderZIndex();

    popup.innerHTML = `
        <div class="popup-header">
          <strong>${word}</strong>
          <button id="close-popup" title="Close">✖</button>
        </div>

        <div class="phonetic">${phonetic}</div>
        <p><b>Definition:</b> ${definition}</p>
        <p><b>Example:</b> ${example}</p>
        
        <div class="actions">
          ${audio ? `<button id="play-audio">🔊 Pronunciation</button>` : ``}
          <button id="search">🔍 Search</button>
        </div>

    `;

    popup.addEventListener("mousedown", e => e.stopPropagation());

    document.body.appendChild(popup);
    activePopup = popup;

    positionPopup(selection, popup);

    if (audio) {
        popup.querySelector("#play-audio").onclick = async () => {
            try {
                await new Audio(audio).play();
            } catch {
                alert("Audio not available.");
            }
        };
    }

    const googleBtn = popup.querySelector("#search");
    if (googleBtn) {
      googleBtn.onclick = () => {
        const query = encodeURIComponent(word);
        window.open(`https://www.google.com/search?q=${query}`, "_blank");
      };
    }

    const closeBtn = popup.querySelector("#close-popup");
    closeBtn.onclick = () => removePopup();

}

function positionPopup(selection, popup) {
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  const margin = 8;


  let top = rect.bottom + window.scrollY + margin;
  let left = rect.left + window.scrollX;

  popup.style.top = `${top}px`;
  popup.style.left = `${left}px`;

  const popupRect = popup.getBoundingClientRect();

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  if (popupRect.right > viewportWidth - margin) {
    left -= popupRect.right - viewportWidth + margin;
  }

  if (left < margin) {
    left = margin;
  }

  if (popupRect.bottom > viewportHeight - margin) {
    top =
      rect.top +
      window.scrollY -
      popupRect.height -
      margin;
  }

  if (top < margin) {
    top = margin;
  }

  popup.style.top = `${top}px`;
  popup.style.left = `${left}px`;
}

function removePopup() {
    if (activePopup) {
        activePopup.remove();
        activePopup = null;
    }
}

document.addEventListener("mousedown", (event) => {
    if (activePopup && !activePopup.contains(event.target)) {
        removePopup();
    }
});

document.addEventListener("keydown", (event) => {
  if (event.keyCode === 27) {
    if (activePopup) {
      removePopup();
    }
  }
});

function getHeaderZIndex() {
  const header = document.querySelector("header, nav");
  if (!header) return 100;

  const z = window.getComputedStyle(header).zIndex;
  const zIndex = parseInt(z, 10);

  return Number.isNaN(zIndex) ? 100 : zIndex - 1;
}