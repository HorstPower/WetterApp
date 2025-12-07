"use strict";
import weatherWidget from './MainWeather.js';


class MainReportOverview {
  constructor(){
    this.weatherWidget = new weatherWidget();
  }

  
}

const reportoverview = new MainReportOverview();
export default reportoverview;