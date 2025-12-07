"use strict";
import CustomCursor from '/js/CustomCursor.js'
import { getLastISOCalendarWeek } from '/js/helperfunktion.js'

class ArchivGallery {

  constructor(){
    this.gallery = document.getElementById("archiv-table");
    this.tableGrabbing = document.querySelector('.table-container');
    this.pdfIcon = '/img/icons/PDF_icon.png'

    this.loadPdfOrdner();
    this.galleryDrag();
    this.setupDragAndDrop();
  }
  

  // Start Drag'n'Drop
  setupDragAndDrop() {
  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('fileInput');
  const fileList = document.getElementById('fileList');

    // Klick auf Drop-Zone öffnet File-Dialog
    dropZone.addEventListener('click', () => {
      // this.deleteFiles();
      fileInput.click();
   });

    // Drag & Drop Events ( setzt eine Klasse wenn darüber gedragt wird)
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();

        // fügt die klasse drag-over hinzu damit man das Feld anders einfärben kann
        if (eventName === 'dragenter' || eventName === 'dragover') {
          dropZone.classList.add('drag-over');
        } else {
          dropZone.classList.remove('drag-over');
        }
      });
    });

    // Dateien beim Drop oder File-Input verarbeiten
    const handleFileSelect = (e) => {
      const files = e.dataTransfer?.files || e.target.files;
      console.log(files);
      this.handleFiles(files);
    };

    // Dateien beim Drop verarbeiten
    dropZone.addEventListener('drop', handleFileSelect);
    fileInput.addEventListener('change', handleFileSelect);
  }


handleFiles(files) {
  const fileList = document.getElementById('fileList');
  fileList.innerHTML = '';

  // erstellt html elemente für die Ansicht
  Array.from(files).forEach(file => {
    if (file.type === 'application/pdf') {
      const li = document.createElement('div');
      li.textContent = `📄 ${file.name}`;
      fileList.appendChild(li);
    }
  });

  // Upload starten
  this.uploadFiles(files);
}

deleteShownFiles(){
  const fileList = document.getElementById('fileList');
  fileList.innerHTML = '';
}

uploadFiles(files) {
  const formData = new FormData();
  
  Array.from(files).forEach(file => {
    if (file.type === 'application/pdf') {
      formData.append('pdfFiles', file);
    }
  });
  fetch('/Archiv/upload', {
    method: 'POST',
    body: formData
  })
  .then(response => response.json())
  .then(data => {
    console.log('Upload erfolgreich:', data);
    // Tabelle neu laden
    this.loadPdfOrdner();
    this.deleteShownFiles();
  })
  .catch(error => {
    console.error('Upload-Fehler:', error);
  });
}
// Ende Drag'n'Drop

  galleryDrag() {
  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;

  this.tableGrabbing.addEventListener('mousedown', (e) => {
    if (e.target.tagName === 'IMG' || e.target.tagName === 'A') return;

    isDragging = true;
    startX = e.pageX - this.tableGrabbing.offsetLeft;
    scrollLeft = this.tableGrabbing.scrollLeft;
    this.tableGrabbing.style.cursor = 'grabbing';
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - this.tableGrabbing.offsetLeft;
    const walk = x - startX;
    this.tableGrabbing.scrollLeft = scrollLeft - walk;
    this.tableGrabbing.style.userSelect = 'none';
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
    this.tableGrabbing.style.cursor = 'grab';
    this.tableGrabbing.style.userSelect = '' ;
  });
}



// ===  HTML Erstellen  === //
createHtmlTable(datesArray, contentArray) {
  this.gallery.innerHTML = "";    // Galerie leeren

  let groupDates = this.groupByYear(datesArray);

  // <thead>
  //     <tr id="years">
  //       <th class="sticky-top"></th>
  //       <th colspan="3" class="sticky-top">2023</th>
  //       <th colspan="8" class="sticky-top">2024</th>
  //     </tr>
  //     <tr id="calenderweeks">
  //       <th class="sticky-top-second"></th>
  //       <th class="sticky-top-second">kw 50</th>
  //       <th class="sticky-top-second">...</th>
  //     </tr>
  //   </thead>

  let tHead = document.createElement("thead");
    this.gallery.appendChild(tHead);

  // years, erste Spalte wird leer eingefügt
    let trYearsId = this.createDomElementWithId("tr", "years");
      tHead.appendChild(trYearsId);

      let thYearsEmpty = this.createDomElementWithClass("th", "sticky-top" );
        trYearsId.appendChild(thYearsEmpty);

      for (let i = 0; i<groupDates[0].length; i++) {
        let thYears = this.createDomElementWithClass("th", "sticky-top" );
        thYears.colSpan = groupDates[i][1].length;
        thYears.textContent = groupDates[i][0];

        trYearsId.appendChild(thYears);
      }

  // calenderweeks, erste Spalte wird leer eingefügt
    let trCalenderweeksId = this.createDomElementWithId("tr", "calenderweeks");
      tHead.appendChild(trCalenderweeksId);

      let thCalenderweeksEmpty = this.createDomElementWithClass("th", "sticky-top-second");
        trCalenderweeksId.appendChild(thCalenderweeksEmpty);

      // Jahre
      for(let i=0; i<groupDates.length; i++) {
        // Kalenderwochen
        for(let j=0; j<groupDates[i][1].length; j++) {
          let thCalenderweeks = this.createDomElementWithClass("th", "sticky-top-second");
          thCalenderweeks.textContent = "KW "+groupDates[i][1][j].calenderweek;

          trCalenderweeksId.appendChild(thCalenderweeks);
        }
      }
  
  // == Datafields == //

  // <tbody>
  //     <tr id="Projektname">
  //      <th class="sticky-left">
  //       <div class="projekt-title">
  //        <p>Arsenlager</p> 
  //       </div>
  //      </th>
  //      <td>...</td>
  //      <td> <img class="pdf-img" draggable="false"> </td>
  //     </tr>
  //   </tbody>

//  === tBody | Einträge === //
  let tBody = document.createElement("tbody");
   this.gallery.appendChild(tBody);

  for(let i=0; i<contentArray.length; i++) {

    let trProjektname = this.createDomElementWithId("tr", contentArray[i][0]);

    let thProjektname = this.createDomElementWithClass("th", "sticky-left");
      trProjektname.appendChild(thProjektname);

    let divProjektname = this.createDomElementWithClass("div", "projekt-title");
      thProjektname.appendChild(divProjektname);
      divProjektname.appendChild(document.createElement('p')).textContent = contentArray[i][0];
    
    
    // Jahre
    for(let k=0; k<groupDates.length; k++) {
      // calenderwochen
      for(let j=0;j<groupDates[k][1].length; j++) {

        if (contentArray[i][1].some(obj => obj.year == groupDates[k][0] && obj.kw == groupDates[k][1][j].calenderweek)) {
          let tdWeek = document.createElement("td");
          let img = this.createDomElementWithClass("img", "pdf-img" );
          img.src = this.pdfIcon;
          img.setAttribute("draggable", "false");

          tdWeek.appendChild(img);
          trProjektname.appendChild(tdWeek)
        } else {
           let tdWeek = document.createElement("td");
           trProjektname.appendChild(tdWeek)
        }
      }
    }

    tBody.appendChild(trProjektname);
  }
}


