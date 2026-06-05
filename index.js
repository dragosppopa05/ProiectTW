const express = require("express");
const path = require("path");
const fs = require("fs");
const sass = require("sass");
const sharp = require("sharp");
const pg = require("pg");

const app = express();
app.set("view engine", "ejs");



console.log("Cale fisier", __filename);
console.log("Folder index.js", __dirname);
console.log("Folder curent (de lucru)", process.cwd());



/* pentru baza de date de la curs, i.e. „cti_2026”:
const client = new pg.Client({
    database: "cti_2026",
    user: "dragos",
    password: "dragos",
    host: "localhost",
    port: 5432
}
);

client.connect();
*/



const client = new pg.Client({
    database: "fructe",
    user: "dragos",
    password: "dragos",
    host: "localhost",
    port: 5432
});

client.connect()
    .then(() => console.log("Conectat la baza de date 'fructe'!"))
    .catch(eroare => console.error("Eroare la conectare:", eroare));



/* client.query("SELECT * FROM fructe WHERE id > 3", function (err, rez) {
    if (err) {
        console.log("Eroare", err);
    }
    else {
        console.log(rez);
    }
}
);
*/



obGlobal = {
    obErori: null,
    obImagini: null,
    folderScss: path.join(__dirname, "resurse/scss"),
    folderCss: path.join(__dirname, "resurse/css"),
    folderBackup: path.join(__dirname, "backup"),
}



let vect_foldere = ["temp", "logs", "backup", "fisiere_uploadate"]
for (let folder of vect_foldere) {
    let caleFolder = path.join(__dirname, folder);
    if (!fs.existsSync(caleFolder)) {
        fs.mkdirSync(path.join(caleFolder), { recursive: true });
    }
}



app.use("/resurse", express.static(path.join(__dirname, "resurse"))
);



app.use("/dist", express.static(path.join(__dirname, "/node_modules/bootstrap/dist"))
);



app.use(function (req, res, next) {
    res.locals.vazutDeToti = [1,2,3];
    next();
}
);



app.use(function (req, res, next) {
    res.locals.formatDateRomana = formatDateRomana;
    next();
}
);



app.use(function (req, res, next) {
    client.query("SELECT unnest(enum_range(null::categorii_fructe)) AS nume", (err, rez) => {
        if (!err) {
            res.locals.categorii = rez.rows.map(rezultat => rezultat.nume);
        }
        next();
    }
    );
}
);



app.get("/favicon.ico", function (req, res) {
    res.sendFile(path.join(__dirname, "resurse/ico/favicon/favicon.ico"));
}
);



app.get("/despre", function (req, res) {
    res.render("pagini/despre");
}
);



app.get("/produse", function (req, res) {
    let clauzaWhere = "";
    if (req.query.categorie)
        clauzaWhere = `WHERE categorie='${req.query.categorie}'`;

    client.query(`SELECT * FROM fructe ${clauzaWhere}`, function (err, rez) {
        if (err) {
            console.log("Eroare", err);
            return afisareEroare(res, 2);
        }

        client.query("SELECT unnest(enum_range(null::tipuri_fructe)) AS nume", function(err, rezOptiuni) {
            if (err) {
                return afisareEroare(res, 2);
            }

            client.query("SELECT MIN(pret) AS pret_min, MAX(pret) AS pret_max FROM fructe", function(err, rezPret) {
                if (err) {
                    return afisareEroare(res, 2);
                }

                client.query("SELECT MIN(calorii) AS cal_min, MAX(calorii) AS cal_max FROM fructe", function(err, rezCal) {
                    if (err) {
                        return afisareEroare(res, 2);
                    }

                    client.query("SELECT unnest(enum_range(null::moduri_prezentare_fructe)) AS nume", function(err, rezModuri) {
                        if (err) {
                            return afisareEroare(res, 2);
                        }

                        res.render("pagini/produse", {
                            produse: rez.rows,
                            optiuni: rezOptiuni.rows,
                            pret_min: Math.floor(rezPret.rows[0].pret_min),
                            pret_max: Math.ceil(rezPret.rows[0].pret_max),
                            cal_min: rezCal.rows[0].cal_min,
                            cal_max: rezCal.rows[0].cal_max,
                            moduri: rezModuri.rows
                        }
                        );
                    }
                    );
                }
                );
            }
            );
        }
        );
    }
    );
}
);



