"use strict";
/* Image Compressor — shrink a photo to a target size (KB) for job forms etc. */

var state = { file: null, img: null, blob: null, targetKB: 50 };

function setTarget(kb, btn) {
  state.targetKB = kb;
  document.querySelectorAll(".preset").forEach(function (b) {
    b.classList.toggle("active", b === btn);
  });
  var custom = document.getElementById("customKB");
  if (btn) custom.value = "";
  if (state.img) compress();
}

async function renderAtScale(img, scale, quality) {
  var canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  var ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  var blob = await canvasToBlob(canvas, "image/jpeg", quality);
  return { blob: blob, width: canvas.width, height: canvas.height };
}

async function compressToTarget(img, targetBytes) {
  var scale = 1;
  var best = null;
  for (var attempt = 0; attempt < 12; attempt++) {
    /* Binary-search JPEG quality at this scale. */
    var lo = 0.05, hi = 0.95, found = null;
    for (var i = 0; i < 9; i++) {
      var q = (lo + hi) / 2;
      var r = await renderAtScale(img, scale, q);
      if (!r.blob) break;
      if (r.blob.size <= targetBytes) {
        found = r;
        lo = q; /* try higher quality */
      } else {
        hi = q;
      }
    }
    if (found) return found;
    /* Even lowest quality is too big at this size — shrink dimensions. */
    var lowest = await renderAtScale(img, scale, 0.05);
    best = lowest;
    if (lowest.blob && lowest.blob.size <= targetBytes) return lowest;
    scale *= 0.8;
    if (img.naturalWidth * scale < 40) break;
  }
  return best;
}

async function compress() {
  if (!state.img) return;
  showError("error", "");
  var btn = document.getElementById("compressBtn");
  btn.disabled = true;
  btn.textContent = "Compressing…";
  try {
    var targetBytes = Math.max(1, state.targetKB) * 1024;
    var result = await compressToTarget(state.img, targetBytes);
    if (!result || !result.blob) throw new Error("Compression failed. Try another image.");
    state.blob = result.blob;
    document.getElementById("origSize").textContent = formatBytes(state.file.size);
    document.getElementById("newSize").textContent = formatBytes(result.blob.size);
    document.getElementById("newDims").textContent = result.width + " × " + result.height + " px";
    var saved = Math.max(0, Math.round((1 - result.blob.size / state.file.size) * 100));
    document.getElementById("savedPct").textContent = saved + "% smaller";
    document.getElementById("resultPreview").src = URL.createObjectURL(result.blob);
    document.getElementById("result").classList.add("show");
    if (result.blob.size > targetBytes) {
      showError("error", "This image could not be reduced all the way to " +
        state.targetKB + " KB without destroying it. The smallest usable version is shown below.");
    }
  } catch (err) {
    showError("error", err.message || "Something went wrong.");
  }
  btn.disabled = false;
  btn.textContent = "Compress Image";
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
    await compress();
  } catch (err) {
    showError("error", err.message || "That file could not be opened.");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  setupDropzone("dropzone", "fileInput", onFile);
  document.querySelectorAll(".preset").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTarget(parseInt(btn.getAttribute("data-kb"), 10), btn);
    });
  });
  document.getElementById("customKB").addEventListener("input", function (e) {
    var v = parseFloat(e.target.value);
    if (v > 0) {
      document.querySelectorAll(".preset").forEach(function (b) { b.classList.remove("active"); });
      state.targetKB = v;
    }
  });
  document.getElementById("compressBtn").addEventListener("click", compress);
  document.getElementById("downloadBtn").addEventListener("click", function () {
    if (!state.blob) return;
    downloadBlob(state.blob, baseName(state.file.name) + "-" + state.targetKB + "kb.jpg");
  });
});
