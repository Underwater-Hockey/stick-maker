// Saving files and the clipboard. Inside a Claude artifact files go through the `downloads`
// capability; on a normal page they use a blob link.

let downloads = null;
(async () => { try { downloads = await window.claude?.use?.("downloads"); } catch (e) { downloads = null; } })();

// say(text): show a status line to the user.
export async function saveFile(filename, data, say) {
  if (!downloads) {
    if (!window.claude) { // standalone page (for example GitHub Pages): use a normal browser download
      const url = URL.createObjectURL(new Blob([data]));
      const a = document.createElement("a"); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000); say(`Saved ${filename}.`); return;
    }
    say("Saving files isn't available in this view. Use Copy design code, or open the page in a browser."); return;
  }
  try { await downloads.save({ filename, data }); say(`Saved ${filename}.`); }
  catch (e) { say(e && e.code === "declined" ? "Save cancelled." : `Couldn't save the file (${e && e.code ? e.code : "error"}).`); }
}

// Copy text, or select it in fallbackEl when the clipboard is blocked. Returns true when copied.
export async function copyText(text, fallbackEl) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (e) { fallbackEl.value = text; fallbackEl.select(); return false; }
}
