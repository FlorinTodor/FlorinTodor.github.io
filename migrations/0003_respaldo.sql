-- Estado del respaldo en GitHub Pages (worker/respaldo.js): la última vez que
-- hayahora.futbol vio bloqueada una IP de la zona, y cada cambio de lado.
CREATE TABLE respaldo (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);

CREATE TABLE respaldo_cambios (
  id INTEGER PRIMARY KEY,
  fecha TEXT NOT NULL,
  modo TEXT NOT NULL,
  motivo TEXT NOT NULL
);