app.get("/produs/:id", function (req, res) {
    client.query(`SELECT * FROM fructe WHERE id=${req.params.id}`, function (err, rez) {
        if (err) {
            console.log("Eroare", err);
            return afisareEroare(res, 2);
        }
        else {
            if (rez.rowCount==0)
                return afisareEroare(res, 404, "Produs inexistent");
            else {
                res.render("pagini/produs", {
                    prod: rez.rows[0]
                }
                );
            }
        }
    }
    );
}
);



/* pentru etapa 4:
app.get(["/", "/index", "/home"], function (req, res) {
    res.render("pagini/index", {
        ip: req.ip,
        imagini: obGlobal.obImagini.imagini
    }
    );
}
);



app.get("/cale", function (req, res) {
    console.log("Am primit o cerere GET pe /cale");
    res.send("Raspuns la <b style='color: red;'>cererea</b> GET pe /cale");
}
);



app.get("/cale2", function (req, res) {
    res.write("ceva");
    res.write("altceva");
    res.end();
}
);



app.get("/cale2/:a/:b", function (req, res) {
    res.send(parseInt(req.params.a) + parseInt(req.params.b));
}
);



app.get("/eroare", function (req, res) {
    return afisareEroare(res, 404, "Titlu înlocuit!");
}
);
*/



function validareEroriJson(erori, caleFisier) {
    const proprietatiObligatorii = ['info_erori', 'cale_baza', 'eroare_default'];
    for (let proprietate of proprietatiObligatorii) {
        if (!erori.hasOwnProperty(proprietate)) {
            console.error(`Eroare: Proprietatea ${proprietate} lipsește din fișierul ${caleFisier}`);
            process.exit(1);
        }
    }

    const proprietatiEroareDefault = ['titlu', 'text', 'imagine'];
    for (let proprietate of proprietatiEroareDefault) {
        if (!erori.eroare_default.hasOwnProperty(proprietate)) {
            console.error(`Eroare: Proprietatea "${proprietate}" a obiectului "eroare_default" lipsește din fișierul
                           ${caleFisier}`);
            process.exit(1);
        }
    }

    const caleBazaFolder = path.join(__dirname, erori.cale_baza.replace(/^\//, ''));
    if (!fs.existsSync(caleBazaFolder)) {
        console.error(`Eroare: Folderul specificat în "cale_baza" (adică ${erori.cale_baza}) nu există pe disc.
                       Calea completă verificată a fost ${caleBazaFolder}`);
        process.exit(1);
    }

    const imaginiDeVerificat = new Set();
    imaginiDeVerificat.add(erori.eroare_default.imagine);
    for (let eroare of erori.info_erori) {
        if (eroare.imagine) imaginiDeVerificat.add(eroare.imagine);
    }
    for (let imagine of imaginiDeVerificat) {
        const caleImg = path.join(caleBazaFolder, imagine);
        if (!fs.existsSync(caleImg)) {
            console.error(`Eroare: Imaginea "${imagine}" nu există. Calea completă verificată a fost
                           ${caleImg}`);
            process.exit(1);
        }
    }
    try {
        const textEroriJson = fs.readFileSync(caleFisier, 'utf-8');
        const textEroriJsonStringVid = textEroriJson.replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '""');
        const proprietatiDuplicate = /"([^"]+)"\s*:.*?"\1"\s*:/g;
        let potrivire;
        while ((potrivire = proprietatiDuplicate.exec(textEroriJsonStringVid)) !== null) {
            console.error(`Eroare: Proprietatea "${potrivire[1]}" apare de mai multe ori în același obiect în
                           fișierul ${caleFisier}`);
            process.exit(1);
        }
    }
    catch (err) {
        console.error(`Eroare la verificarea duplicatelor: ${err.message}`);
        process.exit(1);
    }

    const idMap = new Map();
    for (let eroare of erori.info_erori) {
        const id = eroare.identificator;
        if (idMap.has(id)) {
            const existing = idMap.get(id);
            const { identificator, ...existingWithoutId } = existing;
            const { identificator: _, ...currentWithoutId } = eroare;
            console.error(`Eroare: Identificatorul duplicat "${id}" în vectorul info_erori.`);
            console.error(`Prima apariție (fără identificator): ${JSON.stringify(existingWithoutId)}`);
            console.error(`A doua apariție (fără identificator): ${JSON.stringify(currentWithoutId)}`);
            process.exit(1);
        }
        idMap.set(id, eroare);
    }
    console.log(`Validarea fișierului "${caleFisier}" a trecut cu succes.`);
}



