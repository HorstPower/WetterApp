import express from 'express';

import { getMainView } from '../controllers/sidebar.js';

import { 
  getWeatherFromDatabaseByYearAndWeek, getWeatherView, saveWeekToDatabaseById,
  getSliderDates, setSliderDates, getWeather 
} from '../controllers/weather.js';



const router = express.Router();

// MainArea
router.get('/', getMainView);


// WeatherArea
// Wetter/'' -> Wetteransicht
router.get('/Wetter/', getWeatherView);

// Frontend -> Fetch | API gibt die Daten für WeatherCard aus der Own Db raus 
router.get('/Wetter/archiv/:year/:week', getWeatherFromDatabaseByYearAndWeek);
router.get('/Wetter/archiv/slider', getSliderDates);
router.post('/Wetter/archiv/slider', setSliderDates);
// reload from APi
router.get('/Wetter/Api/:year/:kw', getWeather);
router.post('/Wetter/archiv', saveWeekToDatabaseById);
// save einzelnd



export default router;

