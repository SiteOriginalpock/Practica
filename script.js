document.addEventListener("DOMContentLoaded", function () {
  // --------------------------
  // Elemente
  // --------------------------
  const lunaSelect = document.getElementById("month");
  const saptamanaSelect = document.getElementById("week");
  const listSelect = document.getElementById("listSelect");
  const searchInput = document.getElementById("searchInput");
  const scheduleTable = document.querySelector(".schedule");
  const dayButtons = document.querySelectorAll(".week-days .day");
  const prevBtn = document.querySelector(".prev");
  const nextBtn = document.querySelector(".next");
  const monthlyButton = document.getElementById("monthly-btn");
  const monthlyCalendar = document.getElementById("monthly-calendar");
  const googleButton = document.getElementById("google-sync");
  const daysTable = document.querySelector(".days-table");

  // Butoane pentru descărcare
  const downloadBtn = document.getElementById("download-btn");
  const examsBtn = document.getElementById("exams-btn");
  const planningBtn = document.getElementById("planning-btn");
  const downloadModal = document.getElementById("download-modal");
  const closeModal = document.querySelector(".close");
  const downloadWeekBtn = document.getElementById("download-week");
  const downloadMonthBtn = document.getElementById("download-month");

  const luni = {
    Ianuarie: 1, Februarie: 2, Martie: 3, Aprilie: 4,
    Mai: 5, Iunie: 6, Iulie: 7, August: 8,
    Septembrie: 9, Octombrie: 10, Noiembrie: 11, Decembrie: 12
  };

  // --------------------------
  // Date mock - EXTINSE pentru o lună întreagă
  // --------------------------
  let mockData = {
    grupe: ["TI-211", "TI-212", "TI-213", "TI-214", "INF-221", "INF-222", "INF-223", "INF-224", "MI-101", "MI-102", "MI-103"],
    profesori: [
      "Prof. Andrei Popescu","Prof. Maria Ionescu","Prof. Vlad Ceban","Prof. Elena Dumitru",
      "Prof. Mihai Pavel","Prof. Cristina Balan","Prof. Ion Barbu","Prof. Lilia Petrescu",
      "Prof. Vasile Cojocaru","Prof. Irina Grosu","Prof. Natalia Rotaru","Prof. Adrian Rusu",
      "Prof. Alina Ursu","Prof. Petru Dascălu","Prof. Oleg Toma","Prof. Ana Cazacu",
      "Prof. Pavel Mocanu","Prof. Doina Lupu","Prof. Radu Munteanu","Prof. Sorina Istrate"
    ],
    aule: [
      "A101","A102","A103","A104","B201","B202","B203","B204",
      "C301","C302","C303","C304","D401","D402","E501","E502",
      "Lab1","Lab2","Lab3","Sala mare"
    ]
  };

  // --------------------------
  // Orar fictiv COMPLET pentru o lună întreagă
  // --------------------------
  const cursuri = [
    "Matematică","Programare","Algoritmi","Baze de date","Engleză","Fizică",
    "Structuri de date","Sisteme de operare","Programare Web","Rețele de calculatoare",
    "Inteligență artificială","Metode numerice","Gestiunea proiectelor IT","Tehnologii mobile"
  ];
  
  // Generăm săptămâni pentru o lună întreagă (Octombrie 2025)
  const weekRanges = [
    "29.09.2025-05.10.2025",
    "06.10.2025-12.10.2025", 
    "13.10.2025-19.10.2025",
    "20.10.2025-26.10.2025",
    "27.10.2025-02.11.2025"
  ];
  
  let mockSchedule = {};
  const dayNames = ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă", "Duminică"];
  const dayNamesShort = ["L", "Ma", "Mi", "J", "V", "S", "D"];
  const timeSlots = ["8:00-9:30", "9:45-11:15", "11:30-13:00", "13:15-14:45", "15:00-16:30", "16:45-18:15", "18:30-20:00"];

  // Generare orar DETALIAT pentru toate săptămânile cu date REALISTE
  weekRanges.forEach(range => {
    mockSchedule[range] = {};
    dayNames.forEach(zi => {
      const nrCursuri = Math.floor(Math.random() * 5) + 2;
      mockSchedule[range][zi] = [];
      
      const usedTimeSlots = [];
      
      for (let i = 0; i < nrCursuri; i++) {
        let timeSlot;
        let attempts = 0;
        do {
          timeSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)];
          attempts++;
        } while (usedTimeSlots.includes(timeSlot) && attempts < 20);
        
        usedTimeSlots.push(timeSlot);
        
        const curs = cursuri[Math.floor(Math.random() * cursuri.length)];
        const prof = mockData.profesori[Math.floor(Math.random() * mockData.profesori.length)];
        const sala = mockData.aule[Math.floor(Math.random() * mockData.aule.length)];
        const grupa = mockData.grupe[Math.floor(Math.random() * mockData.grupe.length)];
        const tip = ["P", "S", "L", "PC", "EP", "C", "E", "R", "SP", "ST"][Math.floor(Math.random() * 10)];
        
        mockSchedule[range][zi].push({
          nume: curs,
          profesor: prof,
          sala: sala,
          tip: tip,
          grupa: grupa,
          displayText: `${curs}\n${prof}\n${sala} [${tip}]`,
          interval: timeSlot,
          displayShort: `${tip}`
        });
      }
      
      mockSchedule[range][zi].sort((a, b) => {
        return timeSlots.indexOf(a.interval) - timeSlots.indexOf(b.interval);
      });
    });
  });

  // --------------------------
  // Variabile globale
  // --------------------------
  let currentType = "grupe";
  let currentSelection = "";
  let currentDay = "Luni";
  let monthlyVisible = false;

  // --------------------------
  // Butoane Grupe / Profesori / Aule
  // --------------------------
  const btnGrupe = document.querySelector(".nav-buttons button:nth-child(1)");
  const btnProfesori = document.querySelector(".nav-buttons button:nth-child(2)");
  const btnAule = document.querySelector(".nav-buttons button:nth-child(3)");

  function updateList(type){
    currentType = type;
    if(type==="grupe") renderList(mockData.grupe);
    if(type==="profesori") renderList(mockData.profesori);
    if(type==="aule") renderList(mockData.aule);
    
    updateButtonStates(type);
    
    if (listSelect.options.length > 0) {
      listSelect.selectedIndex = 0;
      currentSelection = listSelect.options[0].value;
      updateAllDisplays();
    }
  }

  function updateButtonStates(activeType) {
    btnGrupe.classList.remove("active");
    btnProfesori.classList.remove("active");
    btnAule.classList.remove("active");
    
    if (activeType === "grupe") btnGrupe.classList.add("active");
    if (activeType === "profesori") btnProfesori.classList.add("active");
    if (activeType === "aule") btnAule.classList.add("active");
  }

  btnGrupe.addEventListener("click",()=>updateList("grupe"));
  btnProfesori.addEventListener("click",()=>updateList("profesori"));
  btnAule.addEventListener("click",()=>updateList("aule"));

  // --------------------------
  // Funcții UI principale
  // --------------------------
  function renderList(items){
    listSelect.innerHTML = "";
    items.forEach(el=>{
      const opt = document.createElement("option");
      opt.textContent = el;
      opt.value = el;
      listSelect.appendChild(opt);
    });
    attachClickToOptions();
  }

  function attachClickToOptions() {
    const options = Array.from(listSelect.options);
    options.forEach(opt => {
      opt.addEventListener("mousedown", e => {
        e.preventDefault();
        listSelect.value = opt.value;
        searchInput.value = opt.value;
        currentSelection = opt.value;
        updateAllDisplays();
      });
    });
  }

  // Funcție principală pentru actualizarea tuturor afișajelor
  function updateAllDisplays() {
    console.log("updateAllDisplays called", currentSelection);
    if (!currentSelection) return;
    
    const week = saptamanaSelect.value;
    const schedule = mockSchedule[week] || {};

    resetMainTable();
    updateMainTable(schedule);
    updateDaysTable(schedule);
  }

  function resetMainTable() {
    const rows = scheduleTable.querySelectorAll("tr");
    rows.forEach((row, i)=>{
      if(i === 0) return;
      const lessonCell = row.querySelector(".lesson");
      if (lessonCell) {
        lessonCell.textContent = "";
        lessonCell.classList.remove("has-lesson");
        lessonCell.removeAttribute('data-tip');
      }
    });
  }

  function updateMainTable(schedule) {
    const rows = scheduleTable.querySelectorAll("tr");
    const lessonsForDay = schedule[currentDay] || [];
    
    resetMainTable();
    
    lessonsForDay.forEach(curs => {
      const timeIndex = timeSlots.indexOf(curs.interval);
      if (timeIndex !== -1 && rows[timeIndex + 1]) {
        const lessonCell = rows[timeIndex + 1].querySelector(".lesson");
        
        const matchesSelection = 
          (currentType === "grupe" && curs.grupa === currentSelection) ||
          (currentType === "profesori" && curs.profesor === currentSelection) ||
          (currentType === "aule" && curs.sala === currentSelection);
        
        if (matchesSelection && lessonCell) {
          lessonCell.textContent = curs.displayText;
          lessonCell.classList.add("has-lesson");
          lessonCell.setAttribute('data-tip', `[${curs.tip}]`);
        }
      }
    });
  }

  function updateDaysTable(schedule) {
    const rows = daysTable.querySelectorAll("tr");
    
    rows.forEach(row => {
      for (let i = 1; i < row.cells.length; i++) {
        row.cells[i].textContent = "";
        row.cells[i].removeAttribute('data-tip');
        row.cells[i].classList.remove("has-lesson");
      }
    });
    
    const timeToCellIndex = {
      "8:00-9:30": 1,
      "9:45-11:15": 2,
      "11:30-13:00": 3,
      "13:15-14:45": 4,
      "15:00-16:30": 5,
      "16:45-18:15": 6,
      "18:30-20:00": 7
    };

    dayNamesShort.forEach((ziShort, ziIndex) => {
      const ziFull = dayNames[ziIndex];
      
      const row = Array.from(rows).find(r => {
        const firstCell = r.cells[0];
        return firstCell && firstCell.textContent.trim() === ziShort;
      });
      
      if (!row) return;

      const cursuriZi = schedule[ziFull] || [];
      const matchingLessons = cursuriZi.filter(curs => {
        if (currentType === "grupe") return curs.grupa === currentSelection;
        if (currentType === "profesori") return curs.profesor === currentSelection;
        if (currentType === "aule") return curs.sala === currentSelection;
        return false;
      });

      matchingLessons.forEach((lectie) => {
        const cellIndex = timeToCellIndex[lectie.interval];
        
        if (cellIndex && cellIndex < 8 && cellIndex < row.cells.length) {
          const cell = row.cells[cellIndex];
          cell.textContent = lectie.tip;
          cell.setAttribute('data-tip', `[${lectie.tip}]`);
          cell.classList.add("has-lesson");
        }
      });
    });
  }

  // Funcție pentru afișarea unei zile specifice
  function displayDay(dayName) {
    currentDay = dayName;
    
    dayButtons.forEach(btn => {
      btn.classList.remove("active");
      if (btn.textContent === dayName) {
        btn.classList.add("active");
      }
    });
    
    updateAllDisplays();
  }

  // --------------------------
  // Funcții pentru săptămâni și calendar
  // --------------------------
  function generateWeeks(numeLuna, an = 2025){
    saptamanaSelect.innerHTML="";
    const luna = luni[numeLuna];
    const primaZi = new Date(an, luna-1, 1);
    const ultimaZi = new Date(an, luna, 0);
    let nrSapt = 1;
    let ziStart = new Date(primaZi);
    
    const dayOfWeek = ziStart.getDay();
    const diff = ziStart.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    ziStart = new Date(ziStart.setDate(diff));
    
    while(ziStart <= ultimaZi){
      let ziEnd = new Date(ziStart);
      ziEnd.setDate(ziEnd.getDate() + 6);
      if(ziEnd > ultimaZi) ziEnd = ultimaZi;
      
      const opt = document.createElement("option");
      const startStr = `${ziStart.getDate().toString().padStart(2,"0")}.${(ziStart.getMonth()+1).toString().padStart(2,"0")}.${ziStart.getFullYear()}`;
      const endStr = `${ziEnd.getDate().toString().padStart(2,"0")}.${(ziEnd.getMonth()+1).toString().padStart(2,"0")}.${ziEnd.getFullYear()}`;
      
      opt.value = `${startStr}-${endStr}`;
      opt.textContent = `Săptămâna ${nrSapt} (${startStr} - ${endStr})`;
      saptamanaSelect.appendChild(opt);
      ziStart.setDate(ziStart.getDate() + 7);
      nrSapt++;
    }
    
    if (saptamanaSelect.options.length > 0) {
      saptamanaSelect.selectedIndex = 0;
    }
  }

  function generateMonthlyCalendar(){
    monthlyCalendar.innerHTML="";
    const monthName = lunaSelect.value;
    const monthIndex = luni[monthName] - 1;
    const year = 2025;
    
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const firstDay = new Date(year, monthIndex, 1).getDay();
    
    let emptyDays = firstDay === 0 ? 6 : firstDay - 1;

    for(let i = 0; i < emptyDays; i++) {
      const emptyDay = document.createElement("div");
      emptyDay.className = "calendar-day empty";
      monthlyCalendar.appendChild(emptyDay);
    }

    for(let d = 1; d <= daysInMonth; d++){
      const dayEl = document.createElement("div");
      dayEl.className = "calendar-day";
      dayEl.textContent = d;
      
      const hasClasses = checkDayHasClasses(year, monthIndex, d);
      if (hasClasses) {
        dayEl.classList.add("has-classes");
      }
      
      dayEl.addEventListener("click", function() {
        const clickedDate = new Date(year, monthIndex, d);
        findAndSelectWeekForDate(clickedDate);
        
        const dayOfWeek = clickedDate.getDay();
        const dayNames = ["Duminică", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă"];
        displayDay(dayNames[dayOfWeek]);
      });
      
      monthlyCalendar.appendChild(dayEl);
    }
  }

  function checkDayHasClasses(year, month, day) {
    if (!currentSelection) return false;
    
    const date = new Date(year, month, day);
    const dayOfWeek = date.getDay();
    const dayNames = ["Duminică", "Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă"];
    const dayName = dayNames[dayOfWeek];
    
    const options = Array.from(saptamanaSelect.options);
    for (let option of options) {
      const weekRange = option.value;
      const schedule = mockSchedule[weekRange];
      
      if (schedule && schedule[dayName]) {
        const hasMatchingClass = schedule[dayName].some(curs => {
          if (currentType === "grupe") return curs.grupa === currentSelection;
          if (currentType === "profesori") return curs.profesor === currentSelection;
          if (currentType === "aule") return curs.sala === currentSelection;
          return false;
        });
        
        if (hasMatchingClass) return true;
      }
    }
    
    return false;
  }

  function findAndSelectWeekForDate(date) {
    const options = Array.from(saptamanaSelect.options);
    for (let i = 0; i < options.length; i++) {
      const [startStr, endStr] = options[i].value.split("-");
      const [startDay, startMonth, startYear] = startStr.split(".").map(Number);
      const [endDay, endMonth, endYear] = endStr.split(".").map(Number);
      
      const startDate = new Date(startYear, startMonth - 1, startDay);
      const endDate = new Date(endYear, endMonth - 1, endDay);
      
      if (date >= startDate && date <= endDate) {
        saptamanaSelect.selectedIndex = i;
        saptamanaSelect.dispatchEvent(new Event("change"));
        break;
      }
    }
  }

  // --------------------------
  // Google Calendar API
  // --------------------------
  const CLIENT_ID = "1032261024939-1q9aebj74buitf610ho5h1vbbos1gt8b.apps.googleusercontent.com";
  const API_KEY = "AIzaSyAxKPwwvJgEAhF69E56TfMa8Zev-iI4w0U";
  const SCOPES = "https://www.googleapis.com/auth/calendar";

  let tokenClient;
  let accessToken = null;

  function initGoogleIdentityService() {
      return new Promise((resolve, reject) => {
          if (typeof google === 'undefined') {
              reject(new Error('Google Identity Services nu este încărcat'));
              return;
          }

          tokenClient = google.accounts.oauth2.initTokenClient({
              client_id: CLIENT_ID,
              scope: SCOPES,
              callback: (tokenResponse) => {
                  if (tokenResponse && tokenResponse.access_token) {
                      accessToken = tokenResponse.access_token;
                      adaugaInCalendar();
                  } else {
                      alert("Autentificarea a eșuat. Încearcă din nou.");
                  }
              },
              error_callback: (error) => {
                  console.error("Eroare la autentificare:", error);
                  if (error.type === 'popup_closed') {
                      alert("Fereastra de autentificare a fost închisă.");
                  } else {
                      alert("Eroare la autentificare: " + error.message);
                  }
              }
          });

          resolve();
      });
  }

  function handleAuthClick() {
      if (!tokenClient) {
          initGoogleIdentityService().then(() => {
              tokenClient.requestAccessToken();
          }).catch(error => {
              alert("Serviciul Google nu este disponibil. Verifică conexiunea la internet.");
          });
      } else {
          tokenClient.requestAccessToken();
      }
  }

  function adaugaInCalendar() {
      if (!accessToken) {
          alert("Nu sunt autentificat cu Google. Încearcă din nou.");
          return;
      }

      const weeks = Array.from(saptamanaSelect.options).map(option => option.value);
      let allCoursesToSync = [];

      weeks.forEach(week => {
          const schedule = mockSchedule[week] || {};
          
          dayNames.forEach(day => {
              const cursuriZi = schedule[day] || [];
              const matchingLessons = cursuriZi.filter(curs => {
                  const matchesSelection = 
                      (currentType === "grupe" && curs.grupa === currentSelection) ||
                      (currentType === "profesori" && curs.profesor === currentSelection) ||
                      (currentType === "aule" && curs.sala === currentSelection);
                  return matchesSelection;
              });
              
              matchingLessons.forEach(curs => {
                  allCoursesToSync.push({
                      ...curs,
                      week: week,
                      day: day
                  });
              });
          });
      });

      if (allCoursesToSync.length === 0) {
          alert(`Nu sunt cursuri de sincronizat pentru ${currentSelection} în luna ${lunaSelect.value}!`);
          return;
      }

      let syncedCount = 0;
      let errorCount = 0;

      allCoursesToSync.forEach((curs, index) => {
          setTimeout(() => {
              const [startTime, endTime] = curs.interval.split("-");
              const [startHour, startMinute] = startTime.split(":").map(Number);
              const [endHour, endMinute] = endTime.split(":").map(Number);
              
              const [startStr] = curs.week.split("-");
              const [day, month, year] = startStr.split(".").map(Number);
              const weekStartDate = new Date(year, month - 1, day);
              const dayIndex = dayNames.indexOf(curs.day);
              const eventDate = new Date(weekStartDate);
              eventDate.setDate(weekStartDate.getDate() + dayIndex);
              
              const startDateTime = new Date(eventDate);
              startDateTime.setHours(startHour, startMinute, 0);
              
              const endDateTime = new Date(eventDate);
              endDateTime.setHours(endHour, endMinute, 0);

              const event = {
                  summary: `${curs.nume} [${curs.tip}] - ${curs.grupa}`,
                  location: curs.sala,
                  description: `Profesor: ${curs.profesor}\nGrupa: ${curs.grupa}\nTip: ${curs.tip}\nMaterie: ${curs.nume}\nSăptămâna: ${curs.week}`,
                  start: {
                      dateTime: startDateTime.toISOString(),
                      timeZone: 'Europe/Chisinau'
                  },
                  end: {
                      dateTime: endDateTime.toISOString(), 
                      timeZone: 'Europe/Chisinau'
                  }
              };

              fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
                  method: 'POST',
                  headers: {
                      'Authorization': 'Bearer ' + accessToken,
                      'Content-Type': 'application/json',
                  },
                  body: JSON.stringify(event)
              })
              .then(response => response.json())
              .then(data => {
                  if (data.error) {
                      throw new Error(data.error.message);
                  }
                  syncedCount++;
                  
                  if (syncedCount + errorCount === allCoursesToSync.length) {
                      if (errorCount > 0) {
                          alert(`${syncedCount} cursuri sincronizate, ${errorCount} erori.`);
                      } else {
                          alert(`${syncedCount} cursuri sincronizate cu succes cu Google Calendar pentru toată luna ${lunaSelect.value}!`);
                      }
                  }
              })
              .catch(error => {
                  console.error("Eroare la adăugare eveniment:", error);
                  errorCount++;
                  
                  if (syncedCount + errorCount === allCoursesToSync.length) {
                      alert(`${syncedCount} cursuri sincronizate, ${errorCount} erori.`);
                  }
              });
          }, index * 1000);
      });
  }

  // --------------------------
  // Funcționalități pentru descărcare
  // --------------------------

  // Deschide modal pentru descărcare
  if (downloadBtn) {
    downloadBtn.addEventListener('click', function() {
      if (downloadModal) {
        downloadModal.style.display = 'block';
      }
    });
  }

  // Închide modal
  if (closeModal) {
    closeModal.addEventListener('click', function() {
      downloadModal.style.display = 'none';
    });
  }

  // Închide modal când se apasă în afara
  window.addEventListener('click', function(event) {
    if (event.target === downloadModal) {
      downloadModal.style.display = 'none';
    }
  });

  // Descarcă săptămâna curentă
  if (downloadWeekBtn) {
    downloadWeekBtn.addEventListener('click', function() {
      downloadSchedule('week');
      downloadModal.style.display = 'none';
    });
  }

  // Descarcă toată luna
  if (downloadMonthBtn) {
    downloadMonthBtn.addEventListener('click', function() {
      downloadSchedule('month');
      downloadModal.style.display = 'none';
    });
  }

  // Funcție pentru descărcare orar
  function downloadSchedule(period) {
    if (!currentSelection) {
      alert('Selectează mai întâi o grupă, profesor sau sală!');
      return;
    }

    const week = saptamanaSelect.value;
    const month = lunaSelect.value;
    const selection = currentSelection;
    const type = currentType;

    try {
      let content = '';
      let fileName = '';

      if (period === 'week') {
        content = generateWeekContent(week, month, selection, type);
        fileName = `orar-${selection}-${week.replace(/\./g, '-').replace(/-/g, '_')}.html`;
      } else {
        content = generateMonthContent(month, selection, type);
        fileName = `orar-${selection}-${month}-toata_luna.html`;
      }

      downloadFile(content, fileName);
      alert(`Orarul pentru ${selection} (${period === 'week' ? 'săptămâna curentă' : 'toată luna'}) a fost descărcat!`);
      
    } catch (error) {
      console.error('Eroare la descărcare:', error);
      alert('A apărut o eroare la descărcare. Verifică consola pentru detalii.');
    }
  }

  // Funcție pentru generarea conținutului unei săptămâni
  function generateWeekContent(week, month, selection, type) {
    const schedule = mockSchedule[week] || {};
    
    let content = `
<!DOCTYPE html>
<html lang="ro">
<head>
    <meta charset="UTF-8">
    <title>Orar ${selection} - ${week}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .schedule-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .schedule-table th, .schedule-table td { border: 1px solid #ddd; padding: 12px; text-align: center; }
        .schedule-table th { background-color: #1e4620; color: white; }
        .schedule-table .hour { background-color: #f5f5f5; font-weight: bold; }
        .lesson { background-color: #e8f5e8; }
        .no-lesson { background-color: #f9f9f9; }
    </style>
</head>
<body>
    <div class="header">
        <h1>ORARUL CURSURILOR</h1>
        <h2>${selection} - ${type.toUpperCase()}</h2>
        <h3>${month} - ${week}</h3>
        <p>Generat la: ${new Date().toLocaleString('ro-RO')}</p>
    </div>
    
    <table class="schedule-table">
        <tr>
            <th>Ora</th>
            ${dayNames.map(day => `<th>${day}</th>`).join('')}
        </tr>`;

    timeSlots.forEach(timeSlot => {
        content += `<tr><td class="hour">${timeSlot}</td>`;
        
        dayNames.forEach(day => {
            const lessons = schedule[day] || [];
            const matchingLessons = lessons.filter(curs => {
                if (type === "grupe") return curs.grupa === selection;
                if (type === "profesori") return curs.profesor === selection;
                if (type === "aule") return curs.sala === selection;
                return false;
            });
            
            const lessonAtTime = matchingLessons.find(lesson => lesson.interval === timeSlot);
            
            if (lessonAtTime) {
                content += `
                <td class="lesson">
                    <strong>${lessonAtTime.nume}</strong><br>
                    ${lessonAtTime.profesor}<br>
                    ${lessonAtTime.sala} [${lessonAtTime.tip}]
                </td>`;
            } else {
                content += `<td class="no-lesson">-</td>`;
            }
        });
        
        content += `</tr>`;
    });
    
    content += `
    </table>
</body>
</html>`;
    
    return content;
  }

  // Funcție pentru generarea conținutului întregii luni
  function generateMonthContent(month, selection, type) {
    const weeks = Array.from(saptamanaSelect.options);
    
    let content = `
<!DOCTYPE html>
<html lang="ro">
<head>
    <meta charset="UTF-8">
    <title>Orar ${selection} - ${month}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .week-section { margin-bottom: 40px; page-break-after: always; }
        .schedule-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .schedule-table th, .schedule-table td { border: 1px solid #ddd; padding: 12px; text-align: center; }
        .schedule-table th { background-color: #1e4620; color: white; }
        .schedule-table .hour { background-color: #f5f5f5; font-weight: bold; }
        .lesson { background-color: #e8f5e8; }
        .no-lesson { background-color: #f9f9f9; }
        @media print { .week-section { page-break-after: always; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>ORARUL CURSURILOR - TOATĂ LUNA</h1>
        <h2>${selection} - ${type.toUpperCase()}</h2>
        <h3>${month}</h3>
        <p>Generat la: ${new Date().toLocaleString('ro-RO')}</p>
    </div>`;
    
    weeks.forEach(weekOption => {
        const week = weekOption.value;
        const schedule = mockSchedule[week] || {};
        
        content += `
    <div class="week-section">
        <h3>${weekOption.textContent}</h3>
        <table class="schedule-table">
            <tr>
                <th>Ora</th>
                ${dayNames.map(day => `<th>${day}</th>`).join('')}
            </tr>`;
        
        timeSlots.forEach(timeSlot => {
            content += `<tr><td class="hour">${timeSlot}</td>`;
            
            dayNames.forEach(day => {
                const lessons = schedule[day] || [];
                const matchingLessons = lessons.filter(curs => {
                    if (type === "grupe") return curs.grupa === selection;
                    if (type === "profesori") return curs.profesor === selection;
                    if (type === "aule") return curs.sala === selection;
                    return false;
                });
                
                const lessonAtTime = matchingLessons.find(lesson => lesson.interval === timeSlot);
                
                if (lessonAtTime) {
                    content += `
                    <td class="lesson">
                        <strong>${lessonAtTime.nume}</strong><br>
                        ${lessonAtTime.profesor}<br>
                        ${lessonAtTime.sala} [${lessonAtTime.tip}]
                    </td>`;
                } else {
                    content += `<td class="no-lesson">-</td>`;
                }
            });
            
            content += `</tr>`;
        });
        
        content += `
        </table>
    </div>`;
    });
    
    content += `
</body>
</html>`;
    
    return content;
  }

  // Funcție helper pentru descărcare fișier
  function downloadFile(content, fileName) {
    const blob = new Blob([content], { type: 'text/html; charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Funcție pentru Examene
  if (examsBtn) {
    examsBtn.addEventListener('click', function() {
      showTemporaryMessage('Orarul examenelor nu a fost creat', 'error');
    });
  }

  // Funcție pentru Planificare
  if (planningBtn) {
    planningBtn.addEventListener('click', function() {
      showTemporaryMessage('Funcționalitatea de planificare va fi disponibilă în curând', 'info');
    });
  }

  // Funcție pentru afișarea mesajelor temporare
  function showTemporaryMessage(message, type = 'info') {
    const colors = {
      error: 'rgba(244, 67, 54, 0.9)',
      info: 'rgba(156, 39, 176, 0.9)',
      success: 'rgba(76, 175, 80, 0.9)'
    };
    
    const messageEl = document.createElement('div');
    messageEl.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: ${colors[type] || colors.info};
      color: white;
      padding: 20px 30px;
      border-radius: 10px;
      font-weight: bold;
      z-index: 1000;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      text-align: center;
    `;
    messageEl.textContent = message;
    
    document.body.appendChild(messageEl);
    
    setTimeout(() => {
      if (document.body.contains(messageEl)) {
        document.body.removeChild(messageEl);
      }
    }, 3000);
  }

  // --------------------------
  // Event Listeners
  // --------------------------
  searchInput.addEventListener("input",()=>{
    const query = searchInput.value.toLowerCase();
    let items=[];
    if(currentType==="grupe") items=mockData.grupe;
    if(currentType==="profesori") items=mockData.profesori;
    if(currentType==="aule") items=mockData.aule;
    const filtered = items.filter(el=>el.toLowerCase().includes(query));
    renderList(filtered);
  });

  listSelect.addEventListener("change",()=>{
    currentSelection = listSelect.value;
    updateAllDisplays();
  });

  dayButtons.forEach(button => {
    button.addEventListener("click", function() {
      displayDay(this.textContent);
    });
  });

  prevBtn.addEventListener("click",()=>{
    if(saptamanaSelect.selectedIndex > 0){
      saptamanaSelect.selectedIndex--;
      saptamanaSelect.dispatchEvent(new Event("change"));
    } else if(lunaSelect.selectedIndex > 0){
      lunaSelect.selectedIndex--;
      lunaSelect.dispatchEvent(new Event("change"));
      saptamanaSelect.selectedIndex = saptamanaSelect.options.length - 1;
      saptamanaSelect.dispatchEvent(new Event("change"));
    }
  });

  nextBtn.addEventListener("click",()=>{
    if(saptamanaSelect.selectedIndex < saptamanaSelect.options.length - 1){
      saptamanaSelect.selectedIndex++;
      saptamanaSelect.dispatchEvent(new Event("change"));
    } else if(lunaSelect.selectedIndex < lunaSelect.options.length - 1){
      lunaSelect.selectedIndex++;
      lunaSelect.dispatchEvent(new Event("change"));
      saptamanaSelect.selectedIndex = 0;
      saptamanaSelect.dispatchEvent(new Event("change"));
    }
  });

  monthlyButton.addEventListener("click",()=>{
    monthlyVisible = !monthlyVisible;
    if(monthlyVisible){
      generateMonthlyCalendar();
      monthlyCalendar.classList.remove("hidden");
      monthlyCalendar.scrollIntoView({behavior:"smooth"});
    } else {
      monthlyCalendar.classList.add("hidden");
    }
  });

  lunaSelect.addEventListener("change",()=>{
    generateWeeks(lunaSelect.value);
    if(monthlyVisible) generateMonthlyCalendar();
    updateAllDisplays();
  });

  saptamanaSelect.addEventListener("change",()=>{
    if(monthlyVisible) generateMonthlyCalendar();
    updateAllDisplays();
  });

  googleButton.addEventListener("click", handleAuthClick);

  daysTable.addEventListener('mouseover', function(e) {
    if (e.target.tagName === 'TD' && e.target.cellIndex > 0 && e.target.textContent) {
      const tip = e.target.getAttribute('data-tip');
      if (tip) {
        let tooltip = document.getElementById('custom-tooltip');
        if (!tooltip) {
          tooltip = document.createElement('div');
          tooltip.id = 'custom-tooltip';
          tooltip.style.cssText = `
            position: absolute;
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 8px;
            border-radius: 4px;
            font-size: 12px;
            z-index: 1000;
            white-space: pre-line;
          `;
          document.body.appendChild(tooltip);
        }
        
        tooltip.textContent = tip;
        tooltip.style.display = 'block';
        
        const rect = e.target.getBoundingClientRect();
        tooltip.style.left = (rect.left + window.scrollX) + 'px';
        tooltip.style.top = (rect.top + window.scrollY - tooltip.offsetHeight - 5) + 'px';
      }
    }
  });

  daysTable.addEventListener('mouseout', function() {
    const tooltip = document.getElementById('custom-tooltip');
    if (tooltip) {
      tooltip.style.display = 'none';
    }
  });

  // --------------------------
  // Inițializare
  // --------------------------
  function loadData(){
    renderList(mockData.grupe);
    updateButtonStates("grupe");
    
    if (listSelect.options.length > 0) {
      listSelect.selectedIndex = 0;
      currentSelection = listSelect.options[0].value;
      setTimeout(() => {
        updateAllDisplays();
      }, 100);
    }
  }

  // Încarcă Google Identity Services
  window.addEventListener("load", function() {
    if (typeof google !== 'undefined') {
      initGoogleIdentityService().catch(error => {
        console.log("Google Identity Services va fi inițializat la prima utilizare");
      });
    }
    
    // Pornește aplicația
    loadData();
    generateWeeks(lunaSelect.value);
    displayDay("Luni");
  });
});