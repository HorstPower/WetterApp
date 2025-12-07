import  CustomCursor  from "/js/CustomCursor.js";
import WeatherObserver from '/js/weatherObserver.js';
import { getISOCalendarWeekToDay, getLastISOCalendarWeek } from '/js/helperfunktion.js'

class TimelineSlider {
  constructor() {

    //DOM-Elemente
    this.timeline = document.getElementById("timeline-entries-container");
    this.sliderFieldHeight = this.timeline.getBoundingClientRect().height;

    this.sliderFlag = document.getElementById("slider-flag");

    this.plusButtonTop = document.getElementById("__timeline-plus--top");
    this.plusButtonBottom = document.getElementById("__timeline-plus--bottom");

    this.TimelineDatesArray = [];    //  = [[calenderweekToday-1, year],[calenderweekToday, year], [calenderweekToday+1, year]]
    this.sliderFlag.style.top = 50+"%";

    // für die sichtbaren Einträge im Slider
    this.visibleCount = 8;        // Anzahl sichtbare Einträge
    this.offsetTopPosition = 0
    this.gap = this.sliderFieldHeight / this.visibleCount;

    this.liHeight = 6 
    this.gapAndHeight = this.gap + this.liHeight ; // 6 ist die höhe eines <hr>-Elementes 
    this.placeholderTopEntry = this.gap
    this.limitTopPercent = 2;
    this.limitBottomPercent = 98;

    this.prevWeek = null;
    this.prevYear = null;
    this.week;
    this.year;


    // Triggerarea für Cursom Cursoer und wheelevents
    this.triggerArea = document.getElementById("trigger-area-mouse");
    // Custom Cursor
    const mouseAnker = document.getElementById("curser-positon");
    if (this.triggerArea && mouseAnker) {
      this.customCursor = new CustomCursor(mouseAnker, this.triggerArea);
    }
    if (this.sliderFlag && mouseAnker) {
      this.customCursor = new CustomCursor(mouseAnker, this.sliderFlag);
    }

    
    // Initialisieren
    document.addEventListener("DOMContentLoaded", () => this.init());

  }

  async init() {
    const nowDate = [getISOCalendarWeekToDay(new Date().getDate), new Date().getFullYear()];
    await this.getSliderDatesFromOwnDb();
    if(!this.proofOffsetDateInArray(nowDate)) {
      await this.setNewSliderDates(nowDate)
    }
    this.setSliderFlagOnPosition(nowDate);
    this.addEventListeners();
    
  }

// --- Events und Hilfsfunktion --- //
  addEventListeners() {
    const keyOffset = 6;

    let isDragging = false;
    let startY, startPositionSlider;

    // Tastatur
    const handleSliderKeyboardEvents = (keyboardEvent) => {

      switch (keyboardEvent.key) {
        case "ArrowUp":
          this.moveSliderLimited(-keyOffset)
          this.updateSliderKW();
          break;
        case "ArrowDown":
          this.moveSliderLimited(keyOffset)
          this.updateSliderKW();
          break;
      }
    }
    
    // Maus Drag
    const handleSliderMouseEvents = (mouseEvent) => {
      let sliderflagTopPosition = this.sliderFlag.getBoundingClientRect().top
      
      switch (mouseEvent.type) {
        case "mousedown":
          isDragging = true;
          startY = mouseEvent.clientY;
          startPositionSlider = sliderflagTopPosition
          break;
        case "mousemove":
          if (!isDragging) return;
          let newSliderTopPosition = startPositionSlider + (mouseEvent.clientY - startY);
          this.moveSliderLimited(null, newSliderTopPosition);
          this.updateSliderKW();
          break;
        case "mouseup":
          isDragging = false;
          this.updateSliderKW();
          break;
        case "wheel": 
          if (!isDragging) {
            let offset = -8 * (Math.abs(mouseEvent.wheelDeltaY) / mouseEvent.wheelDeltaY);
            this.moveSliderLimited(offset,null)
            this.updateSliderKW();
          }
      }
    };

    document.addEventListener("keydown", handleSliderKeyboardEvents);

    this.sliderFlag.addEventListener("mousedown", handleSliderMouseEvents);
    document.addEventListener("mousemove", handleSliderMouseEvents);
    document.addEventListener("mouseup", handleSliderMouseEvents);

    this.triggerArea.addEventListener("wheel", handleSliderMouseEvents);
    this.sliderFlag.addEventListener("wheel", handleSliderMouseEvents);

    this.plusButtonTop.addEventListener("click", async () => { 
      
      if ((parseInt(this.week-1)) < 1 ) {
        this.week = getLastISOCalendarWeek(this.year-1)
        this.year = this.year-1
      } else { this.week -= 1 }
      await this.setNewSliderDates(this.week,this.year)
      await this.getSliderDatesFromOwnDb()
      this.scrollUp(this.gapAndHeight)
    });
        
    this.plusButtonBottom.addEventListener("click", async () => {
      const weeksPerYear = getLastISOCalendarWeek(this.year)
      const nextWeek = parseInt(this.week) + 1;

      if (nextWeek > weeksPerYear) {
        this.week = 1;
        this.year = parseInt(this.year) + 1;
      } else { this.week = nextWeek }
      await this.setNewSliderDates(this.week,this.year);
      await this.getSliderDatesFromOwnDb();
      this.scrollDown(this.gapAndHeight)
    });
  }

