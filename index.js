const express = require("express");
const path = require("path");
const fs = require("fs");
const sass = require("sass");
const sharp = require("sharp");

const app = express();
app.set("view engine", "ejs");



console.log("Cale fisier", __filename);
console.log("Folder index.js", __dirname);
console.log("Folder curent (de lucru)", process.cwd());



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



app.use("/resurse", express.static(path.join(__dirname, "resurse")));
app.use("/dist", express.static(path.join(__dirname, "/node_modules/bootstrap/dist")));



app.get("/favicon.ico", function (req, res) {
    res.sendFile(path.join(__dirname, "resurse/ico/favicon/favicon.ico"));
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
*/



/* pentru etapa 5: */
app.get(["/", "/index", "/home"], function (req, res) {
    var luna = new Date().getMonth() + 1;
    var anotimpCurent = "";
    if (luna >= 3 && luna <= 5) anotimpCurent = "primavara";
    else if (luna >= 6 && luna <= 8) anotimpCurent = "vara";
    else if (luna >= 9 && luna <= 11) anotimpCurent = "toamna";
    else anotimpCurent = "iarna";

    var imaginiFiltrate = obGlobal.obImagini.imagini
        .filter(imag => imag.anotimp === anotimpCurent)
        .slice(0, 10);

    let gridAreas = '';
    let idx = 0;
    let total = imaginiFiltrate.length;
    let goale = [[1, 1], [3, 1]];
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
            if (goale.some(g => g[0] === r && g[1] === c)) {
                gridAreas += '. ';
            } else if (idx < total) {
                idx++;
                gridAreas += `img${idx} `;
            } else {
                gridAreas += '. ';
            }
        }
        gridAreas = gridAreas.trim() + ' " ';
    }
    gridAreas = '"' + gridAreas.trim().replace(/" "$/g, '') + '"';

    res.render("pagini/index", {
        ip: req.ip,
        imagini: imaginiFiltrate,
        gridAreas: gridAreas
    }
    );
}
);



app.get("/despre", function (req, res) {
    res.render("pagini/despre");
}
);



app.get("/galerie-statica", function (req, res) {
    var imaginiToate = obGlobal.obImagini.imagini.slice(0, 10);
    var gridAreas = '"img1 img2 img3" "img4 . img5" "img6 img7 img8" "img9 . img10"';
    res.render("pagini/galerie-statica", { imagini: imaginiToate, gridAreas: gridAreas });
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



function initImagini() {
    var continut = fs.readFileSync(path.join(__dirname, "resurse/json/galerie.json"), "utf-8");
    obGlobal.obImagini = JSON.parse(continut);
    var vImagini = obGlobal.obImagini.imagini;
    var caleGalerie = obGlobal.obImagini.cale_galerie;
    var caleAbs = path.join(__dirname, caleGalerie);
    var caleAbsMediu = path.join(caleAbs, "mediu");

    if (!fs.existsSync(caleAbsMediu))
        fs.mkdirSync(caleAbsMediu, { recursive: true });

    for (let imag of vImagini) {
        let [numeFis, ext] = imag.cale_fisier.split(".");
        let caleFisAbs = path.join(caleAbs, imag.cale_fisier);
        let caleFisMediuAbs = path.join(caleAbsMediu, numeFis + ".webp");

        if (!fs.existsSync(caleFisMediuAbs)) {
            sharp(caleFisAbs).resize(300).toFile(caleFisMediuAbs);
        }

        imag.fisier_mediu = "/" + path.join(caleGalerie, "mediu", numeFis + ".webp").replace(/\\/g, '/');
        imag.fisier_mare = "/" + path.join(caleGalerie, imag.cale_fisier).replace(/\\/g, '/');
    }
}

initImagini();



function compileazaScss(caleScss, caleCss) {
    let rez;
    if (!caleCss) {
        let numeFisExt = path.basename(caleScss);
        let numeFis = numeFisExt.split(".")[0];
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
    if (path.extname(numeFis) == ".scss") {
        compileazaScss(numeFis);
    }
}


fs.watch(obGlobal.folderScss, function (eveniment, numeFis) {
    if (eveniment == "change" || eveniment == "rename") {
        let caleCompleta = path.join(obGlobal.folderScss, numeFis);
        if (fs.existsSync(caleCompleta)) {
            compileazaScss(caleCompleta);
        }
    }
}
);



app.get("/eroare", function (req, res) {
    afisareEroare(res, 404, "Titlu!");
}
);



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
        });
    }

    catch (err) {

        if (err.message.includes("Cannot find module")) {
            afisareEroare(res, 404);
        }

        else {
            afisareEroare(res);
        }
    }
});



app.listen(8080);



console.log("Serverul a pornit!");