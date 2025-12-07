# Beschreibung der Datenbank

##### Die Datenbank hat aktuell folgende Tabellen :

```mermaid
flowchart TD
    Database[(Database)]
    weather@{ shape: docs, label: "weather"}
    date@{ shape: docs, label: "date"}
    Database --> weather
    Database --> date
```
---

##### die Spaltenbezeichner sehen wie folgt aus 


weather table: ( Mit Daten aus KW 33 )
id | weather_code | temp_max | temp_min | wind_max | rain_sum | snow_sum | created | updated
---|--------------|----------|----------|----------|----------|----------|---------|--------
2025330|    45    |   23     |   10.8   |   11.4   |     0    |   0  |1755249058564|1755249058564
2025331|    3     |   28.8   |   14.1   |   15.9   |     0    |   0  |1755249058564|1755249058564
2025332|    3     |   31.2   |   16.7   |   14.7   |     0    |   0  |1755249058564|1755249058564
2025333|    3     |   29.6   |   19     |   14.3   |     0    |   0  |1755249058564|1755249058564
2025334|    3     |   25.7   |   18.7   |   24.3   |     0    |   0  |1755249058564|1755249058564
2025335|    3     |   18.8   |   16     |   22     |     0    |   0  |1755249058564|1755249058564
2025336|    3     |   20.7   |   15.8   |   17.8   |     0    |   0  |1755249058564|1755249058564


date table: ( mit Daten aus der KW 33 )
id | calenderweek | year | weekday_id | weekday | date | created | update
---|--------------|------|------------|---------|------|---------|-------
2025330|    33    |   2025   |   1    | Montag      | 2025-08-10    |1755700704129|1755700704129
2025331|    33    |   2025   |   1    | Dienstag    | 2025-08-11    |1755700704130|1755700704130
2025332|    33    |   2025   |   1    | Mittwoch    | 2025-08-12    |1755700704130|1755700704130
2025333|    33    |   2025   |   1    | Donnerdstag | 2025-08-13    |1755700704130|1755700704130
2025334|    33    |   2025   |   1    | Freitag     | 2025-08-14    |1755700704130|1755700704130
2025335|    33    |   2025   |   1    | Samstag     | 2025-08-15    |1755700704130|1755700704130
2025336|    33    |   2025   |   1    | Sonntag     | 2025-08-16    |1755700704130|1755700704130

--- 
#### Alle funktionen im Überblick:

```javascript
class WeatherDatabase{}
  constructor() {}
  erstellt table weather und date wenn nicht vorhanden
  Stellt die Verbindung her zur Datei

  
function getTableEntryById(id, callback, tabelle = "weather") {}
  führt die Callback-function aus mit den gefundenen *rows* entsprechend der id
    callback(err, rows)

function insertWeather(newData, callback) {}
  fügt alle parameter in die Tabelle ein 
  "ToDO" schlägt fehl wenn diese Daten schon vorhanden sind. 
    callback(err, this.change);

function insertDate(newData, callback) {}
   same in Date
    callback(err, this.changes);

function updateWeatherToOwnById(id, updateData, callback) {}
   Aktualisier die Werte, schlägt nicht fehl wenn Daten schon vorhanden sind
    callback(err, this.changes); 
    // this.changes gibt die Anzahl der geänderten Zeilen zurück

function getCalenderWeekWeather({ Kw, Year }, callback) {}
   gibt alles zurück anhang von kw und year
    callback(err, rows);

function deleteById(id) {}
   löscht die Zeile mit der zutreffenden iD
  
```
--- Helperfunktionen ---

```javascript
function createWeatherTable() {}
  erstellt weather-table  ( if not Exist )

function createDateTable() {}
  erstellt date-table ( if not Exist )

function transferWeatherDateoldToNew() {}
  Übernimmt die Zeilen einer anderen Tabelle in die Neue, 
  kann für Backupzwecke noch genutzt werden.

function closeConnection(callback) {}
  schließt die Verbindung zur Datenbank und führt die Callback funtion aus
```

#### CRUD Funktionen
```mermaid
flowchart LR
  Speichern[Daten Speichern] ==>  proof1{Vorhanden ?} ==> id1[Create]
                                  proof1 ==> id3[Update]
  
  Laden[Wetter Laden] ==>  proof2{Vorhanden ?} ==> id2[Read] -->Ergebnis[leer / rows]
  
  Delete1[Löschen Wetter nach ID]
  Delete2[Löschen DAtum nach ID]

  Übernehmen[Daten aus der alten Tabelle laden] ==> Anpassen[Anpassen] ==> Neu[in aktuelle Tabelle schreiben]
```