function initErori() {
    const eroriJson = path.join(__dirname, "resurse/json/erori.json");
    if (!fs.existsSync(eroriJson)) {
        console.error(`Eroare: Fișierul ${eroriJson} nu există.`);
        process.exit(1);
    }

    let continut = fs.readFileSync(eroriJson, "utf-8");
    let erori = JSON.parse(continut);

    validareEroriJson(erori, eroriJson);

    obGlobal.obErori = erori;
    let err_default = erori.eroare_default;
    err_default.imagine = path.join(erori.cale_baza, err_default.imagine);
    for (let eroare of erori["info_erori"]) {
        eroare.imagine = path.join(erori.cale_baza, eroare.imagine);
    }
}

initErori();



function afisareEroare(res, identificator, titlu, text, imagine) {
    let eroare = obGlobal.obErori.info_erori.find((element) => element.identificator == identificator);
    let errDefault = obGlobal.obErori.eroare_default;
    if (eroare?.status)
        res.status(eroare.identificator);

    res.render("pagini/eroare", {
        imagine: imagine || eroare?.imagine || errDefault.imagine,
        titlu: titlu || eroare?.titlu || errDefault.titlu,
        text: text || eroare?.text || errDefault.text
    }
    );
}



// pentru etapa 5:
function obtineImaginiFiltrate() {
    var luna = new Date().getMonth() + 1;
    var anotimpCurent = "";
    if (luna >= 3 && luna <= 5) anotimpCurent = "primavara";
    else if (luna >= 6 && luna <= 8) anotimpCurent = "vara";
    else if (luna >= 9 && luna <= 11) anotimpCurent = "toamna";
    else anotimpCurent = "iarna";

    return obGlobal.obImagini.imagini
        .filter(imag => imag.anotimp === anotimpCurent)
        .slice(0, 10);
}



function genereazaStyleGalerieStatica(imagini) {
    var gridAreas = '"img1 img2 img3" "img4 . img5" "img6 img7 img8" "img9 . img10" "img11 img12 img13"';
    var style = `<style>#grid-galerie-statica { grid-template-areas: ${gridAreas}; } `;
    for (let i = 0; i < imagini.length; i++) {
        style += `#grid-galerie-statica figure:nth-of-type(${i + 1}) { grid-area: img${i + 1}; } `;
    }
    style += `</style>`;
    return style;
}



function genereazaGalerieAnimata() {
    let numarImagini = Math.floor(Math.random() * 4) * 2 + 5;
    let imaginiAnimate = obGlobal.obImagini.imagini.slice(-numarImagini);

    let static = 0.8;
    let micsorare = 1.8;
    let rotatieStart = 0.6;
    let fadeOutStart = 0.75;
    let fadeOutEnd = 0.95;

    let durataCiclu = static + micsorare;
    let durataTotala = numarImagini * durataCiclu;

    let procentStatic = (static / durataTotala) * 100;
    let startRotatie = static + micsorare * rotatieStart;
    let procentRotatieStart = (startRotatie / durataTotala) * 100;
    let razaLaStart = 100 - ((startRotatie - static) / micsorare) * 100;

    let fadeOutStartSec = static + micsorare * fadeOutStart;
    let fadeOutEndSec   = static + micsorare * fadeOutEnd;

    let procentFadeStart = fadeOutStart * 100;
    let procentFadeEnd = fadeOutEnd * 100;
    let procentActiv = (durataCiclu / durataTotala) * 100;

    let continutScss = `$numar-imagini: ${numarImagini};\n`;
    continutScss += `$durata-totala: ${durataTotala}s;\n`;
    continutScss += `$durata-ciclu: ${durataCiclu}s;\n`;
    continutScss += `$procent-static: ${procentStatic}%;\n`;
    continutScss += `$procent-rotatie-start: ${procentRotatieStart}%;\n`;
    continutScss += `$raza-la-start: ${razaLaStart}%;\n`;
    continutScss += `$procent-fade-start: ${procentFadeStart}%;\n`;
    continutScss += `$procent-fade-end: ${procentFadeEnd}%;\n`;
    continutScss += `$procent-activ: ${procentActiv}%;\n`;
    continutScss += `@import '_galerie_animata';\n`;

    let caleTemp = path.join(obGlobal.folderScss, "_galerie_animata_temp.scss");
    fs.writeFileSync(caleTemp, continutScss, "utf-8");

    let caleCssAnimata = path.join(obGlobal.folderCss, "galerie_animata.css");
    compileazaScss(caleTemp, caleCssAnimata);
    let styleGalerieAnimata = `<style>${fs.readFileSync(caleCssAnimata, 'utf-8')}</style>`;

    return {
        imagini: imaginiAnimate,
        numar: numarImagini,
        style: styleGalerieAnimata
    };
}



