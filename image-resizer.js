"use strict";
/* Image Resizer — change width/height in pixels, with size presets. */

var state = { file: null, img: null, blob: null, ratio: 1 };

function syncFromWidth() {
  var w = parseInt(document.getElementById("width").value, 10);
  if (document.getElementById("lockRatio").checked && w > 0) {
    document.getElementById("height").value = Math.max(1, Math.round(w / state.ratio));
  }
}
function syncFromHeight() {
  var h = parseInt(document.getElementById("height").value, 10);
  if (document.getElementById("lockRatio").checked && h > 0) {
    document.getElementById("width").value = Math.max(1, Math.round(h * state.ratio));
  }
}

async function resize() {
  if (!state.img) return;
  showError("error", "");
  var w = parseInt(document.getElementById("width").value, 10);
  var h = parseInt(document.getElementById("height").value, 10);
  if (!(w > 0) || !(h > 0)) {
    showError("error", "Enter a valid width and height in pixels.");
    return;
  }
  if (w > 10000 || h > 10000) {
    showError("error", "Maximum size is 10000 × 10000 pixels.");
    return;
  }
  var format = document.getElementById("format").value;
  var canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  var ctx = canvas.getContext("2d");
  if (format === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(state.img, 0, 0, w, h);
  var blob = await canvasToBlob(canvas, format, 0.92);
  if (!blob) {
    showError("error", "Resize failed. Try another image or format.");
    return;
  }
  state.blob = blob;
  document.getElementById("origDims").textContent =
    state.img.naturalWidth + " × " + state.img.naturalHeight + " px";
  document.getElementById("newDims").textContent = w + " × " + h + " px";
  document.getElementById("newSize").textContent = formatBytes(blob.size);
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
    state.ratio = loaded.img.naturalWidth / loaded.img.naturalHeight;
    document.getElementById("width").value = loaded.img.naturalWidth;
    document.getElementById("height").value = loaded.img.naturalHeight;
    document.getElementById("fileName").innerHTML =
      file.name.replace(/</g, "&lt;") +
      " <small>(" + formatBytes(file.size) + " · " +
      loaded.img.naturalWidth + " × " + loaded.img.naturalHeight + " px)</small>";
    document.getElementById("origPreview").src = loaded.url;
    document.getElementById("controls").style.display = "block";
    document.getElementById("previewWrap").classList.add("show");
  } catch (err) {
    showError("error", err.message || "That file could not be opened.");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  setupDropzone("dropzone", "fileInput", onFile);
  document.getElementById("width").addEventListener("input", syncFromWidth);
  document.getElementById("height").addEventListener("input", syncFromHeight);
  document.querySelectorAll(".preset").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".preset").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      document.getElementById("width").value = btn.getAttribute("data-w");
      document.getElementById("height").value = btn.getAttribute("data-h");
      /* Presets are exact sizes, so turn the ratio lock off. */
      document.getElementById("lockRatio").checked = false;
    });
  });
  document.getElementById("resizeBtn").addEventListener("click", resize);
  document.getElementById("downloadBtn").addEventListener("click", function () {
    if (!state.blob) return;
    var ext = document.getElementById("format").value === "image/png" ? "png" : "jpg";
    var w = document.getElementById("width").value;
    var h = document.getElementById("height").value;
    downloadBlob(state.blob, baseName(state.file.name) + "-" + w + "x" + h + "." + ext);
  });
});
