DROP TYPE IF EXISTS categ_fructe;
DROP TYPE IF EXISTS tipuri_fructe;

CREATE TYPE tipuri_fructe AS ENUM('uscate', 'confiate', 'deshidratate', 'mix');
CREATE TYPE categ_fructe AS ENUM('promotii', 'editie limitata', 'pentru copii', 'dietetice', 'comune');

CREATE TABLE IF NOT EXISTS fructe (
   id serial PRIMARY KEY,
   nume VARCHAR(50) UNIQUE NOT NULL,
   descriere TEXT,
   pret NUMERIC(8,2) NOT NULL,
   gramaj INT NOT NULL CHECK (gramaj>=0),
   tip_produs tipuri_fructe DEFAULT 'uscate',
   calorii INT NOT NULL CHECK (calorii>=0),
   categorie categ_fructe DEFAULT 'comune',
   ingrediente VARCHAR [],
   pt_diabetici BOOLEAN NOT NULL DEFAULT FALSE,
   imagine VARCHAR(300),
   data_adaugare TIMESTAMP DEFAULT current_timestamp
);

INSERT INTO fructe (nume, descriere, pret, gramaj, calorii, tip_produs, categorie, ingrediente, pt_diabetici, imagine) VALUES 
('Caise uscate', 'Caise deshidratate natural, fără adaos de zahăr', 18, 500, 220, 'uscate', 'comune', '{"caise"}', True, 'caise.jpg'),

('Curmale uscate', 'Curmale dulci, ideale pentru gustări', 15, 500, 300, 'uscate', 'comune', '{"curmale"}', False, 'curmale.jpg'),

('Smochine confiate', 'Smochine fragede în sirop de zahăr', 22, 400, 350, 'confiate', 'comune', '{"smochine","zahar"}', False, 'smochine.jpg'),

('Prune confiate', 'Prune cu aromă intensă, perfecte pentru desert', 14, 400, 290, 'confiate', 'comune', '{"prune","zahar"}', False, 'prune.jpg'),

('Felii de mere', 'Mere deshidratate, crocante și dulci natural', 16, 400, 180, 'deshidratate', 'dietetice', '{"mere"}', True, 'mere.jpg'),

('Mix energizant', 'Amestec de nuci, migdale, curmale și merișoare', 28, 400, 450, 'mix', 'editie limitata', '{"nuci","migdale","curmale","merisoare"}', False, 'mix-energizant.jpg'),

('Fistic confiat', 'Fistic premium glazurat cu miere', 35, 250, 380, 'confiate', 'editie limitata', '{"fistic","miere","zahar"}', False, 'fistic-confiat.jpg'),

('Papaya deshidratată', 'Papaya exotică, tăiată cubulețe', 25, 300, 250, 'deshidratate', 'comune', '{"papaya"}', True, 'papaya.jpg'),

('Mango uscat', 'Felii de mango dulci și aromate', 30, 350, 280, 'uscate', 'comune', '{"mango"}', False, 'mango.jpg'),

('Ananas confiat', 'Inele de ananas în sirop de zahăr', 20, 300, 320, 'confiate', 'pentru copii', '{"ananas","zahar"}', False, 'ananas.jpg'),

('Stafide aurii', 'Struguri uscați, fără semințe', 12, 400, 290, 'uscate', 'comune', '{"struguri"}', False, 'stafide.jpg'),

('Cireșe confiate', 'Cireșe delicioase pentru prăjituri și torturi', 24, 250, 310, 'confiate', 'comune', '{"cirese","zahar"}', False, 'cirese-confiate.jpg'),

('Ghimbir confiat', 'Ghimbir picant, acoperit cu zahăr', 15, 200, 200, 'confiate', 'dietetice', '{"ghimbir","zahar"}', True, 'ghimbir.jpg'),

('Mix tropical', 'Amestec exotic de papaya, ananas și mango', 32, 400, 340, 'mix', 'promotii', '{"papaya","ananas","mango"}', False, 'mix-tropical.jpg'),

('Mix cu ciocolată', 'Fructe uscate acoperite cu ciocolată neagră', 40, 300, 520, 'mix', 'pentru copii', '{"nuci","migdale","stafide","ciocolata"}', False, 'mix-ciocolata.jpg'),

('Caise confiate', 'Caise întregi în sirop, textură moale', 20, 400, 310, 'confiate', 'comune', '{"caise","zahar"}', False, 'caise-confiate.jpg'),

('Merisoare uscate', 'Merisoare dulci, ideale pentru salate', 18, 250, 260, 'uscate', 'dietetice', '{"merisoare"}', True, 'merisoare.jpg'),

('Banane deshidratate', 'Felii de banane crocante', 14, 350, 320, 'deshidratate', 'comune', '{"banane"}', False, 'banane.jpg'),

('Pepene galben confiat', 'Pepene galben aromat, tăiat bucăți', 18, 300, 270, 'confiate', 'comune', '{"pepene galben","zahar"}', False, 'pepene-galben.jpg'),

('Mix detox', 'Amestec de fructe pentru detoxifiere', 30, 350, 280, 'mix', 'promotii', '{"ghimbir","lamaie","miere"}', True, 'mix-detox.jpg'),

('Rodii uscate', 'Semințe de rodie deshidratate', 27, 200, 300, 'uscate', 'comune', '{"rodie"}', False, 'rodii.jpg');