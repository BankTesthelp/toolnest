"use strict";
/* EMI Calculator — monthly loan instalment from amount, rate and tenure. */

function calculate() {
  showError("error", "");
  var principal = parseFloat(document.getElementById("amount").value);
  var annualRate = parseFloat(document.getElementById("rate").value);
  var years = parseFloat(document.getElementById("years").value);
  if (!(principal > 0) || !(annualRate >= 0) || !(years > 0)) {
    showError("error", "Enter a loan amount, interest rate and tenure greater than zero.");
    document.getElementById("result").classList.remove("show");
    return;
  }
  var months = Math.round(years * 12);
  var r = annualRate / 12 / 100;
  var emi;
  if (r === 0) {
    emi = principal / months;
  } else {
    var factor = Math.pow(1 + r, months);
    emi = (principal * r * factor) / (factor - 1);
  }
  var total = emi * months;
  var interest = total - principal;
  document.getElementById("emiValue").textContent = formatNumber(Math.round(emi));
  document.getElementById("principalValue").textContent = formatNumber(Math.round(principal));
  document.getElementById("interestValue").textContent = formatNumber(Math.round(interest));
  document.getElementById("totalValue").textContent = formatNumber(Math.round(total));
  document.getElementById("monthsValue").textContent = months + " months";
  document.getElementById("result").classList.add("show");
}

document.addEventListener("DOMContentLoaded", function () {
  ["amount", "rate", "years"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", calculate);
  });
  document.getElementById("calcBtn").addEventListener("click", calculate);
  calculate();
});
