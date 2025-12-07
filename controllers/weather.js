"use strict";
import WeatherDatabase from '../models/WeatherDatabase.js';

import { getWeekStartandEnd } from './dateFunction.js'

// Verbindung zur Datenbank
const weatherDb = new WeatherDatabase();

// Wetteransicht
export function getWeatherView(req, res) {
  res.render("weather");
}

// GET | Wetter aus der eigenen Datenbank abrufen [ Year / Kw ]
export function getWeatherFromDatabaseByYearAndWeek(req, res){
  const data= weatherDb.getCalenderWeekWeather(req.params.year, req.params.week);
  res.status(200).json(data);
}

//  GET | Datums abfrage für den Slider
export function getSliderDates(req, res){
  try {
    const rows = weatherDb.getAllTimesForSlider();
    res.status(200).json(rows);
  } catch (err) {
    console.log("Fehler beim laden der Slider-Daten: ", err);
    res.status(500).json({ success: false, error: err.message })
  }
}

export function setSliderDates(req,res){
  try {
    weatherDb.insertDateWeek(req.body.week, req.body.year)
    res.json({ success: true });
  } catch (err) {
    console.log("Fehler beim Seten der Slider-Daten: ", err);
    res.status(500).json({ success: false, error: err.message })
  }

}

// Route = '/abfragen/:kw/:year'
// Api abfragen zum Wetter von Meteo.com
export function getWeather(req, res) {
  const kw = req.params.kw;
  const year = req.params.year;

  const { start: startDatum, end: endDatum } = getWeekStartandEnd();

  // Nordenham
  const latitude = 53.4861;
  const longitude = 8.48093;


// Wetterdaten abrufen ( open-meteo.com )
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,rain_sum,snowfall_sum&timezone=Europe%2FBerlin&start_date=${startDatum}&end_date=${endDatum}` ;
    
  fetch(url)
    .then(response => response.json())
    .then(responseJSON => {
      const ownDataFormat = convertApiWeatherToOwnWeatherFormat(responseJSON, {kw, year});
      weatherDb.insertWeatherWeek(ownDataFormat);
      res.json(weatherDb.getCalenderWeekWeather(year, kw))

    })
    .catch(error => {
      console.log(error);
      res.status(500).send('Fehler bei abrufen der Wetterdaten');
    })
};

// hier wird gespeichert ( ganze Woche )
// In weather.js
export function saveWeekToDatabaseById(req, res, next){

  const updateData = req.body.updateData;
  const ids= []
  
  try {
    for ( let i = 0; i< updateData.length; i++) {
      ids.push(updateData[i].id)
    }
    // ganze Woche einspeichern created und updatet werden automatisch mit aktualisiert
    weatherDb.insertWeatherWeek(updateData)
    res.status(200).json({ success: true });

  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

// --- Helper ---//
function convertApiWeatherToOwnWeatherFormat(apiObjektArray, {kw, year}) {
  if(!apiObjektArray) return; 

  const daily=[{}]

  for (let i = 0; i < apiObjektArray.daily.time.length; i++) {
    // Jahr + KalenderWoche + 0-6
    const id = [ year ,kw, i ]

    daily[i] = {
      id: parseInt(id.join("")),
      weather_code: apiObjektArray.daily.weather_code ? apiObjektArray.daily.weather_code[i] : null,
      temp_max: apiObjektArray.daily.temperature_2m_max ? apiObjektArray.daily.temperature_2m_max[i] : null,
      temp_min: apiObjektArray.daily.temperature_2m_min ? apiObjektArray.daily.temperature_2m_min[i] : null,
      wind_max: apiObjektArray.daily.wind_speed_10m_max ? apiObjektArray.daily.wind_speed_10m_max[i] : null,
      rain_sum: apiObjektArray.daily.rain_sum ? apiObjektArray.daily.rain_sum[i] : null,
      snow_sum: apiObjektArray.daily.snowfall_sum ? apiObjektArray.daily.snowfall_sum[i] : null,
      created: Date.now(), 
      updated: Date.now()
    };
  }
  return daily
}

// Datenbankverbindung nach strg + C schließen
process.on('SIGINT', () => {
  weatherDb.closeConnection();
  console.log("Datenbankverbindung wurde geschlossen");
  process.exit(0);
});