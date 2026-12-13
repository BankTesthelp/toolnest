"use strict";
/* Passport Photo — crop to 35×45 mm (413×531) or 2×2 inch (600×600).
   Drag to reposition, slider to zoom. Output is a print-ready JPG. */

var SIZES = {
  "35x45": { w: 413, h: 531, label: "35 × 45 mm" },
  "2x2": { w: 600, h: 600, label: "2 × 2 inch" }
};
var state = { file: null, img: null, size: SIZES["35x45"], scale: 1, baseScale: 1, ox: 0, oy: 0, dragging: false, lastX: 0, lastY: 0 };

function draw() {
  var canvas = document.getElementById("cropCanvas");
  if (!state.img || !canvas) return;
  canvas.width = state.size.w;
  canvas.height = state.size.h;
  var ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  var s = state.baseScale * state.scale;
  var dw = state.img.naturalWidth * s;
  var dh = state.img.naturalHeight * s;
  /* Clamp so the photo always covers the frame. */
  state.ox = Math.min(0, Math.max(canvas.width - dw, state.ox));
  state.oy = Math.min(0, Math.max(canvas.height - dh, state.oy));
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(state.img, state.ox, state.oy, dw, dh);
}

function resetView() {
  if (!state.img) return;
  state.baseScale = Math.max(
    state.size.w / state.img.naturalWidth,
    state.size.h / state.img.naturalHeight
  );
  state.scale = 1;
  document.getElementById("zoom").value = 100;
  var dw = state.img.naturalWidth * state.baseScale;
  var dh = state.img.naturalHeight * state.baseScale;
  state.ox = (state.size.w - dw) / 2;
  state.oy = (state.size.h - dh) / 2;
  draw();
}

async function onFile(file) {
  showError("error", "");
  try {
    var loaded = await loadImageFile(file);
    state.file = file;
    state.img = loaded.img;
    document.getElementById("fileName").innerHTML =
      file.name.replace(/</g, "&lt;") +
      " <small>(" + formatBytes(file.size) + " · " +
      loaded.img.naturalWidth + " × " + loaded.img.naturalHeight + " px)</small>";
    document.getElementById("controls").style.display = "block";
    document.getElementById("previewWrap").classList.add("show");
    resetView();
  } catch (err) {
    showError("error", err.message || "That file could not be opened.");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  setupDropzone("dropzone", "fileInput", onFile);
  var canvas = document.getElementById("cropCanvas");

  document.querySelectorAll(".preset").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".preset").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      state.size = SIZES[btn.getAttribute("data-size")];
      resetView();
    });
  });

  document.getElementById("zoom").addEventListener("input", function () {
    var newScale = parseInt(this.value, 10) / 100;
    /* Zoom around the centre of the frame. */
    var cx = state.size.w / 2, cy = state.size.h / 2;
    var ratio = newScale / state.scale;
    state.ox = cx - (cx - state.ox) * ratio;
    state.oy = cy - (cy - state.oy) * ratio;
    state.scale = newScale;
    draw();
  });

  function pointerPos(e) {
    var rect = canvas.getBoundingClientRect();
    var cx = e.touches ? e.touches[0].clientX : e.clientX;
    var cy = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (cx - rect.left) * (canvas.width / rect.width),
      y: (cy - rect.top) * (canvas.height / rect.height)
    };
  }
  function dragStart(e) {
    if (!state.img) return;
    var p = pointerPos(e);
    state.dragging = true;
    state.lastX = p.x;
    state.lastY = p.y;
  }
  function dragMove(e) {
    if (!state.dragging) return;
    e.preventDefault();
    var p = pointerPos(e);
    state.ox += p.x - state.lastX;
    state.oy += p.y - state.lastY;
    state.lastX = p.x;
    state.lastY = p.y;
    draw();
  }
  function dragEnd() { state.dragging = false; }
  canvas.addEventListener("mousedown", dragStart);
  canvas.addEventListener("mousemove", dragMove);
  document.addEventListener("mouseup", dragEnd);
  canvas.addEventListener("touchstart", dragStart, { passive: true });
  canvas.addEventListener("touchmove", dragMove, { passive: false });
  canvas.addEventListener("touchend", dragEnd);

  document.getElementById("downloadBtn").addEventListener("click", async function () {
    if (!state.img) return;
    draw();
    var blob = await canvasToBlob(canvas, "image/jpeg", 0.95);
    if (!blob) {
      showError("error", "Could not create the photo. Try again.");
      return;
    }
    var tag = state.size.w === 600 ? "2x2inch" : "35x45mm";
    downloadBlob(blob, "passport-photo-" + tag + ".jpg");
  });
});
