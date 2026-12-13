"use strict";
/* ToolNest shared helpers — everything runs locally in the browser. */

function formatBytes(bytes) {
  if (!isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function formatNumber(n) {
  if (!isFinite(n)) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function loadImageFile(file) {
  return new Promise(function (resolve, reject) {
    if (!file || !/^image\//.test(file.type)) {
      reject(new Error("Please choose an image file (JPG, PNG, WebP…)."));
      return;
    }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () { resolve({ img: img, url: url }); };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      reject(new Error("That image could not be read. Try a JPG or PNG file."));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise(function (resolve) {
    canvas.toBlob(function (blob) { resolve(blob); }, type, quality);
  });
}

function downloadBlob(blob, filename) {
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
}

function baseName(filename) {
  return String(filename || "image").replace(/\.[^.]+$/, "");
}

/* Wire a .dropzone element: click to browse + drag & drop.
   Calls onFile(file) with the first chosen file. */
function setupDropzone(zoneId, inputId, onFile) {
  var zone = document.getElementById(zoneId);
  var input = document.getElementById(inputId);
  if (!zone || !input) return;
  zone.addEventListener("click", function () { input.click(); });
  input.addEventListener("change", function () {
    if (input.files && input.files[0]) onFile(input.files[0]);
  });
  ["dragenter", "dragover"].forEach(function (ev) {
    zone.addEventListener(ev, function (e) {
      e.preventDefault();
      zone.classList.add("drag");
    });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    zone.addEventListener(ev, function (e) {
      e.preventDefault();
      zone.classList.remove("drag");
    });
  });
  zone.addEventListener("drop", function (e) {
    var files = e.dataTransfer && e.dataTransfer.files;
    if (files && files[0]) onFile(files[0]);
  });
}

function showError(id, message) {
  var el = document.getElementById(id);
  if (!el) return;
  if (message) {
    el.textContent = message;
    el.classList.add("show");
  } else {
    el.textContent = "";
    el.classList.remove("show");
  }
}
