-- ==============================================================================
-- SCRIPT SQL PARA DATOS DEMO EN SUPABASE - BIBLIOTECA ESCOLAR
-- ==============================================================================

-- 1. Tablas maestras / Lookups
INSERT INTO book_categories (id, name) VALUES
  (1, 'Ficción'),
  (2, 'Aventura'),
  (3, 'Fantasía'),
  (4, 'Infantil'),
  (5, 'Educativo'),
  (6, 'Ciencia'),
  (7, 'Historia')
ON CONFLICT (id) DO NOTHING;

INSERT INTO school_cycles (id, name) VALUES
  (1, 'Primer Ciclo'),
  (2, 'Segundo Ciclo'),
  (3, 'Docentes')
ON CONFLICT (id) DO NOTHING;

INSERT INTO locations (id, name) VALUES
  (1, 'Entrada'),
  (2, 'Patio Central'),
  (3, 'Aulas 1-2'),
  (4, 'Aulas 3-4'),
  (5, 'Biblioteca'),
  (6, 'Cafetería')
ON CONFLICT (id) DO NOTHING;

INSERT INTO activity_types (id, name) VALUES
  (1, 'Lectura'),
  (2, 'Taller'),
  (3, 'Evento')
ON CONFLICT (id) DO NOTHING;

-- 2. Catálogo de Libros Demo
INSERT INTO books (title, author, category_id, school_cycle_id, is_digital, shelf_available, digital_content, image_url) VALUES
(
  'El Principito',
  'Antoine de Saint-Exupéry',
  3,
  2,
  true,
  true,
  'Había una vez un principito que habitaba un planeta apenas más grande que él y que tenía necesidad de un amigo... Vivía en el asteroide B-612. Él cuidaba de tres volcanes y una hermosa rosa roja. Un día, decidió explorar el universo y llegó a la Tierra, donde se encontró con un aviador perdido en el desierto y un zorro sabio que le enseñó que lo esencial es invisible a los ojos. ''Sólo se ve bien con el corazón'', le dijo el zorro a su nuevo amigo.',
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80'
),
(
  'Caperucita Roja',
  'Hermanos Grimm',
  4,
  1,
  true,
  true,
  'Érase una vez una dulce niña que vivía en un bosque y siempre usaba una caperuza roja que le había regalado su abuela. Un día, su madre le pidió que llevara una canasta con pastel de manzana a su abuela enferma. Por el camino se encontró al lobo feroz, quien la engañó para correr una carrera y llegar antes a la casa de la abuela. Caperucita aprendió a no confiar en extraños en el bosque.',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&q=80'
),
(
  'El Gato con Botas',
  'Charles Perrault',
  4,
  1,
  true,
  true,
  'Un molinero dejó como única herencia a sus tres hijos su molino, su asno y su gato. El hijo menor se lamentaba de su suerte, pero el gato, escuchándolo, le pidió un par de botas y una bolsa para demostrarle que su herencia era valiosa. Gracias a su ingenio y astucia, el Gato con Botas logró convertir a su humilde amo en el Marqués de Carabás y conseguir la mano de la hija del rey.',
  'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?w=400&q=80'
),
(
  'Cuentos de la Selva',
  'Horacio Quiroga',
  2,
  2,
  true,
  true,
  'En la selva viven muchos animales que pasan por increíbles aventuras. En ''La guerra de los yacarés'', los yacarés defienden su río contra los barcos de los hombres con la ayuda del surubí. En ''Las medias de los flamencos'', las aves quieren bailar en la fiesta de las víboras usando hermosas medias coloradas, blancas y negras, descubriendo una lección inolvidable sobre la vanidad.',
  'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=400&q=80'
),
(
  'Mi planta de naranja lima',
  'José Mauro de Vasconcelos',
  1,
  2,
  false,
  true,
  '',
  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&q=80'
),
(
  'La Odisea para Niños',
  'Homero (Adaptación)',
  7,
  3,
  true,
  true,
  'La Odisea narra las aventuras de Ulises, rey de Ítaca, en su viaje de regreso a casa después de la guerra de Troya. Durante diez años, Ulises y sus compañeros navegan por mares desconocidos, enfrentando a monstruos gigantescos como el cíclope Polifemo, las sirenas de cantos hechizadores y la maga Circe, demostrando siempre su astucia e inteligencia.',
  'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=400&q=80'
),
(
  'Dailan Kifki',
  'María Elena Walsh',
  4,
  1,
  true,
  true,
  'Un buen día, tocaron el timbre de mi casa y al abrir me encontré con un elefante enorme atado a una carta que decía: ''Me llamo Dailan Kifki y le ruego que me cuide''. Desde ese momento comenzaron las aventuras más disparatadas: alimentar a un elefante con sopas gigantes, pasearlo por el jardín y subirlo a la copa de una planta de porotos mágica.',
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80'
),
(
  'El Mago de Oz',
  'L. Frank Baum',
  3,
  2,
  true,
  true,
  'Dorothy y su perrito Totó son transportados por un ciclón desde Kansas hasta el mágico país de Oz. Para regresar a su hogar, Dorothy debe seguir el camino de baldosas amarillas hacia la Ciudad Esmeralda. En su travesía se hace amiga del Espantapájaros que busca un cerebro, del Hombre de Hojalata que busca un corazón y del León Cobarde que busca valor.',
  'https://images.unsplash.com/photo-1507842229451-2f8832a8427f?w=400&q=80'
),
(
  'Viaje al Centro de la Tierra',
  'Julio Verne',
  6,
  2,
  false,
  false,
  '',
  'https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=400&q=80'
),
(
  'Guía de Experimentos Escolares',
  'Equipo Pedagógico Anexo',
  5,
  3,
  true,
  true,
  'Manual de ciencias prácticas para docentes de primaria: experimentos de física óptica, germinación botánica y circuitos eléctricos simples para armar en el aula con materiales reciclables.',
  'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&q=80'
),
(
  'Socorro: 12 Cuentos para Caerse de Miedo',
  'Elsa Bornemann',
  1,
  2,
  true,
  true,
  'Doce historias escalofriantes y llenas de suspenso que desafían el coraje de cualquier lector. Muñecas que cobran vida al anochecer, cuadros que miran fijo y casas abandonadas que guardan secretos increíbles.',
  'https://images.unsplash.com/photo-1509281373149-e957c6296406?w=400&q=80'
);

