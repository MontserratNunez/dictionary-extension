document.addEventListener("mouseup", async () => {
  const selectedText = window.getSelection().toString().trim();

  if (!selectedText || selectedText.split(" ").length > 1) return;

  removePopup();

  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${selectedText}`
    );
    if (!response.ok) throw new Error("Word not found");

    const data = await response.json();
    const entry = data[0];

    const definition =
      entry.meanings[0]?.definitions[0]?.definition || "No definition found";

    const example =
      entry.meanings[0]?.definitions[0]?.example || "No example provided";

    const phonetic =
      entry.phonetic || entry.phonetics[0]?.text || "";

    const audio =
      entry.phonetics.find(p => p.audio)?.audio || null;

    showPopup(selectedText, definition, example, phonetic, audio);
  } catch (error) {
    showPopup(selectedText, "No definition found.", "", "", null);
  }
});

function showPopup(word, definition, example, phonetic, audio) {
  const popup = document.createElement("div");
  popup.id = "dictionary-popup";

  popup.innerHTML = `
    <strong>${word}</strong>
    <div class="phonetic">${phonetic}</div>
    <p><b>Definition:</b> ${definition}</p>
    <p><b>Example:</b> ${example}</p>
    ${
      audio
        ? `<button id="play-audio">🔊 Pronunciation</button>`
        : ""
    }
  `;

  document.body.appendChild(popup);

  if (audio) {
    popup.querySelector("#play-audio").onclick = () => {
      new Audio(audio).play();
    };
  }

  positionPopup(popup);
}

function positionPopup(popup) {
  const selection = window.getSelection().getRangeAt(0);
  const rect = selection.getBoundingClientRect();

  popup.style.top = `${rect.bottom + window.scrollY + 10}px`;
  popup.style.left = `${rect.left + window.scrollX}px`;
}

function removePopup() {
  const existing = document.getElementById("dictionary-popup");
  if (existing) existing.remove();
}
