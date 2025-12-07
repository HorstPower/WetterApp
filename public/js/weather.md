# Beschreibung der Weatherklasse im Frontend

##### ./public/js/Mainweather.js

```mermaid


classDiagram
namespace Frontend {
  class weather_client{
    -witterungsarray : String
    -windArray : String
    -calenderweek: Int
    -year: Int
    +weatherSave() : Event
    +weatherreload() : Event
    +weatherObserver() : year,week, getWeatherFromOwnDb()
    +weatherWidget_erzeugen() : html_dayCardErzeugen()
    +html_dayCardErzeugen() : Html
    +convertWeatherDbToView(Datum : ObjectArray, Weather : ObjectDatum) : weatherWidget_erzeugen()
    +convertViewToWeatherDate() : weatherWeek : ObjectArray
    +weatherCodeChangeFromApiToOwn(weather_code) : Int
    +weatherCodeChangeFromOwnToApi(weather_code) : Int
    +symbolIconConvertToWeatherCode(imgUrl) : String
    +changeWeatherWindSymbol(windSpeed) : Int
    +TemperaturenEinfaerben(Zahl) : CssClass
    +WindZahlEinfarben(Zahl) : CssClass
    +getWeatherFromOwnDb(week, year) : Get : /Wetter/archiv/year/week, convertWeatherDbToView()
    +saveWeatherToOwnDatabase(year, week) : Post : /Wetter/archiv/
    +reloadWeatherFromApiToOwnDatabase(year,week) : Get : /Wetter/Api/year/week, this.convertWeatherDbToView(), weatherWidget_erzeugen(true)
  }
}
```