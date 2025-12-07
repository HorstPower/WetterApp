import express from 'express';

// import sidebarRoutes from './routes/sidebar.js';
import router from './routes/routen.js';

// Neue Instanz
const server = express();
const HTTP_PORT = 8000;

// hier wäre app.use(helmet());

// Template Engine einstellen ( Server konfigurieren )
server.set('view engine', 'ejs');
server.set('views', './views');


// middelware , public machen 
server.use(express.static("public"));

// keine Ahnung was es tut
server.use(express.json());

// Routes
server.use('/', router);


// 404
server.use((req, res, next) => {
  res.status(404).render("404");
});


// WebServer an Port 8000
server.listen(HTTP_PORT, () => {
  console.log("Server läuft unter ", HTTP_PORT);
})