app.get(["/", "/index", "/home"], function (req, res) {
    var imaginiFiltrate = obtineImaginiFiltrate();
    var styleGalerieStatica = genereazaStyleGalerieStatica(imaginiFiltrate);
    var galerieAnimata = genereazaGalerieAnimata();

    res.render("pagini/index", {
        ip: req.ip,
        imagini: imaginiFiltrate,
        imagini_animate: galerieAnimata.imagini,
        styleGalerieStatica: styleGalerieStatica,
        styleGalerieAnimata: galerieAnimata.style
    }
    );
}
);



app.get("/galerie_statica", function (req, res) {
    var imaginiFiltrate = obtineImaginiFiltrate();
    var styleGalerieStatica = genereazaStyleGalerieStatica(imaginiFiltrate);

    res.render("pagini/galerie_statica", {
        imagini: imaginiFiltrate,
        styleGalerieStatica: styleGalerieStatica
    }
    );
}
);



app.get("/galerie_animata", function(req, res) {
    var galerieAnimata = genereazaGalerieAnimata();

    res.render("pagini/galerie_animata", {
        imagini: galerieAnimata.imagini,
        styleGalerieAnimata: galerieAnimata.style
    }
    );
}
);



function validareGalerieJson(galerie, caleFisier) {
    if (!galerie.hasOwnProperty("cale_galerie")) {
        console.error(`Eroare: Proprietatea "cale_galerie" lipsește din fișierul ${caleFisier}`);
        process.exit(1);
    }

    const caleGalerieAbs = path.join(__dirname, galerie.cale_galerie);

    if (!fs.existsSync(caleGalerieAbs)) {
        console.error(`Eroare: Folderul specificat în "cale_galerie" (${galerie.cale_galerie}) nu există pe disc.
                       Calea completă: ${caleGalerieAbs}`);
        process.exit(1);
    }

    if (!galerie.imagini || !Array.isArray(galerie.imagini)) {
        console.error(`Eroare: Proprietatea "imagini" lipsește sau nu este un vector în ${caleFisier}`);
        process.exit(1);
    }

    for (let imag of galerie.imagini) {
        if (!imag.cale_fisier) {
            console.error(`Eroare: Unei imagini din ${caleFisier} îi lipsește câmpul "cale_fisier".`);
            process.exit(1);
        }

        const caleImgAbs = path.join(caleGalerieAbs, imag.cale_fisier);
        if (!fs.existsSync(caleImgAbs)) {
            console.error(`Eroare: Imaginea "${imag.cale_fisier}" nu există pe disc. Calea completă: ${caleImgAbs}`);
            process.exit(1);
        }
    }

    console.log(`Validarea fișierului "${caleFisier}" a trecut cu succes.`);
}



function initImagini() {
    var continut = fs.readFileSync(path.join(__dirname, "resurse/json/galerie.json"), "utf-8");
    obGlobal.obImagini = JSON.parse(continut);

    validareGalerieJson(obGlobal.obImagini, path.join(__dirname, "resurse/json/galerie.json"));

    var vImagini = obGlobal.obImagini.imagini;
    var caleGalerie = obGlobal.obImagini.cale_galerie;
    var caleAbs = path.join(__dirname, caleGalerie);

    var caleAbsMare = path.join(caleAbs, "mare");
    var caleAbsMediu = path.join(caleAbs, "mediu");
    var caleAbsMic = path.join(caleAbs, "mic");

    if (!fs.existsSync(caleAbsMare))
    fs.mkdirSync(caleAbsMare, { recursive: true });

    if (!fs.existsSync(caleAbsMediu))
        fs.mkdirSync(caleAbsMediu, { recursive: true });

    if (!fs.existsSync(caleAbsMic))
        fs.mkdirSync(caleAbsMic, { recursive: true });

    for (let imag of vImagini) {
        let [numeFis, ext] = imag.cale_fisier.split(".");
        let caleFisAbs = path.join(caleAbs, imag.cale_fisier);

        let caleFisMareAbs = path.join(caleAbsMare, numeFis + ".webp");
        let caleFisMediuAbs = path.join(caleAbsMediu, numeFis + ".webp");
        let caleFisMicAbs = path.join(caleAbsMic, numeFis + ".webp");

        if (!fs.existsSync(caleFisMareAbs))
            sharp(caleFisAbs).resize(500).toFile(caleFisMareAbs);
        if (!fs.existsSync(caleFisMediuAbs))
            sharp(caleFisAbs).resize(300).toFile(caleFisMediuAbs);
        if (!fs.existsSync(caleFisMicAbs))
            sharp(caleFisAbs).resize(150).toFile(caleFisMicAbs);
        
        imag.fisier_mare = "/" + path.join(caleGalerie, "mare", numeFis + ".webp").replace(/\\/g, '/');
        imag.fisier_mediu = "/" + path.join(caleGalerie, "mediu", numeFis + ".webp").replace(/\\/g, '/');
        imag.fisier_mic = "/" + path.join(caleGalerie, "mic", numeFis + ".webp").replace(/\\/g, '/');
    }
}

