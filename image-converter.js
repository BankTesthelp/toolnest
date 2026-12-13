"use strict";
/* Image Converter — JPG ↔ PNG ↔ WebP, fully in the browser. */

var state = { file: null, img: null, blob: null };

function extFor(type) {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

async function convert() {
  if (!state.img) return;
  showError("error", "");
  var format = document.getElementById("format").value;
  var quality = parseInt(document.getElementById("quality").value, 10) / 100;
  var canvas = document.createElement("canvas");
  canvas.width = state.img.naturalWidth;
  canvas.height = state.img.naturalHeight;
  var ctx = canvas.getContext("2d");
  if (format === "image/jpeg") {
    /* JPEG has no transparency — flatten onto white. */
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(state.img, 0, 0);
  var blob = await canvasToBlob(canvas, format, quality);
  if (!blob) {
    showError("error", "Conversion failed. Your browser may not support that format.");
    return;
  }
  state.blob = blob;
  document.getElementById("origSize").textContent = formatBytes(state.file.size);
  document.getElementById("newSize").textContent = formatBytes(blob.size);
  document.getElementById("newFormat").textContent = extFor(format).toUpperCase();
  document.getElementById("resultPreview").src = URL.createObjectURL(blob);
  document.getElementById("result").classList.add("show");
}

async function onFile(file) {
  showError("error", "");
  try {
    var loaded = await loadImageFile(file);
    state.file = file;
    state.img = loaded.img;
    state.blob = null;
    document.getElementById("fileName").innerHTML =
      file.name.replace(/</g, "&lt;") +
      " <small>(" + formatBytes(file.size) + " · " +
      loaded.img.naturalWidth + " × " + loaded.img.naturalHeight + " px)</small>";
    document.getElementById("origPreview").src = loaded.url;
    document.getElementById("controls").style.display = "block";
    document.getElementById("previewWrap").classList.add("show");
    await convert();
  } catch (err) {
    showError("error", err.message || "That file could not be opened.");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  setupDropzone("dropzone", "fileInput", onFile);
  document.getElementById("format").addEventListener("change", function () {
    var isPng = this.value === "image/png";
    document.getElementById("qualityField").style.display = isPng ? "none" : "block";
    if (state.img) convert();
  });
  document.getElementById("quality").addEventListener("input", function () {
    document.getElementById("qualityVal").textContent = this.value + "%";
  });
  document.getElementById("quality").addEventListener("change", function () {
    if (state.img) convert();
  });
  document.getElementById("convertBtn").addEventListener("click", convert);
  document.getElementById("downloadBtn").addEventListener("click", function () {
    if (!state.blob) return;
    var ext = extFor(document.getElementById("format").value);
    downloadBlob(state.blob, baseName(state.file.name) + "." + ext);
  });
});
