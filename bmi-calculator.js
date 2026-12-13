"use strict";
/* BMI Calculator — metric (kg/cm) and imperial (lb/in) with WHO category. */

function calculate() {
  showError("error", "");
  var units = document.getElementById("units").value;
  var weight = parseFloat(document.getElementById("weight").value);
  var height = parseFloat(document.getElementById("height").value);
  if (!(weight > 0) || !(height > 0)) {
    showError("error", "Enter your weight and height.");
    document.getElementById("result").classList.remove("show");
    return;
  }
  var bmi;
  if (units === "metric") {
    var m = height / 100;
    bmi = weight / (m * m);
  } else {
    bmi = (weight / (height * height)) * 703;
  }
  if (!isFinite(bmi) || bmi <= 0 || bmi > 150) {
    showError("error", "Those values look off — check your weight and height.");
    document.getElementById("result").classList.remove("show");
    return;
  }
  var category, advice;
  if (bmi < 18.5) {
    category = "Underweight";
    advice = "Below the healthy range. A balanced diet with enough calories and protein can help; consider speaking to a doctor if this is unintentional.";
  } else if (bmi < 25) {
    category = "Normal weight";
    advice = "Within the healthy range (18.5 – 24.9). Keep up regular activity and a balanced diet to stay there.";
  } else if (bmi < 30) {
    category = "Overweight";
    advice = "Above the healthy range. Small, steady changes to diet and daily activity make the biggest difference.";
  } else {
    category = "Obese";
    advice = "Well above the healthy range. A doctor or dietitian can help you plan safe, gradual weight loss.";
  }
  document.getElementById("bmiValue").textContent = bmi.toFixed(1);
  document.getElementById("bmiCategory").textContent = category;
  document.getElementById("bmiAdvice").textContent = advice;
  document.getElementById("result").classList.add("show");
}

function syncUnitLabels() {
  var metric = document.getElementById("units").value === "metric";
  document.getElementById("weightLabel").textContent = metric ? "Weight (kg)" : "Weight (lb)";
  document.getElementById("heightLabel").textContent = metric ? "Height (cm)" : "Height (inches)";
  document.getElementById("weight").placeholder = metric ? "e.g. 70" : "e.g. 154";
  document.getElementById("height").placeholder = metric ? "e.g. 170" : "e.g. 67";
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("units").addEventListener("change", function () {
    syncUnitLabels();
    calculate();
  });
  ["weight", "height"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", calculate);
  });
  document.getElementById("calcBtn").addEventListener("click", calculate);
  syncUnitLabels();
  calculate();
});
