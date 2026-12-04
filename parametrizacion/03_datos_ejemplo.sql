-- Datos de ejemplo FICTICIOS. Marta no tiene telefonos ni perfiles, para ver "Sin registros" en el reporte.
INSERT INTO personal_management.usuario
  (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, fecha_nacimiento, edad, ciudad_domicilio, estado)
SELECT v.*
FROM (VALUES
  ('Laura', 'Camila', 'Gómez', 'Restrepo', DATE '1995-03-14', 31, 'Medellín', 1),
  ('Carlos', 'Andrés', 'Pérez', 'Londoño', DATE '1988-11-02', 38, 'Bogotá', 1),
  ('Marta', NULL, 'Rodríguez', 'Vélez', DATE '2001-12-20', 24, 'Cali', 1)
) AS v(primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, fecha_nacimiento, edad, ciudad_domicilio, estado)
WHERE NOT EXISTS (
  SELECT 1 FROM personal_management.usuario u
  WHERE u.primer_nombre = v.primer_nombre AND u.primer_apellido = v.primer_apellido
);

INSERT INTO personal_management.red_social (nombre, url)
SELECT v.nombre, v.url
FROM (VALUES
  ('Instagram', 'https://www.instagram.com/'),
  ('LinkedIn', 'https://www.linkedin.com/'),
  ('GitHub', 'https://github.com/')
) AS v(nombre, url)
WHERE NOT EXISTS (SELECT 1 FROM personal_management.red_social r WHERE r.nombre = v.nombre);

INSERT INTO personal_management.telefono (numero_telefono, tipo_telefono, usuario_id, activo)
SELECT v.numero, v.tipo, u.id, 1
FROM (VALUES
  ('3001234567', 'Celular', 'Laura', 'Gómez'),
  ('6042345678', 'Fijo', 'Laura', 'Gómez'),
  ('3109876543', 'Trabajo', 'Carlos', 'Pérez')
) AS v(numero, tipo, nombre, apellido)
JOIN personal_management.usuario u ON u.primer_nombre = v.nombre AND u.primer_apellido = v.apellido
WHERE NOT EXISTS (
  SELECT 1 FROM personal_management.telefono t WHERE t.usuario_id = u.id AND t.numero_telefono = v.numero
);

INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
SELECT r.id, u.id, v.url_perfil
FROM (VALUES
  ('Instagram', 'Laura', 'Gómez', 'https://www.instagram.com/laura.gomez.demo/'),
  ('LinkedIn', 'Laura', 'Gómez', 'https://www.linkedin.com/in/laura-gomez-demo/'),
  ('GitHub', 'Carlos', 'Pérez', 'https://github.com/carlos-perez-demo')
) AS v(red, nombre, apellido, url_perfil)
JOIN personal_management.red_social r ON r.nombre = v.red
JOIN personal_management.usuario u ON u.primer_nombre = v.nombre AND u.primer_apellido = v.apellido
ON CONFLICT DO NOTHING;