"use strict";

import WeatherObserver from '/js/weatherObserver.js';
import { getISOCalendarWeekToDay } from '/js/helperfunktion.js'
import { setId } from '/js/helperfunktion.js'
import weatherKalenderSlider from '/js/TimelineSlider.js'


class MainWeather {

  constructor() {
    // Symbole laden
    this.witterungArray = [
      "../img/weather/Sonne_mini.png",
      "../img/weather/Bewoelkt_mini.png",
      "../img/weather/regen_mini.png",
      "../img/weather/Schnee_mini.png",
      "../img/weather/404_mini.png",
    ];

    this.windArray = [
      "../img/weather/Still_mini.png",
      "../img/weather/windig_mini.png",
      "../img/weather/Sturm_mini.png",
    ];

    this.calenderweek;
    this.year;

    // Anker der HTML-Seite setzen
    this.weatherAnker = document.getElementById("weather-widget");
    this.dateAnker = document.getElementById("weekday-date");

    // Buttons
    this.weatherRefreshBtn = document.getElementById("refresh-currentWeek");
    this.weatherSaveBtn = document.getElementById("save-thisWeek");

    // Refresh
    this.weatherRefreshBtn.addEventListener("mouseover", ()=>{
      this.weatherRefreshBtn.children[1].style.display = 'flex';
    })
    this.weatherRefreshBtn.addEventListener("mouseleave", ()=>{
      this.weatherRefreshBtn.children[1].style.display = 'none';
    })
    this.weatherRefreshBtn.addEventListener("click", ()=>{
      this.reloadWeatherFromApiToOwnDatabase( new Date().getFullYear(), getISOCalendarWeekToDay());
      weatherKalenderSlider.setSliderFlagOnPosition([getISOCalendarWeekToDay(), new Date().getFullYear()])
    })

    // save
    this.weatherSaveBtn.addEventListener("click", ()=>{
      this.saveWeatherToOwnDatabase(this.year, this.calenderweek);
      this.weatherSaveBtn.children[1].style.display = 'flex';
      setTimeout(()=>{
        this.weatherSaveBtn.children[1].style.display = 'none';
      }, 800);
    })

  
    this.wochenWetter=[{
      // Tag witterung tempMin tempMax windSpeed
    }];

    this.wochenDates=[{
      // einzel datum
    }]

    // mainWeather beim Observer anmelden und die funktion updateWeather übergeben,
    // damit hier die funktionen aufgerufen werden bei veränderungen im Observer
    WeatherObserver.subscribe(this.getWeekandYearFromObserver.bind(this));
    WeatherObserver.subscribe(this.getWeatherFromOwnDb.bind(this));
    

    // init
    this.init()
  }

  init(){
    this.calenderweek = getISOCalendarWeekToDay();
    this.year = new Date().getFullYear();

    this.getWeatherFromOwnDb(this.calenderweek, this.year);
  }

// Observerfunktion //
// ---------------- //

getWeekandYearFromObserver(week, year){
  this.calenderweek = week;
  this.year = year;
}



// --- HTML erstellen ---- //
// ----------------------- //

  // Erzeugt 7*Daycard und fügt diese im weather-widget-Div ein
  weatherWidget_erzeugen(isEmpty) {
    // alles alte vorher löschen
    this.weatherAnker.innerHTML = '';
    this.dateAnker.innerHTML = '';

    // normales WeatherWidget erstellen
    if(!isEmpty) {
      for (let i = 0; i < this.wochenWetter.length; i++) {
        let daycard = this.html_dayCardErzeugen( this.wochenDates[i], this.wochenWetter[i] );
        this.weatherAnker.appendChild(daycard);
      }
    }

    // leeres WeatherWidget erstellen
    if(isEmpty){
      for (let i = 0; i < 7; i++){
        let daycard = this.html_dayCardErzeugen(this.wochenDates[i], {});
        this.weatherAnker.appendChild(daycard);
      }
    }
  }

