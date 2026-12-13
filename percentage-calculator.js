"use strict";
/* Percentage Calculator — three everyday percentage questions. */

function num(id) {
  return parseFloat(document.getElementById(id).value);
}

function calculate() {
  showError("error", "");
  var any = false;

  /* 1. What is X% of Y? */
  var p1 = num("p1"), v1 = num("v1");
  if (isFinite(p1) && isFinite(v1)) {
    document.getElementById("r1").textContent = formatNumber((p1 / 100) * v1);
    any = true;
  } else {
    document.getElementById("r1").textContent = "—";
  }

  /* 2. X is what percent of Y? */
  var v2 = num("v2"), v3 = num("v3");
  if (isFinite(v2) && isFinite(v3) && v3 !== 0) {
    document.getElementById("r2").textContent = formatNumber((v2 / v3) * 100) + "%";
    any = true;
  } else {
    document.getElementById("r2").textContent = "—";
  }

  /* 3. Increase / decrease X by P% */
  var v4 = num("v4"), p2 = num("p2");
  var mode = document.getElementById("mode").value;
  if (isFinite(v4) && isFinite(p2)) {
    var change = (p2 / 100) * v4;
    var result = mode === "increase" ? v4 + change : v4 - change;
    document.getElementById("r3").textContent = formatNumber(result);
    document.getElementById("r3sub").textContent =
      (mode === "increase" ? "+" : "−") + formatNumber(Math.abs(change)) +
      " (" + formatNumber(p2) + "% of " + formatNumber(v4) + ")";
    any = true;
  } else {
    document.getElementById("r3").textContent = "—";
    document.getElementById("r3sub").textContent = "";
  }

  if (!any) {
    showError("error", "Fill in any pair of boxes above and the answer appears instantly.");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  ["p1", "v1", "v2", "v3", "v4", "p2", "mode"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", calculate);
    document.getElementById(id).addEventListener("change", calculate);
  });
  document.getElementById("calcBtn").addEventListener("click", calculate);
  calculate();
});
