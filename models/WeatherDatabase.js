import Database from 'better-sqlite3';

import { getDateStringFromYearWeekDay } from "../controllers/dateFunction.js"

export default class WeatherDatabase {

  constructor() {
    // Erstelle neue Datenbank "weather_date.db"
    this.db = new Database("./data/weather_date_betterSql.db")
      this.createWeatherTable();
      this.createDateTable();
      this.createWeekday();
      console.log("Connected to the weather_date_betterSql");
  }

  getAllTimesForSlider() {
    return this.db.prepare(`SELECT calenderweek, year FROM date GROUP BY calenderweek, year ORDER BY id ASC`).all()
  }

  // Mehrere Wetterdaten gleichzeitig einfügen
  insertWeatherWeek(newWeatherWeek) {
    if(!newWeatherWeek.length) return;

    // Erzeuge die VALUES-Blöcke: (?,?,?,?,?,?,?,?,?), ...
    const weekWeatherQuery = newWeatherWeek.map(() => '( ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ');
    const sqlweather = `
        INSERT OR REPLACE INTO weather ( id, weather_code, temp_max, temp_min, wind_max, rain_sum, snow_sum, created, updated 
        ) VALUES ${weekWeatherQuery}`;

      const weatherArray = []
      for (let i=0; i < newWeatherWeek.length; i++) {
        weatherArray.push(
          newWeatherWeek[i].id, newWeatherWeek[i].weather_code, newWeatherWeek[i].temp_max, newWeatherWeek[i].temp_min, 
          newWeatherWeek[i].wind_max, newWeatherWeek[i].rain_sum, newWeatherWeek[i].snow_sum, 
          newWeatherWeek[i].created, newWeatherWeek[i].updated
        )
      }
      this.db.prepare(sqlweather).run(...weatherArray);
    }

  // Datumswoche einfügen
  insertDateWeek(week, year) {
    if (!year || !week) return;

      const day = [];
      for (let i = 0; i < 7; i++) {
        if(week<10) {
          day.push([
          Number(`${year}0${week}${i}`), week, year, i, getDateStringFromYearWeekDay(year, week, i)
          ]);
        } else {
          day.push([
          Number(`${year}${week}${i}`),week, year, i, getDateStringFromYearWeekDay(year, week, i)
          ]);
        }
      }

      const weekDateQuery = day.map(() => '( ?, ?, ?, ?, ?)').join(', ');
      const sqldate = `
        INSERT OR REPLACE INTO date ( id, calenderweek, year, weekday_id, date
        ) VALUES ${weekDateQuery}`;

      const params = day.flat();
      this.db.prepare(sqldate).run(...params);
    }

    // gibt die Tagesdatum der Woche zurück
    getWeekDates(year, calenderweek) {
      if (!year || !calenderweek) return;

      const sqlWeekDates = `
          SELECT date.date FROM date WHERE date.id IN (?,?,?,?,?,?,?) 
          ORDER BY date.id ASC`

      const queryIds =[]
      for(let i =0; i<7; i++) {
        if(calenderweek<10) {
          queryIds.push(year+"0"+calenderweek+""+i);
        } else {
          queryIds.push(year+""+calenderweek+""+i);
        }
      }
      return this.db.prepare(sqlWeekDates).run(...queryIds)
    }
  
  // Alle mit der iD 20xx3x(0-6)
  getCalenderWeekWeather(year, calenderweek) {

    // Alle Ids zusammenstellen
    const queryIds =[]
    for(let i =0; i<7; i++) {
      queryIds.push(year+""+calenderweek+""+i);
    }

    // für eine InnerJoin von | Date | Weather | weekday | Abfrage 
    const sqldateWeekdayWeather = `
      SELECT * FROM weather WHERE id IN (?,?,?,?,?,?,?) 
      ORDER BY id ASC`;

    const sqlForEmptyWeather = `
      SELECT date.id, date.date, weekday.weekday
      FROM date
      INNER JOIN weekday ON date.weekday_id = weekday.id
      WHERE date.id IN (?,?,?,?,?,?,?) 
      ORDER BY date.id ASC`

    let weather = this.db.prepare(sqldateWeekdayWeather).all(...queryIds);
    let dates = this.db.prepare(sqlForEmptyWeather).all(...queryIds);

    return {dates, weather}
  }