  moveSliderLimited(keyOffset, newPosition){

    const timeline = this.timeline.getBoundingClientRect();
    const sliderFlag = this.sliderFlag.getBoundingClientRect();

    const nowSliderPosition = sliderFlag.top
    let newSliderPosition;

    if (keyOffset) { newSliderPosition = nowSliderPosition+keyOffset}
    if (newPosition) { newSliderPosition = newPosition }

     // Da nur die Oberkante verwendet wird, muss die höhe des SliderFlags ergänzt werden
    const diffSliderTopDownPercent = ( sliderFlag.height / timeline.height ) *100

    // Abstand vom SliderFlag zur Timeline
    let offsetTop = newSliderPosition - timeline.top;
    let percent = ( offsetTop / timeline.height) * 100;


    this.setNewClass("button-aktiv");   // nur löschen

    // Begrenzungen Oben und Unten, auslösen von den Buttons
    if(percent < this.limitTopPercent) {
      this.scrollUp(30);
      this.sliderFlag.style.top = this.limitTopPercent+ "%"

      if(this.proofOffsetDateInArray([--this.week,this.year])){
        this.setNewClass("button-aktiv", this.plusButtonTop);
      } else {
         this.setNewClass("button-aktiv");
      }
      return;
    }
    if(percent > this.limitBottomPercent - diffSliderTopDownPercent) {
      this.scrollDown(30);
      this.sliderFlag.style.top =  this.limitBottomPercent - diffSliderTopDownPercent+ "%" 

       if(this.proofOffsetDateInArray([++this.week,this.year])){
        this.setNewClass("button-aktiv", this.plusButtonBottom);
      } else {
         this.setNewClass("button-aktiv");
      }
      return;
    } 
    this.sliderFlag.style.top = percent + "%"
  }

  setNewClass(className, newElementPosition) {
    document.querySelectorAll("." + className).forEach((item) => {
      item.classList.remove(className);
    });

    if (newElementPosition) {
      newElementPosition.classList.add(className);
    }
  }

  proofOffsetDateInArray(offsetDate){
    //  this.TimelineDatesArray
    if(offsetDate[0]>getLastISOCalendarWeek(offsetDate[1])){
      offsetDate[0] = 1;
      offsetDate[1] = parseInt(offsetDate[1])+1;
    }
     const indexOffsetBigArray = this.TimelineDatesArray.findIndex(date => 
      date[0] == offsetDate[0] && date[1] == offsetDate[1]
    )
    if(indexOffsetBigArray== -1){
      return true
    }else {
      return false
    }
  }

  updateSliderKW() {
    // suche alle Einträge
    const timelineDates = document.querySelectorAll(".timeline-date");
    const closestToSlider = this.closestDate(timelineDates, this.getObjectVerticalMiddlePosition(this.sliderFlag));
    if (!closestToSlider) return;

    this.week = closestToSlider.children[1].textContent
    this.year = closestToSlider.children[2].textContent;

    this.sliderFlag.children[0].textContent = this.week;
    this.sliderFlag.children[1].textContent = this.year;

    this.setNewClass("kw_selected", closestToSlider);
    this.setNewClass("kw_beforeSelected", closestToSlider.previousElementSibling);
    this.setNewClass("kw_afterSelected", closestToSlider.nextElementSibling);

    if (this.week !== this.prevWeek || this.year !== this.prevYear) {
      WeatherObserver.notify( this.week, this.year );
      this.prevWeek = this.week;
      this.prevYear = this.year;
    }
  }

  closestDate(timelineDates, sliderMiddle) {
    let closest = null;
    let minDist = Infinity;

    for (let i = 0; i < timelineDates.length; i++) {
      const dateEl = timelineDates[i];
      const dateMiddle = this.getObjectVerticalMiddlePosition(dateEl);
      const dist = Math.abs(dateMiddle - sliderMiddle);
      if (dist < minDist) {
        minDist = dist;
        closest = dateEl;
      }
    }
    return closest;
  }

