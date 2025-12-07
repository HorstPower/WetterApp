class WeatherObserver {
  constructor() {
    this.subscribers = [];
  }

  subscribe(fn) {
    this.subscribers.push(fn);
  }

  // Aktualisiert die year:xx und calenderweek:xx 
  notify(week, year) {
     this.subscribers.forEach(fn => fn(week, year));
  }
}

const weatherObserver = new WeatherObserver();
export default weatherObserver;