  deleteRowById(id) {
    const deleteById = `DELETE FROM weather WHERE id = ?`
    this.db.prepare(deleteById).run(id);
  }

  deleteRowsByIds(idsArray) {
    const questens = idsArray.map(()=> '?').join(", ");
    const deleteWeatherById = this.db.prepare(`DELETE FROM weather WHERE id IN (${questens})`);
    const deleteDateById = this.db.prepare(`DELETE FROM date WHERE id IN (${questens})`);

    deleteWeatherById.run(...idsArray);
    deleteDateById.run(...idsArray);
  }

// --------------- Helper funktionen ------------------- //

  // Tabelle anlegen für Wetter
  createWeatherTable() {
    const sql =
      `CREATE TABLE IF NOT EXISTS weather (
      id INTEGER UNIQUE PRIMARY KEY,
      weather_code INTEGER NOT NULL,
      temp_max INTEGER NOT NULL,
      temp_min INTEGER NOT NULL,
      wind_max INTEGER NOT NULL,
      rain_sum INTEGER NOT NULL,
      snow_sum INTEGER NOT NULL,
      created INTEGER,
      updated INTEGER
    )`;
    this.db.prepare(sql).run();
  }

  // Tabelle anlegen für Datum
  createDateTable() {
    const sql =
      `CREATE TABLE IF NOT EXISTS date (
      id INTEGER UNIQUE PRIMARY KEY,
      calenderweek INTEGER NOT NULL,
      year INTEGER NOT NULL,
      weekday_id INTEGER NOT NULL,
      date TEXT NOT NULL
      )`;
    this.db.prepare(sql).run();
  }

  createWeekday() {
    const sql = 
     `CREATE TABLE IF NOT EXISTS weekday (
      id INTEGER UNIQUE PRIMARY KEY,
      weekday TEXT NOT NULL  
      )`;
      this.db.prepare(sql).run();

    const sqlDays = `INSERT OR IGNORE INTO weekday ( id, weekday ) VALUES (?, ?)`
    const weekDay = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

    const insert = this.db.prepare(sqlDays);
    for (let i=0; i<7; i++) {
      insert.run(i, weekDay[i]);
    }
  }

  // für später noch sinnvoll
  transferWeatherDateoldToNew(){
    this.dbold = new Database("./data/weather_date_Backup.db");
    const rowsWeather = this.dbold.prepare('SELECT * FROM weather').all();
    const rowsDate = this.dbold.prepare('SELECT id, calenderweek, year, weekday_id, date, created, updated FROM date').all();

    const insertWeather = this.db.prepare(`
      INSERT INTO weather (id, weather_code, temp_max, temp_min, wind_max, rain_sum, snow_sum, created, updated)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertDate = this.db.prepare(`
      INSERT INTO date (id, calenderweek, year, weekday_id, date)
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertW = this.db.transaction((rowsWeather) => {
      for (const row of rowsWeather) {
        insertWeather.run(
          row.id, row.weather_code, row.temp_max, row.temp_min,
          row.wind_max, row.rain_sum, row.snow_sum, row.created, row.updated
        );
      }
    });

    const insertD = this.db.transaction((rowsDate) => {
      for (const row of rowsDate) {
        insertDate.run(
          row.id, row.calenderweek, row.year, row.weekday_id,
          row.date
        );
      }
    });

    insertW(rowsWeather);
    insertD(rowsDate);
  }

  closeConnection() {
    this.db.close()
  }
}


