const button = document.getElementById("share");
button.addEventListener("click", async () => {
  const text = "Input Buffer Lab \u2014 See how local feedback and grouping keystrokes can make a remote interface feel responsive while sending fewer messages. Try this educational RFC 5 utility: https://sreenivas-sadhu-prabhakara.github.io/rfc-0005-input-buffer-lab/";
  try { await navigator.clipboard.writeText(text); document.getElementById("share-status").textContent = "Copied. Share it wherever you choose."; }
  catch { document.getElementById("share-status").textContent = text; }
});
