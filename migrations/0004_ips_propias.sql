-- Las IP del dueño, para no contar sus visitas (worker/propias.js). Se apuntan
-- solas al abrir el panel; son las únicas IP que se guardan.
CREATE TABLE ips_propias (
  ip     TEXT PRIMARY KEY,  -- IPv4 entera, o los primeros 64 bits de una IPv6
  ultima TEXT NOT NULL      -- última vez que se abrió el panel desde ella, ISO 8601 en UTC
);