-- 3. Actividades Escolares Demo (fechas relativas a la fecha actual)
INSERT INTO activities (title, description, location_id, participants, activity_type_id, activity_date, activity_time) VALUES
(
  'Taller de Cuentos Susurrados y Poesía',
  'Taller interactivo de expresión oral y confección de susurradores poéticos de cartón reciclado.',
  3, -- Aulas 1-2
  18,
  2, -- Taller
  CURRENT_DATE,
  '10:30:00'
),
(
  'Gran Maratón de Cuentos Digitales',
  'Sesión de lectura en pantalla gigante con audiolibros e ilustraciones dinámicas para toda la primaria.',
  5, -- Biblioteca
  35,
  3, -- Evento
  CURRENT_DATE,
  '15:00:00'
),
(
  'Ronda de Lectura bajo los Árboles',
  'Lectura abierta de leyendas argentinas, fábulas y mitos al aire libre en el patio escolar.',
  2, -- Patio Central
  25,
  1, -- Lectura
  CURRENT_DATE + INTERVAL '1 day',
  '11:00:00'
),
(
  'Café Literario y Merienda Comunitaria',
  'Espacio quincenal para debatir sobre novelas de aventuras y compartir una rica merienda escolar.',
  6, -- Cafetería
  20,
  2, -- Taller
  CURRENT_DATE + INTERVAL '2 days',
  '16:30:00'
),
(
  'Feria de Libros y Cajas Viajeras',
  'Presentación y entrega de las nuevas Cajas Viajeras con libros sorpresa para las aulas de 3º y 4º grado.',
  4, -- Aulas 3-4
  30,
  3, -- Evento
  CURRENT_DATE + INTERVAL '3 days',
  '14:15:00'
),
(
  'Bienvenida y Visita Guiada con Donato',
  'Recorrido de iniciación por el edificio escolar conociendo la historia de la biblioteca y el uso del catálogo.',
  1, -- Entrada
  22,
  1, -- Lectura
  CURRENT_DATE + INTERVAL '4 days',
  '09:30:00'
),
(
  'Club de Pequeños Investigadores',
  'Búsqueda del tesoro en enciclopedias y libros de ciencia para resolver acertijos del mundo animal.',
  5, -- Biblioteca
  15,
  2, -- Taller
  CURRENT_DATE + INTERVAL '5 days',
  '11:30:00'
);
