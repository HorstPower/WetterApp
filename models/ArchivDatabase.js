import Database from 'better-sqlite3';


export default class ArchivDatabase {

  constructor() {
    // Erstelle neue Datenbank "archiv_entries_betterSql"
    this.db = new Database("./data/archiv_entries_betterSql.db")
      this.createArchivTable()
      console.log("Connected to the archiv_entries_betterSql");
  }


  uploadData(req, res, next) {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'Keine Dateien hochgeladen' });
  }
  // Metadaten aus Dateinamen extrahieren oder aus req.body holen
  const uploads = req.files.map(file => {
    const parts = file.originalname.split('_');
    const projektName = parts[0];
    const jahr = 2000 + parseInt(parts[1]);
    const kw = parseInt(parts[2].split('KW')[1].split('.')[0]);
    
    return {
      projektName,
      jahr,
      kw,
      dateiPfad: `/data/Bautagebücher/${file.filename}`,
      dateiName: file.originalname,
      dateiGroesse: file.size,
      mimeType: file.mimetype,
      hochgeladenVon: req.body.benutzer || 'System',
      beschreibung: req.body.beschreibung || null,
      tags: req.body.tags || null
    };
  });

   // In Datenbank speichern
  const stmt = db.prepare(`
    INSERT INTO bautagebuecher 
    (projekt_name, jahr, kalenderwoche, datei_pfad, datei_name, datei_groesse, mime_type, hochgeladen_von, beschreibung, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  uploads.forEach(upload => {
    stmt.run(
      upload.projektName,
      upload.jahr,
      upload.kw,
      upload.dateiPfad,
      upload.dateiName,
      upload.dateiGroesse,
      upload.mimeType,
      upload.hochgeladenVon,
      upload.beschreibung,
      upload.tags
    );
  });
  
  stmt.finalize();
  
  res.json({
    success: true,
    message: `${req.files.length} PDF(s) erfolgreich hochgeladen`,
    files: uploads
  });
}

// Alle PDFs aus der Datenbank abrufen
getArchivReports(req, res) {
  db.all(
    `SELECT * FROM bautagebuecher WHERE status = 'aktiv' ORDER BY jahr DESC, kalenderwoche DESC`,
    [],
    (err, rows) => {
      if (err) {
        console.error('DB-Fehler:', err);
        return res.status(500).json({ error: 'Datenbankfehler' });
      }
      res.json(rows);
    }
  );
}

// Einzelne PDF abrufen
getPdfById(req, res) {
  const { id } = req.params;
  
  db.get(
    `SELECT * FROM bautagebuecher WHERE id = ?`,
    [id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Datenbankfehler' });
      }
      if (!row) {
        return res.status(404).json({ error: 'PDF nicht gefunden' });
      }
      res.json(row);
    }
  );
}

// PDF löschen (soft delete)
deletePdf(req, res) {
  const { id } = req.params;
  
  db.run(
    `UPDATE bautagebuecher SET status = 'gelöscht' WHERE id = ?`,
    [id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Fehler beim Löschen' });
      }
      res.json({ success: true, message: 'PDF gelöscht' });
    }
  );
}


  // --------------- Helper funktionen ------------------- //

  // Tabelle anlegen für Wetter
  createArchivTable() {
    const sql =
      `
      CREATE TABLE IF NOT EXISTS bautagebuecher (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      projekt_name TEXT NOT NULL,
      jahr INTEGER NOT NULL,
      kalenderwoche INTEGER NOT NULL,
      datei_pfad TEXT NOT NULL,
      datei_name TEXT NOT NULL,
      datei_groesse INTEGER,
      mime_type TEXT DEFAULT 'application/pdf',
      erstellt_am DATETIME DEFAULT CURRENT_TIMESTAMP,
      hochgeladen_am DATETIME DEFAULT CURRENT_TIMESTAMP,
      hochgeladen_von TEXT,
      beschreibung TEXT,
      tags TEXT,
      version INTEGER DEFAULT 1,
      status TEXT DEFAULT 'aktiv',
      UNIQUE(projekt_name, jahr, kalenderwoche, version)
      )`
    this.db.prepare(sql).run();
  }

}
