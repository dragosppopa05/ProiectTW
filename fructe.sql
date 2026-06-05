DROP TABLE IF EXISTS fructe CASCADE;
DROP TYPE IF EXISTS categorii_fructe;
DROP TYPE IF EXISTS tipuri_fructe;
DROP TYPE IF EXISTS moduri_prezentare_fructe;

CREATE TYPE categorii_fructe AS ENUM('promoții', 'ediție limitată', 'pentru copii', 'dietetice', 'comune');
CREATE TYPE tipuri_fructe AS ENUM('uscate', 'confiate', 'deshidratate', 'mix');
CREATE TYPE moduri_prezentare_fructe AS ENUM('vrac', 'pungă', 'cutie', 'pachet cadou');
CREATE TABLE IF NOT EXISTS fructe (
   id serial PRIMARY KEY,
   nume VARCHAR(50) UNIQUE NOT NULL,
   descriere TEXT,
   imagine VARCHAR(300),
   categorie categorii_fructe DEFAULT 'comune',
   tip_produs tipuri_fructe DEFAULT 'uscate',
   pret NUMERIC(8,2) NOT NULL,
   gramaj INT NOT NULL CHECK (gramaj>=0),
   calorii INT NOT NULL CHECK (calorii>=0),
   data_adaugare TIMESTAMP DEFAULT current_timestamp,
   mod_prezentare moduri_prezentare_fructe DEFAULT 'vrac',
   ingrediente VARCHAR [],
   pentru_diabetici BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO fructe (nume, descriere, imagine, categorie, tip_produs, pret, gramaj, calorii, mod_prezentare, ingrediente, pentru_diabetici) VALUES 
('Afine', 'Afine deshidratate natural, culese manual din flora spontană. Conținut ridicat de antioxidanți și vitamina C, gust dulce-acrișor. Perfecte pentru micul dejun, smoothie-uri sau simple gustări.', 'galerie/afine.png', 'comune', 'uscate', 18, 250, 240, 'vrac', '{"afine"}', True),
('Caise', 'Caise uscate la soare, fără adaos de zahăr, păstrând aroma autentică a livezilor românești. Sunt cărnoase, dulci și bogate în fibre. O alegere excelentă pentru o gustare rapidă și sănătoasă.', 'galerie/caise.png', 'comune', 'uscate', 16, 500, 220, 'vrac', '{"caise"}', False),
('Căpșuni', 'Căpșuni deshidratate, pline de vitamina C și antioxidanți naturali. Gustul lor intens și dulceag le face irezistibile atât pentru copii, cât și pentru adulți. Ideale în cereale, iaurt sau prăjituri.', 'galerie/capsuni.png', 'promoții', 'deshidratate', 20, 300, 260, 'pungă', '{"căpșuni"}', True),
('Cireșe', 'Cireșe confiate după o rețetă tradițională, cu sirop fin de zahăr. Sunt fragede, dulci și pline de savoare. Excelente pentru decorarea torturilor, în salate de fructe sau ca atare.', 'galerie/cirese.png', 'comune', 'confiate', 24, 250, 310, 'cutie', '{"cireșe","zahăr"}', False),
('Gutui', 'Gutui uscate cu un parfum inconfundabil, specific toamnei. Textura lor ușor elastică și gustul dulce-acrișor le fac deosebite. Perfecte alături de o cană de ceai sau în compoturi.', 'galerie/gutui.png', 'comune', 'uscate', 14, 400, 200, 'pungă', '{"gutui"}', True),
('Mere', 'Felii de mere deshidratate, fără zahăr adăugat, crocante și dulci natural. Sunt sărace în calorii și bogate în fibre. O gustare ideală pentru birou sau școală.', 'galerie/mere.png', 'dietetice', 'deshidratate', 12, 400, 180, 'vrac', '{"mere"}', True),
('Mure', 'Mure sălbatice, culese manual din pădurile de deal. Uscate cu grijă pentru a păstra aroma intensă și proprietățile antioxidante. Se potrivesc minunat în deserturi, ceaiuri sau simple gustări.', 'galerie/mure.png', 'comune', 'uscate', 22, 250, 230, 'vrac', '{"mure"}', True),
('Nuci', 'Miez de nucă românească, bogat în acizi grași Omega-3, proteine și fibre. Textura crocantă și gustul untos le fac ideale pentru prăjituri, salate sau consumate ca atare. Un super-aliment pentru creier.', 'galerie/nuci.png', 'dietetice', 'mix', 28, 300, 500, 'pungă', '{"nuci"}', False),
('Pere', 'Pere deshidratate, dulci și suculente, tăiate felii subțiri. Păstrează aroma delicată a fructelor proaspete. Se potrivesc excelent cu brânzeturi, în salate sau ca gustare dulce naturală.', 'galerie/pere.png', 'comune', 'deshidratate', 15, 350, 210, 'cutie', '{"pere"}', True),
('Piersici', 'Piersici confiate, catifelate și aromate, preparate după metode artizanale. Gustul lor dulce și textura moale le transformă într-un deliciu de sine stătător. Perfecte și în prăjituri, înghețată sau alături de frișcă.', 'galerie/piersici.png', 'comune', 'confiate', 20, 400, 290, 'cutie', '{"piersici","zahăr"}', False),
('Prune', 'Prune uscate, ideale pentru o gustare rapidă și sănătoasă. Sunt bogate în fibre și au un efect ușor laxativ natural. Textura cărnoasă și gustul dulce le fac apreciate de întreaga familie.', 'galerie/prune.png', 'comune', 'uscate', 14, 400, 250, 'vrac', '{"prune"}', False),
('Vișine', 'Vișine confiate cu un gust intens acrișor, echilibrat de dulceața siropului. Sunt excelente pentru prăjituri, cocktailuri sau consumate simple. Culoarea lor rubinie atrage privirile.', 'galerie/visine.png', 'ediție limitată', 'confiate', 26, 250, 320, 'cutie', '{"vișine","zahăr"}', False),
('Zmeură', 'Zmeură deshidratată, plină de antioxidanți și vitamine. Gustul ușor acrișor și aroma puternică o fac preferată în ceaiuri, iaurturi și cereale. O adevărată explozie de culoare și sănătate.', 'galerie/zmeura.png', 'promoții', 'deshidratate', 30, 200, 280, 'pungă', '{"zmeură"}', True),
('Fructe de sărbători', 'Amestec festiv de fructe uscate și confiate, special creat pentru momentele speciale. Conține portocale, mere, scorțișoară și nucșoară, oferind arome de iarnă și Crăciun. Cadoul perfect pentru cei dragi.', 'galerie/fructe_de_sarbatori.png', 'ediție limitată', 'mix', 35, 500, 380, 'pachet cadou', '{"portocale", "mere", "scorțișoară", "nucșoară"}', False),
('Ananas', 'Inele de ananas confiate, exotice și dulci, cu un parfum tropical irezistibil. Textura suculentă și gustul intens le fac perfecte pentru deserturi festive, salate de fructe sau simple răsfățuri.', 'galerie/ananas.png', 'pentru copii', 'confiate', 22, 300, 310, 'cutie', '{"ananas","zahăr"}', False),
('Banane', 'Felii de banane deshidratate, crocante și dulci în mod natural. Sărace în grăsimi, bogate în potasiu și energie rapidă. Gustarea ideală pentru sportivi sau pentru momentele de răsfăț.', 'galerie/banane.png', 'comune', 'deshidratate', 14, 350, 320, 'vrac', '{"banane"}', True),
('Curmale', 'Curmale dulci, cărnoase și pline de energie naturală. Sunt bogate în fibre, minerale și vitamine. Perfecte pentru înlocuirea zahărului în deserturi sau pentru o gustare rapidă înainte de efort.', 'galerie/curmale.png', 'comune', 'uscate', 15, 500, 300, 'pungă', '{"curmale"}', False),
('Mango', 'Felii de mango uscat, aromate și dulci natural, fără adaos de zahăr. Gustul lor exotic și textura ușor elastică le transformă într-o gustare de lux. Excelente și în cereale sau salate.', 'galerie/mango.png', 'comune', 'uscate', 30, 350, 280, 'vrac', '{"mango"}', False),
('Papaya', 'Papaya exotică deshidratată, tăiată cubulețe, cu un conținut bogat de enzime digestive. Gustul dulce și ușor floral o face delicioasă. Se potrivește perfect în mixuri tropicale sau ca atare.', 'galerie/papaya.png', 'dietetice', 'deshidratate', 25, 300, 250, 'pungă', '{"papaya"}', True),
('Smochine', 'Smochine confiate, fragede și dulci, păstrând aroma unică a smochinelor proaspete. Sunt bogate în calciu și fibre. Ideale pentru tăvițele cu brânzeturi, deserturi rafinate sau simple momente de plăcere.', 'galerie/smochine.png', 'comune', 'confiate', 22, 400, 350, 'cutie', '{"smochine","zahăr"}', False),
('Stafide', 'Stafide aurii, fără semințe, din struguri selecți, uscate cu grijă pentru a-și păstra dulceața naturală. Sunt bogate în fier și antioxidanți. Nelipsite din prăjituri, budinci sau simple amestecuri de nuci.', 'galerie/stafide.png', 'comune', 'uscate', 12, 400, 290, 'vrac', '{"struguri"}', False);