window.onload = function() {

    function valideazaInputuri() {
        let inputNume = document.getElementById("inp-nume").value.trim();
        if (/\d/.test(inputNume)) {
            alert("Numele nu poate conține cifre!");
            return false;
        }
        return true;
    }

    function aplicaFiltre() {
        let inputNume = document.getElementById("inp-nume").value.trim().toLowerCase();
        let grupRadio = document.getElementsByName("gr_rad");
        let caloriiMin, caloriiMax, suntToate = false;
        for (let rad of grupRadio) {
            if (rad.checked) {
                if (rad.value != "toate") {
                    [caloriiMin, caloriiMax] = rad.value.split(":");
                    caloriiMin = parseInt(caloriiMin);
                    caloriiMax = parseInt(caloriiMax);
                } else {
                    suntToate = true;
                }
                break;
            }
        }

        let inputPretMin = parseFloat(document.getElementById("inp-pret").value.trim());
        let inputTip = document.getElementById("inp-tip-produs").value.trim().toLowerCase();

        let ingredienteFiltru = [];
        let checkIngrediente = document.getElementsByClassName("chk-ingredient");
        for (let check of checkIngrediente) {
            if (check.checked) {
                let ingredient = check.value;
                let radiouri = document.getElementsByName("rad_" + ingredient);
                let intentie = "are";
                for (let rad of radiouri) {
                    if (rad.checked) {
                        intentie = rad.value;
                        break;
                    }
                }
                ingredienteFiltru.push({ingredient, intentie});
            }
        }
        let inputDiabetici = document.getElementById("inp-diabetici").checked;
        let inputDescriere = document.getElementById("inp-descriere").value.trim().toLowerCase();

        let modSelectare = document.getElementById("inp-mod-prezentare");
        let optiuniSelectate = modSelectare.selectedOptions;
        let moduriSelectare = [];
        for (let optiune of optiuniSelectate) {
            moduriSelectare.push(optiune.value.toLowerCase());
        }

        let produse = document.getElementsByClassName("produs");
        for (let produs of produse) {
            produs.style.display = "none";

            let nume = produs.getElementsByClassName("val-nume")[0].innerHTML.trim().toLowerCase();
            let conditie_1 = inputNume === "" || distanta_editare(nume, inputNume) <= 2;

            let calorii = parseInt(produs.getElementsByClassName("val-calorii")[0].innerHTML.trim());
            let conditie_2 = (calorii >= caloriiMin && calorii < caloriiMax) || suntToate;

            let pret = parseFloat(produs.getElementsByClassName("val-pret")[0].innerHTML.trim());
            let conditie_3 = pret >= inputPretMin;

            let tipProdus = produs.getElementsByClassName("val-tip-produs")[0].innerHTML.trim().toLowerCase();
            let conditie_4 = (tipProdus === inputTip || inputTip === "toate");

            let ingredienteProdus = produs.getElementsByClassName("val-ingrediente")[0].innerHTML.trim().toLowerCase();
            let conditie_5 = true;
            for (let filtru of ingredienteFiltru) {
                let contine = ingredienteProdus.includes(filtru.ingredient);
                if (filtru.intentie === "are" && !contine) { conditie_5 = false; break; }
                if (filtru.intentie === "nu are" && contine) { conditie_5 = false; break; }
            }

            let esteDiabetic = produs.getElementsByClassName("val-pentru-diabetici")[0].innerHTML.trim() === "true";
            let conditie_6 = !inputDiabetici || esteDiabetic;

            let descriereProdus = produs.getElementsByClassName("val-descriere")[0].innerHTML.trim().toLowerCase();
            let conditie_7 = inputDescriere === "" || descriereProdus.includes(inputDescriere);

            let modPrezentare = produs.getElementsByClassName("val-mod-prezentare")[0].innerHTML.trim().toLowerCase();
            let conditie_8 = moduriSelectare.length === 0 || moduriSelectare.includes(modPrezentare);

            if (conditie_1 && conditie_2 && conditie_3 && conditie_4 && conditie_5 && conditie_6 && conditie_7 && conditie_8) {
                produs.style.display = "block";
            }
        }
    }

    document.addEventListener('input', function(eveniment) {
        const element = eveniment.target;
        if (element.id === 'inp-nume' || element.id === 'inp-pret' || element.id === 'inp-descriere') {
            aplicaFiltre();
        }
    }
    );

    document.addEventListener('change', function(eveniment) {
        const element = eveniment.target;
        if (element.matches('input[type="radio"][name="gr_rad"]') ||
            element.matches('.chk-ingredient') ||
            element.matches('input[type="radio"][name^="rad_"]') ||
            element.id === 'inp-tip-produs' ||
            element.id === 'inp-mod-prezentare' ||
            element.id === 'inp-diabetici') {
            aplicaFiltre();
        }
    }
    );

    document.getElementById("inp-descriere").oninput = function() {
        let textarea = this;
        if (textarea.value === "" || textarea.value.trim() !== "") {
            textarea.classList.remove("is-invalid");
        }
        else {
            textarea.classList.add("is-invalid");
        }
    }

    document.getElementById("inp-pret").oninput = function() {
        let valoare = this.value.trim();
        document.getElementById("infoRange").innerHTML = `(${valoare})`;
    }

    document.getElementById("filtrare").onclick = function() {
        if (!valideazaInputuri()) return;

        aplicaFiltre();
    }

    document.getElementById("resetare").onclick = function() {
        if (confirm("Ești sigur că vrei să resetezi toate filtrele și sortarea?")) {
            document.getElementById("inp-nume").value = "";

            let sliderPret = document.getElementById("inp-pret");
            let pretMin = sliderPret.min;
            sliderPret.value = pretMin;
            document.getElementById("infoRange").innerHTML = "(" + pretMin + ")";
            
            document.getElementById("inp-tip-produs").value = "toate";
            document.getElementById("inp-descriere").value = "";
            document.getElementById("inp-diabetici").checked = false;
            document.getElementById("inp-mod-prezentare").selectedIndex = -1;
            
            let radiouri = document.getElementsByName("gr_rad");
            for (let rad of radiouri) {
                rad.checked = rad.value === "toate";
            }
            
            let checkIngrediente = document.getElementsByClassName("chk-ingredient");
            for (let check of checkIngrediente) {
                check.checked = false;
            }
            
            let radioIngrediente = document.querySelectorAll('input[name^="rad_"]');
            for (let rad of radioIngrediente) {
                if (rad.value === "are") rad.checked = true;
            }
            
            let produse = document.getElementsByClassName("produs");
            for (let produs of produse) {
                produs.style.display = "block";
            }
            
            let container = document.querySelector(".grid-produse");
            let produseArray = Array.from(produse);
            produseArray.sort((a, b) => {
                let idA = parseInt(a.id.split("-")[1]);
                let idB = parseInt(b.id.split("-")[1]);
                return idA - idB;
            }
            );
            for (let produs of produseArray) {
                container.appendChild(produs);
            }
        }
    }

    function distanta_editare(a, b) { // se mai numeste si distanta Levenshtein.
        const matrice = [];
        for (let i = 0; i <= b.length; i++) {
            matrice[i] = [i];
        }

        for (let j = 0; j <= a.length; j++) {
            matrice[0][j] = j;
        }
        
        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                if (b.charAt(i - 1) === a.charAt(j - 1)) {
                    matrice[i][j] = matrice[i - 1][j - 1];
                }
                else {
                    matrice[i][j] = Math.min(
                        matrice[i - 1][j - 1] + 1,
                        matrice[i][j - 1] + 1,
                        matrice[i - 1][j] + 1
                    );
                }
            }
        }
        return matrice[b.length][a.length];
    }

    function sorteaza(semn) {
        let produse = document.getElementsByClassName("produs");
        let vProduse = Array.from(produse);
        vProduse.sort(function (a, b) {
            let caloriiA = parseInt(a.getElementsByClassName("val-calorii")[0].innerHTML.trim());
            let caloriiB = parseInt(b.getElementsByClassName("val-calorii")[0].innerHTML.trim());
            let pretA = parseFloat(a.getElementsByClassName("val-pret")[0].innerHTML.trim());
            let pretB = parseFloat(b.getElementsByClassName("val-pret")[0].innerHTML.trim());
            let raportA = caloriiA / pretA;
            let raportB = caloriiB / pretB;
            if (raportA !== raportB) {
                return semn * (raportA - raportB);
            }

            let tipA = a.getElementsByClassName("val-tip-produs")[0].innerHTML.trim().toLowerCase();
            let tipB = b.getElementsByClassName("val-tip-produs")[0].innerHTML.trim().toLowerCase();
            return semn * tipA.localeCompare(tipB);
        }
        );

        for (let produs of vProduse) {
            produs.parentElement.appendChild(produs);
        }
    }

    document.getElementById("sortCrescNume").onclick = function() {
        if (!valideazaInputuri()) return;

        sorteaza(1);
    }

    document.getElementById("sortDescrescNume").onclick = function() {
        if (!valideazaInputuri()) return;

        sorteaza(-1);
    }

    document.getElementById("calculeaza").onclick = function() {
        if (!valideazaInputuri()) return;

        let produse = document.getElementsByClassName("produs");
        let maxim = 0;
        for (let produs of produse) {
            if (produs.style.display !== "none") {
                let pret = parseFloat(produs.getElementsByClassName("val-pret")[0].innerHTML.trim());
                if (pret > maxim) {
                    maxim = pret;
                }
            }
        }
        
        let notificare = document.createElement("div");
        notificare.id = "notificare-suma";
        notificare.innerHTML = "Prețul maxim: " + maxim + " lei";
        
        document.body.appendChild(notificare);
        
        setTimeout(function() {
            notificare.remove();
        }, 2000);
    }

    window.onkeydown = function (eveniment) {
        if (eveniment.key == "c" && eveniment.altKey) {
            let produse = document.getElementsByClassName("produs");
            let suma = 0;
            for (let produs of produse) {
                if (produs.style.display != "none") {
                    suma += parseFloat(produs.getElementsByClassName("val-pret")[0].innerHTML.trim());
                }
            }

            let p = document.getElementById("infoSuma");
            if (!p) {
                p = document.createElement("p");
                p.id = "infoSuma";
                document.body.appendChild(p);
                setTimeout(function() {
                    p.remove();
                }, 2000);
            }
            p.innerHTML = "Suma prețurilor: " + suma + " lei";
        }
    }
}