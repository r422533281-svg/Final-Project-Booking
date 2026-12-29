// إعدادات الدوام
let startHour = 8;
let endHour = 15;
let breakStart = 11;
let breakEnd = 12;
let duration = 20;

// البيانات
let courses = [
  { id: "MIS1", name: "تصميم وإدارة مواقع الإنترنت 1" },
  { id: "MIS2", name: "البرمجة المرئية" },
  { id: "BUS1", name: "إدارة أعمال" },
  { id: "MAT1", name: "رياضيات منفصلة ومنطق حاسوب" }
];

let lecturers = [
  { id: 1, name: "أ. أسامة إنشاصي", course: "MIS1", days: ["الأحد 2027-01-10", "الاثنين 2027-01-11"] },
  { id: 2, name: "أ. شمس أبو جبارة", course: "MIS2", days: ["الأحد 2027-01-10", "الثلاثاء 2027-01-12"] },
  { id: 3, name: "أ. سيف عاشور", course: "BUS1", days: ["الاثنين 2027-01-11", "الأربعاء 2027-01-13"] },
  { id: 4, name: "د. أحمد السر", course: "MAT1", days: ["الثلاثاء 2027-01-12", "الخميس 2027-01-14"] }
];

let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
let curCourse, curLec, curDay, curSlot;

// عرض المساقات عند البداية
let coursesDiv = document.getElementById("courses");
for (let i = 0; i < courses.length; i++) {
  coursesDiv.innerHTML += `
    <div class="card">
      <h4>${courses[i].name}</h4>
      <button onclick="pickCourse('${courses[i].id}')">اختيار</button>
    </div>`;
}

function showStep(n) {
  for (let i = 1; i <= 4; i++) {
    document.getElementById("step" + i).classList.add("hide");
    document.getElementById("st" + i).classList.remove("active");
  }
  document.getElementById("step" + n).classList.remove("hide");
  document.getElementById("st" + n).classList.add("active");
}

function pickCourse(id) {
  curCourse = courses.find(c => c.id === id);
  document.getElementById("course-info").innerText = "المساق: " + curCourse.name;
  let lecDiv = document.getElementById("lecturers");
  lecDiv.innerHTML = "";

  for (let i = 0; i < lecturers.length; i++) {
    if (lecturers[i].course === id) {
      lecDiv.innerHTML += `
        <div class="card">
          <h4>${lecturers[i].name}</h4>
          <button onclick="pickLec(${lecturers[i].id})">اختيار</button>
        </div>`;
    }
  }
  showStep(2);
}

function pickLec(id) {
  curLec = lecturers.find(l => l.id === id);
  document.getElementById("lec-info").innerText = curCourse.name + " - " + curLec.name;
  let daysDiv = document.getElementById("days");
  daysDiv.innerHTML = "";

  for (let i = 0; i < curLec.days.length; i++) {
    daysDiv.innerHTML += `
      <div class="card">
        <h4>${curLec.days[i]}</h4>
        <button onclick="pickDay('${curLec.days[i]}')">اختيار</button>
      </div>`;
  }
  showStep(3);
}

function pickDay(day) {
  curDay = day;
  document.getElementById("day-info").innerText = curLec.name + " | " + curDay;
  document.getElementById("bookingForm").classList.add("hide");
  drawSlots();
  showStep(4);
}

function formatTime(m) {
  let h = Math.floor(m / 60);
  let min = m % 60;
  return (h < 10 ? "0" + h : h) + ":" + (min < 10 ? "0" + min : min);
}

function drawSlots() {
  let slotsDiv = document.getElementById("slots");
  slotsDiv.innerHTML = "";

  for (let t = startHour * 60; t < endHour * 60; t += duration) {
    if (t >= breakStart * 60 && t < breakEnd * 60) continue;
    if (t === breakEnd * 60) {
      slotsDiv.innerHTML += `<div class="break">استراحة من 11:00 إلى 12:00</div>`;
    }

    let timeText = formatTime(t) + " - " + formatTime(t + duration);
    let isBooked = bookings.some(b => b.lec === curLec.id && b.day === curDay && b.slot === timeText);

    if (isBooked) {
      slotsDiv.innerHTML += `<button class="booked" disabled>${timeText}<br>(محجوز)</button>`;
    } else {
      slotsDiv.innerHTML += `<button class="free" onclick="pickSlot('${timeText}')">${timeText}<br>(متاح)</button>`;
    }
  }
}

function pickSlot(slot) {
  curSlot = slot;
  document.getElementById("slotInput").value = slot;
  document.getElementById("msg").innerText = "";
  document.getElementById("bookingForm").classList.remove("hide");
}

function saveBooking(e) {
  e.preventDefault();
  let name = document.getElementById("name").value.trim();
  let stdId = document.getElementById("stdId").value.trim();
  let email = document.getElementById("email").value.trim();
  let project = document.getElementById("project").value.trim();
  let msg = document.getElementById("msg");

  // التحقق من القيود
  if (name.length < 3 || /\d/.test(name)) {
    msg.style.color = "red";
    msg.innerText = "خطأ: الاسم يجب أن يكون 3 حروف على الأقل بدون أرقام.";
    return;
  }
  if (stdId.length !== 8 || isNaN(stdId)) {
    msg.style.color = "red";
    msg.innerText = "خطأ: الرقم الجامعي يجب أن يكون 8 أرقام.";
    return;
  }
  if (project.length < 5) {
    msg.style.color = "red";
    msg.innerText = "خطأ: عنوان المشروع قصير جداً.";
    return;
  }

  // الحفظ في localStorage
  bookings.push({ lec: curLec.id, day: curDay, slot: curSlot, name, stdId, email, project });
  localStorage.setItem("bookings", JSON.stringify(bookings));

  msg.style.color = "green";
  msg.innerText = "تم تأكيد الحجز بنجاح!";
  document.getElementById("bookingForm").reset();
  drawSlots();
}