groupByYear(datesArray) {
   const groupedObj = datesArray.reduce((acc, entry) => {
    if (!acc[entry.year]) {
      acc[entry.year] = [];
    }
    acc[entry.year].push(entry);
    return acc;
  }, {});

  // Umwandlung in Array: [[Jahr, [Einträge]], ...]
  return Object.entries(groupedObj);
}


createDomElementWithClass(tag, className) {
  const dom = document.createElement(tag);
  dom.className = className; 
  return dom;
}

createDomElementWithId(tag, idName) {
  const dom = document.createElement(tag);
  dom.id = idName; 
  return dom;
}


loadPdfOrdner() {
  fetch('/Archiv/reports')
  .then(response => response.json())
  .then(pdfFiles => {
    const groupFiles = this.groupPdfFiles(pdfFiles);
    const datesArray = this.extraktYearAndKw(groupFiles)
    this.createHtmlTable(datesArray, groupFiles);

    // CustomCursor
      for (const row of this.gallery.rows) {
        const firstCell = row.cells[0];
        const mouseAnker = document.getElementById("curser-positon");
        if (firstCell && mouseAnker) {
          this.customCursor = new CustomCursor(mouseAnker, firstCell);
        }
      }
    this.tableGrabbing.scrollLeft = this.tableGrabbing.scrollLeftMax;
  })
  .catch(err => {
    console.log("Fehler beim laden der Pdf's | Frontend"+err)
  })
}


groupPdfFiles(stringArray) {
  const projekt = {};

  for (let i = 0; i< stringArray.length; i++) {
    const parts = stringArray[i].split('_');  // [Bezeichner, 24 , KW35.pdf]
    const projektName = parts[0];

    if(!projekt[projektName]){
      projekt[projektName] = [];
    }
    let year = 2000+parseInt(parts[1]);
    let kw = parts[2].split('KW')[1].split('.')[0];
    projekt[projektName].push({year , kw});
  }
  return Object.entries(projekt);
}


extraktYearAndKw(groupPdfFiles){
  // Alle Jahr-KW-Paare sammeln
  const allYearKw = [];
  groupPdfFiles.forEach(([projektName, arr]) => {
    arr.forEach(({ year, kw }) => {
      allYearKw.push({ year: parseInt(year), kw: parseInt(kw) });
    });
  });

  // Nach Jahr und KW sortieren
  allYearKw.sort((a, b) => a.year - b.year || a.kw - b.kw);

  // Anfangs-KW des ersten Jahres
  const firstYear = allYearKw[0].year;
  const firstKw = allYearKw.find(e => e.year === firstYear).kw;

  // Letzte KW des letzten Jahres
  const lastYear = allYearKw[allYearKw.length - 1].year;
  const lastKw = [...allYearKw].reverse().find(e => e.year === lastYear).kw;

  
  return this.createDatesArray({ firstYear, firstKw, lastYear, lastKw });
} 

createDatesArray({ firstYear, firstKw, lastYear, lastKw }){
 const timeArray = [];
  for (let year = firstYear; year <= lastYear; year++) {
    const maxKw = (year === lastYear) ? lastKw : getLastISOCalendarWeek(year);
    const minKw = (year === firstYear) ? firstKw : 1;

    for (let calenderweek = minKw; calenderweek <= maxKw; calenderweek++) {
      timeArray.push({ calenderweek, year });
    }
  }
  return timeArray;
}


}

const pdfGallery = new ArchivGallery;

export default pdfGallery