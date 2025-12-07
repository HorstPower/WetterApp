###### Routen und deren Funktionern

```mermaid
flowchart LR
  idRoot[ <span style="color:Orange"> / </span> ]

  subgraph sRoutes[routes/routen.js]
    direction TB
      getMainView[<span style="color:Orange"> / </span>]
      weatherRoot[<span style="color:Orange"> /Wetter </span>]
      Archiv[<span style="color:Orange"> /Archiv </span>]
  end

  idRoot --> getMainView
  idRoot --> weatherRoot
  idRoot --> Archiv
  getMainView --> sidebarController
  
  sidebarController[<span style="color:darkgray"> ./controllers/sidebar.js <span> 
                    <span style="color:white"> getMainView#40;#41; </span> ]
  

  subgraph wRoutes[routes/Weather]
    direction TBs
      weatherall[<span style="color:Orange"> / </span>]
      weathergegtWeek[<span style="color:Orange"> /archiv/:year/:week </span>]
      weatherput[<span style="color:Orange"> /archiv </span>]
      weatherget[<span style="color:Orange"> /abfragen/:kw/:year </span>]
      weatherKalender[<span style="color:Orange"> /Kalenderwoche </span>]

      weatherRoot -- get --> weatherall
      weatherRoot -- get --> weathergegtWeek
      weatherRoot -- put --> weatherput
      weatherRoot -- get --> weatherget
      weatherRoot -- post --> weatherKalender
  end

    subgraph aRoutes[routes/Archiv]
    direction TBs
      ArchivMain[<span style="color:Orange"> / </span>]
      Archivslider[<span style="color:Orange"> /slider </span>]
      Archivreports[<span style="color:Orange"> /reports </span>]
      Archivupload[<span style="color:Orange"> /upload </span>]

      Archiv -- get --> ArchivMain
      Archiv -- get --> Archivslider
      Archiv -- get --> Archivreports
      Archiv -- post --> Archivupload
  end

getWeatherView[<span style="color:darkgray"> ../controllers/weather.js <span> 
<span style="color:white"> getWeatherView#40;#41; </span> ]

getWeatherFromDatabaseById[<span style="color:darkgray"> ../controllers/weather.js <span> 
<span style="color:white"> getWeatherFromDatabaseById#40;#41; </span> ]

saveWeekToDatabaseOnlyWith[<span style="color:darkgray"> ../controllers/weather.js <span> 
<span style="color:white"> saveWeekToDatabaseOnlyWith#40;#41; </span> ]

getWeather[<span style="color:darkgray"> ../controllers/weather.js <span> 
<span style="color:white"> getWeather#40;#41; </span> ]

getWeatherFromSlider[<span style="color:darkgray"> ../controllers/weather.js <span> 
<span style="color:white"> getWeatherFromSlider#40;#41; </span> ]

weatherall  --> getWeatherView
weathergegtWeek --> getWeatherFromDatabaseById
weatherput --> saveWeekToDatabaseOnlyWith
weatherget --> getWeather
weatherKalender  --> getWeatherFromSlider

```

