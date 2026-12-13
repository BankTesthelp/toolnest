"use strict";
/* Age Calculator — exact age in years, months and days from date of birth. */

function calculate() {
  showError("error", "");
  var value = document.getElementById("dob").value;
  var result = document.getElementById("result");
  if (!value) {
    result.classList.remove("show");
    return;
  }
  var parts = value.split("-");
  var dob = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  if (isNaN(dob.getTime()) || dob > today) {
    showError("error", "Enter a valid date of birth in the past.");
    result.classList.remove("show");
    return;
  }
  var years = today.getFullYear() - dob.getFullYear();
  var months = today.getMonth() - dob.getMonth();
  var days = today.getDate() - dob.getDate();
  if (days < 0) {
    months -= 1;
    var prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  var totalDays = Math.floor((today - dob) / 86400000);
  var totalMonths = years * 12 + months;
  var totalWeeks = Math.floor(totalDays / 7);

  var nextBirthday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
  if (nextBirthday < today) {
    nextBirthday = new Date(today.getFullYear() + 1, dob.getMonth(), dob.getDate());
  }
  var daysToBirthday = Math.round((nextBirthday - today) / 86400000);
  var turning = nextBirthday.getFullYear() - dob.getFullYear();

  document.getElementById("ageMain").textContent =
    years + (years === 1 ? " year" : " years") + ", " +
    months + (months === 1 ? " month" : " months") + ", " +
    days + (days === 1 ? " day" : " days");
  document.getElementById("totalDays").textContent = formatNumber(totalDays);
  document.getElementById("totalMonths").textContent = formatNumber(totalMonths);
  document.getElementById("totalWeeks").textContent = formatNumber(totalWeeks);
  document.getElementById("nextBirthday").textContent =
    daysToBirthday === 0
      ? "Today — happy birthday! 🎂"
      : "In " + daysToBirthday + (daysToBirthday === 1 ? " day" : " days") +
        " (turning " + turning + ")";
  result.classList.add("show");
}

document.addEventListener("DOMContentLoaded", function () {
  var dob = document.getElementById("dob");
  dob.max = new Date().toISOString().slice(0, 10);
  dob.addEventListener("change", calculate);
  document.getElementById("calcBtn").addEventListener("click", calculate);
});