  getObjectVerticalMiddlePosition(HtmlObject) {
    const HtmlRect = HtmlObject.getBoundingClientRect();
    return HtmlRect.top + HtmlRect.height / 2;
  }

  setSliderFlagOnPosition([week, year]){
    const timelineIndex = this.TimelineDatesArray.findIndex(
      arr => arr[0] == week && arr[1] == year);
      if(timelineIndex === -1) return;

      let EntryPositionPx = this.placeholderTopEntry+this.liHeight/2 + ((timelineIndex)*this.gapAndHeight)
      let inPercent = EntryPositionPx / this.sliderFieldHeight  *100
      const middleSliderInPercent = this.sliderFlag.getBoundingClientRect().height/2 / this.sliderFieldHeight  *100

      if(timelineIndex < this.visibleCount-2) {
        this.offsetTopPosition = 0
        this.createOrRefreshHtml(this.TimelineDatesArray);
        this.sliderFlag.style.top = (inPercent - middleSliderInPercent) +"%"
        
      } else if (timelineIndex >= this.visibleCount-2) {
        const count = timelineIndex - this.visibleCount+3
        this.offsetTopPosition = - (count)*this.gapAndHeight;
        this.createOrRefreshHtml(this.TimelineDatesArray);
        EntryPositionPx = this.placeholderTopEntry+this.liHeight/2 + ((timelineIndex-count)*this.gapAndHeight)
        inPercent = EntryPositionPx / this.sliderFieldHeight  *100
        this.sliderFlag.style.top = (inPercent - middleSliderInPercent) +"%"
      }

      this.updateSliderKW();
  }



  // -- HTML erstellen oder aktualisieren -- //
  // --------------------------------------- //

  createOrRefreshHtml(timelineDates){
    // Altes suchen und löschen
    document.querySelectorAll(".timeline-date").forEach((item) => item.remove());

    
    for (let i = 0; i <  timelineDates.length; i++) {
      let li = document.createElement("li");
      li.className = "timeline-date";
      li.style.top = (this.placeholderTopEntry + this.offsetTopPosition +i*this.gapAndHeight) + "px";

      let hr = document.createElement("hr");
      let week = document.createElement("span");
      week.textContent = timelineDates[i][0];
      let jear = document.createElement("span");
      jear.textContent = timelineDates[i][1];
      li.appendChild(hr);
      li.appendChild(week);
      li.appendChild(jear);
      this.timeline.insertBefore(li, this.slider);
    }
  }

  // -- Scrollen -- //
  // -------------- //

  // Scrollen nach oben
  scrollUp(scrollOffset) {
    // Abstand zum Rand 
    if (this.offsetTopPosition < 0) {
      this.offsetTopPosition += scrollOffset;
      if (this.offsetTopPosition > 0) this.offsetTopPosition = 0;
      this.createOrRefreshHtml(this.TimelineDatesArray);
      this.updateSliderKW();
    } else {
      this.offsetTopPosition = 0;
    }
  }

  // Scrollen nach unten
  scrollDown(scrollOffset) {
    const totalHeight = this.TimelineDatesArray.length * this.gapAndHeight;
    const maxOffset = this.timeline.offsetHeight - totalHeight- (this.placeholderTopEntry);

    if (this.offsetTopPosition > maxOffset) {
      this.offsetTopPosition -= scrollOffset;
      if (this.offsetTopPosition < maxOffset) this.offsetTopPosition = maxOffset;
      this.createOrRefreshHtml(this.TimelineDatesArray);
      this.updateSliderKW();
    }
  }


// --- API Handling --- //
// -------------------- //

// Get | Alle Datumeseinträge
  async getSliderDatesFromOwnDb(){
    try {
      const response = await fetch(`Wetter/archiv/slider`);
      const sliderDates = await response.json();
      this.TimelineDatesArray = sliderDates.map(object => [ object.calenderweek, object.year ])
      this.createOrRefreshHtml(this.TimelineDatesArray);
      return this.TimelineDatesArray;
    } catch (err) {
      console.log("fehler ziehen der Sliderdaten: "+err);
      return[];
    }
  }

// Post | Neue Wochen erstellen
  async setNewSliderDates(week, year) {
    try {
      const response = await fetch(`Wetter/archiv/slider`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ week: week, year: year })
    });
    await response.json();
    await this.getSliderDatesFromOwnDb();
    } catch (err) {
      console.log("Fehler beim erstellen eines neuen Datums-Eintrag. "+err);
    }
  }
}

// sich selbst erstellen und exporten
const weatherKalenderSlider = new TimelineSlider();
export default weatherKalenderSlider;