initImagini();



function compileazaScss(caleScss, caleCss) {
    let rez;
    if (!caleCss) {
        let numeFisExt = path.basename(caleScss);

        /* codul de la curs (functioneaza corect doar daca in numele fisierelor nu exista puncte - fara extensie):
        let numeFis = numeFisExt.split(".")[0]; */

        let numeFis = numeFisExt.replace(/\.scss$/, "");
        caleCss = numeFis + ".css";
    }

    if (!path.isAbsolute(caleScss))
        caleScss = path.join(obGlobal.folderScss, caleScss);

    if (!path.isAbsolute(caleCss))
        caleCss = path.join(obGlobal.folderCss, caleCss);

    let caleBackup = path.join(obGlobal.folderBackup, "resurse/css");
    if (!fs.existsSync(caleBackup)) {
        fs.mkdirSync(caleBackup, { recursive: true });
    }

    let numeFisCss = path.basename(caleCss);
    if (fs.existsSync(caleCss)) {
        try {
            let numeBackup = path.basename(caleCss, '.css') + '_' + Date.now() + '.css';
            fs.copyFileSync(caleCss, path.join(obGlobal.folderBackup, "resurse/css", numeBackup));
            console.log(`Backup realizat: ${numeBackup}`);
        }
        catch (eroare) {
            console.error(`Eroare la salvarea backup-ului pentru fisierul ${numeFisCss}: ${eroare.message}`);
        }
    }

    rez = sass.compile(caleScss, { "sourceMap": true });
    fs.writeFileSync(caleCss, rez.css);
}



vFisiere = fs.readdirSync(obGlobal.folderScss);
for (let numeFis of vFisiere) {
    if (path.extname(numeFis) == ".scss" && !numeFis.startsWith("_")) {
        compileazaScss(numeFis);
    }
}


fs.watch(obGlobal.folderScss, function (eveniment, numeFis) {
    if (eveniment == "change" || eveniment == "rename") {
        let caleCompleta = path.join(obGlobal.folderScss, numeFis);
        if (fs.existsSync(caleCompleta) && path.extname(numeFis) == ".scss" && !numeFis.startsWith("_")) {
            compileazaScss(caleCompleta);
        }
    }
}
);



//pentru etapa 6:
function formatDateRomana(date) {
    const data = new Date(date);
    const zileSapt = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
    const luni = ['Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie', 'Iulie', 'August', 'Septembrie',
                  'Octombrie', 'Noiembrie', 'Decembrie'];
    const zi = data.getDate();
    const luna = luni[data.getMonth()];
    const an = data.getFullYear();
    const ziSapt = zileSapt[data.getDay()];
    return `${zi} ${luna} ${an} [${ziSapt}]`;
}



app.get("/*pagina", function (req, res) {
    console.log("Cale pagina", req.url);

    if (req.url.startsWith("/resurse") && path.extname(req.url) == "") {
        afisareEroare(res, 403);
        return;
    }

    if (path.extname(req.url) == ".ejs") {
        afisareEroare(res, 400);
        return;
    }

    try {
        res.render("pagini" + req.url, function (err, rezRandare) {

            if (err) {

                if (err.message.includes("Failed to lookup view")) {
                    afisareEroare(res, 404);
                }

                else {
                    afisareEroare(res);
                }

            }

            else {
                res.send(rezRandare);
                console.log("Rezultat randare", rezRandare);
            }
        }
        );
    }
    catch (err) {

        if (err.message.includes("Cannot find module")) {
            afisareEroare(res, 404);
        }

        else {
            afisareEroare(res);
        }
    }
}
);



app.listen(8080);



console.log("Serverul a pornit!");