  // DayCard_erzeugen
  html_dayCardErzeugen( datesdaten, { witterung=4, tempMin=0, tempMax=0, windSpeedMax=0 } ) {
    
    // Date
    let dateDaycard = document.createElement("div");
    let dateText = document.createElement("h3");
    const [year, month, day] = datesdaten.date.split("-");
    dateText.textContent = `${day}.${month}`;

    dateDaycard.appendChild(dateText);
    this.dateAnker.appendChild(dateDaycard);

    // Gesamt CardElement
    let daycard = document.createElement("div");
    daycard.id = datesdaten.weekday;

    // Überschrift
    let wochentagText = document.createElement("h2");
    wochentagText.textContent = datesdaten.weekday;
    daycard.appendChild(wochentagText);

    // Witterungssymbol
    let weatherSymbol = document.createElement("img");
    weatherSymbol.setAttribute("draggable", "false");
    weatherSymbol.src = this.witterungArray[witterung];
    weatherSymbol.className = "WetterIcon";
    weatherSymbol.alt = "Wettersymbol";
    weatherSymbol.addEventListener("click", (event) => {
        event.target.src = this.witterungArray[witterung = witterung >= 4 ? 0 : ++witterung]
      });
    daycard.appendChild(weatherSymbol);

    // Temperaturen Min / Max
    let temperature = document.createElement("div");
    temperature.className = "temperaturContainer";
      let inputTempMin = document.createElement("input");
      inputTempMin.type = "text";
      inputTempMin.className = this.TemperaturenEinfaerben(tempMin);
      inputTempMin.name = "tempMin"
      inputTempMin.value = tempMin;
      inputTempMin.addEventListener("input", (event) => {
        event.target.className = this.TemperaturenEinfaerben(event.target.value);
      });
      temperature.appendChild(inputTempMin);

      let hr = document.createElement("hr");
      temperature.appendChild(hr);

      let inputTempMax = document.createElement("input");
      inputTempMax.type = "text";
      inputTempMax.className = this.TemperaturenEinfaerben(tempMax);
      inputTempMax.name = "tempMax"
      inputTempMax.value = tempMax;
      inputTempMax.addEventListener("input", (event) => {
        event.target.className = this.TemperaturenEinfaerben(event.target.value);
      });
      temperature.appendChild(inputTempMax);
    daycard.appendChild(temperature);

    // Wind
    let wind = document.createElement("div");
    wind.className = "Wind";

      let windSymbol = document.createElement("img");
      windSymbol.setAttribute("draggable", "false");
      windSymbol.src = this.windArray[this.changeWeatherWindSymbol(windSpeedMax)];
      windSymbol.alt = "Windhose";
      wind.appendChild(windSymbol);

      let windSpeed = document.createElement("input");
      windSpeed.type = "text";
      windSpeed.className = this.WindZahlEinfarben(this.changeWeatherWindSymbol(windSpeedMax));
      windSpeed.name = "windSpeedMax"
      windSpeed.value = windSpeedMax;
      windSpeed.addEventListener("input", (event) => {
        event.target.className = this.WindZahlEinfarben(this.changeWeatherWindSymbol(event.target.value));
        event.target.previousSibling.src = this.windArray[this.changeWeatherWindSymbol(event.target.value)]
      });
      wind.appendChild(windSpeed);

      let unit = document.createElement("p");
      unit.textContent = "km/h";
      wind.appendChild(unit);

    daycard.appendChild(wind);

    return daycard;
  }


// --- Konvertierungen --- //
// ----------------------- //


// --- HTML <-> Daten  --- //
  convertWeatherDbToView(datesdaten, wetterdaten){
    this.wochenDates = datesdaten;
    if(wetterdaten.length===0) return this.weatherWidget_erzeugen(true);
      
    for (let i = 0; i < wetterdaten.length; i++) {
        this.wochenWetter[i]= 
        {
          witterung: this.weatherCodeChangeFromApiToOwn(wetterdaten[i].weather_code),
          tempMin: Math.round(wetterdaten[i].temp_min),
          tempMax: Math.round(wetterdaten[i].temp_max),
          windSpeedMax: Math.round(wetterdaten[i].wind_max),
        };
      }
      this.weatherWidget_erzeugen(false);
  }

  // Nur geeignet wenn alles Abgefragt werden soll. ( ganze Woche )
  convertViewToWeatherDate(){
    const weatherWidget = document.getElementById("weather-widget");
    const weatherWeek= [{}]
    for (let i = 0; i < 7; i++) {
      const IconAnalyse = this.symbolIconConvertToWeatherCode(weatherWidget.childNodes[i].childNodes[1].src);
      weatherWeek[i]= 
      {
        weekday_id: i,
        witterung: this.weatherCodeChangeFromOwnToApi(IconAnalyse),
        tempMin: weatherWidget.childNodes[i].childNodes[2].childNodes[0].value,
        tempMax: weatherWidget.childNodes[i].childNodes[2].childNodes[2].value,
        windSpeedMax: weatherWidget.childNodes[i].childNodes[3].childNodes[1].value,
        rain_sum: IconAnalyse == 2 ? 10 : 0,
        snow_sum: IconAnalyse == 3 ? 10 : 0,
      };
    }
    return weatherWeek;
  }

  // konvertiert den witterungsindex in den eigenen index, weil die möglichkeiten sich stark unterscheiden
  weatherCodeChangeFromApiToOwn(weather_code) {
    // Own Code 0=Sun , 1=cloudy , 2=rain , 3=snow
    // Api https://open-meteo.com/en/docs
    switch (weather_code) {
      case 0:case 1:case 2:
        return 0;
      case 3:case 45:case 48:case 80:
        return 1;
      case 51:case 53:case 55:case 56:case 57:case 61:case 63:case 65:case 66:case 67:case 81:case 82:
        return 2;
      case 71:case 73:case 75:case 77:case 85:case 86:
        return 3;
      case 404:
        return 4;
      default:
        return 2;
    }
  }

  weatherCodeChangeFromOwnToApi(weather_code){
    switch (weather_code) {
      case 0: 
        return 1;
      case 1: 
        return 45;
      case 2: 
        return 57;
      case 3: 
        return 75;
      default:
        return 404;
    }
  }

  symbolIconConvertToWeatherCode(imgUrl){
    const lastEntry = imgUrl.split('/').pop();
    const searchString = "../img/weather/"+lastEntry;
    return this.witterungArray.indexOf(searchString);
  }


  // Wind -> Symbol
  // Ab 12,5 m/s || 6 || 45km/h keine Hubarbeitsbühnen mehr
  changeWeatherWindSymbol(windSpeed){
    let SymbolId;
    if (windSpeed <= 11) SymbolId = 0
    else if(windSpeed > 11 && windSpeed <= 45) SymbolId = 1
    else SymbolId = 2;
    return SymbolId;
  }

  // --- Farbgestaltung der Zahlen --- //
  //  Temperatur //
  TemperaturenEinfaerben(Zahl) {
    let className;
    if      (Zahl < 5)  className = "kalt";
    else if (Zahl > 22) className = "warm";
    else                className = "normal";
    return className;
  }
  // Windzahlen
  WindZahlEinfarben(Zahl) {
    let className;
    if      (Zahl === 0)  className = "low";
    else if (Zahl === 1)  className = "middle";
    else                  className = "storm";
    return className;
  }


// --- API handling --- //
// -------------------- //

// Get | ganze woche 
getWeatherFromOwnDb(week, year){
  fetch(`/Wetter/archiv/${year}/${week}`)
  .then((response) => response.json())
  .then(wetterdaten => {
    this.convertWeatherDbToView(wetterdaten.dates, wetterdaten.weather);
  })
  .catch((err) => console.log("fehler beim Laden der weather|dates daten vom server:"+err))
}


// Post um das ganze WeatherCardBlatt zu speichern 
  saveWeatherToOwnDatabase(year, calenderweek){

    const weatherWeek = this.convertViewToWeatherDate();
    let updateData = [{}]

    weatherWeek.forEach((weatherDay, i) => {
      updateData[i]= {
        id: setId(calenderweek,year,i),
        weather_code: parseInt(weatherDay.witterung),
        temp_max: parseInt(weatherDay.tempMax),
        temp_min: parseInt(weatherDay.tempMin),
        wind_max: parseInt(weatherDay.windSpeedMax),
        rain_sum: parseInt(weatherDay.rain_sum),
        snow_sum: parseInt(weatherDay.snow_sum),
        created: Date.now(),
        updated: Date.now()
      }
    });
    fetch(`/Wetter/archiv/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        year,
        calenderweek,
        updateData
      })
    })
    .catch((err) => console.log("Fehler beim Speichern der Wetterdaten."+err))
  }

  reloadWeatherFromApiToOwnDatabase(year, calenderweek) {
    fetch(`/Wetter/Api/${year}/${calenderweek}`)
      .then((response) => {return response.json()})
      .then((wetterdaten) => {
        this.convertWeatherDbToView(wetterdaten.dates, wetterdaten.weather);
      })
      .catch(() => {
        this.weatherWidget_erzeugen(true);
      });
  }
}

const wetterObjekt = new MainWeather();
export default wetterObjekt;