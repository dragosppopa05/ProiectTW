window.onload = function() {
    document.getElementById("inp-pret").onchange = function() {
        let valoare = this.value.trim();
        document.getElementById("infoRange").innerHTML = `(${valoare})`; //pentru o cerinta bonus, va trebui sa facem sa se modifice valoarea in timp ce derulam, nu doar la release.
    }

    document.getElementById("filtrare").onclick = function() {
        let inputNume = document.getElementById("inp-nume").value.trim().toLowerCase();

        let grupRadio= document.getElementsByName("gr_rad");
        let caloriiMin, caloriiMax, suntToate = false;
        for (let rad of grupRadio) {
            if (rad.checked) {
                if (rad.value != "toate") {
                    [caloriiMin, caloriiMax] = rad.value.split(":");
                    caloriiMin = parseInt(caloriiMin);
                    caloriiMax = parseInt(caloriiMax);
                    let caloriiProdus = parseInt(produs.getElementsByClassName("val-calorii")[0].innerHTML.trim());
                }
                else {
                    suntToate = true;
                }
                break;
            }
        }

        let inputPretMin = parseFloat(document.getElementById("inp-pret").value.trim());

        let inputCategorie = document.getElementById("inp-categorie").value.trim().toLowerCase(); //nu folosim .value pentru select multiplu.

        let produse = document.getElementsByClassName("produs");
        for (let produs of produse) {
            produs.style.display = "none";

            let nume = produs.getElementsByClassName("val-nume")[0].innerHTML.trim().toLowerCase();
            let conditie_1 = nume.includes(inputNume);

            let calorii = parseInt(produs.getElementsByClassName("val-calorii")[0].innerHTML.trim());
            let conditie_2 = (calorii >= caloriiMin && calorii < caloriiMax) || suntToate;

            let pret = parseFloat(produs.getElementsByClassName("val-pret")[0].innerHTML.trim());
            let conditie_3 = pret >= inputPretMin;

            let categorie = produs.getElementsByClassName("val-categorie")[0].innerHTML.trim().toLowerCase()
                            == inputCategorie || inputCategorie == "toate";
            let conditie_4 = categorie;

            if (conditie_1 && conditie_2 && conditie_3 && conditie_4) { //aici vor fi toate cele 8 conditii din cerinta, si pentru fiecare va trebui sa dam copy + paste pentru codul de la cele anterioare si sa mai modificam putin.
                produs.style.display = "block";
                //produseAfisate = true; - variabila definita initial in afara if-ului, pentru o alta cerinta bonus - putem face si cu un contor cerinta bonus respectiva (mai bine cu contor, pentru a face si bonusul 3, si bonusul 15).
            }
        }
    }

    document.getElementById("resetare").onclick = function() {
        document.getElementById("inp-nume").value="";
        document.getElementById("inp-pret").value="0";
        document.getElementById("infoRange").innerHTML="(0)";
        document.getElementById("inp-categorie").value="toate";
        document.getElementById("i_rad4").checked=true;

        //aici mai este nevoie de un if cu mesajul de confirmare pentru resetare destinat utilizatorului.

        let produse = document.getElementsByClassName("produs");
        for (let produs of produse) {
            produs.style.display = "block";
        }
    }

    function sorteaza(semn) {
        let produse = document.getElementsByClassName("produs");
        let vProduse = Array.from(produse);
        vProduse.sort(function (a, b) {
            let pretA = parseFloat(a.getElementsByClassName("val-pret")[0].innerHTML.trim());
            let pretB = parseFloat(b.getElementsByClassName("val-pret")[0].innerHTML.trim());
            if (pretA == pretB) {
                let numeA = a.getElementsByClassName("val-nume")[0].innerHTML.trim().toLowerCase();
                let numeB = b.getElementsByClassName("val-nume")[0].innerHTML.trim().toLowerCase();
                return semn * numeA.localeCompare(numeB);
            }
            return semn * (pretA - pretB);
        }
        );

        for (let produs of vProduse) {
            produs.parentElement.appendChild(produs);
        }
    }

    document.getElementById("sortCrescNume").onclick = function() {
        sorteaza(1);
    }

    document.getElementById("sortDescrescNume").onclick = function() {
        sorteaza(-1);
    }

    window.onkeydown = function (eveniment) {
        if (eveniment.key == "c" && eveniment.altKey) {
            let produse = document.getElementsByClassName("produs");
            let suma=0;
            for (let produs of produse) {
                if (produs.style.display != "none") {
                    suma += parseFloat(produs.getElementsByClassName("val-pret")[0].innerHTML.trim());
                }
            }
            let p = document.getElementById("infoSuma");
            if (!p) {
                p = document.createElement("p");
                p.innerHTML = suma;
                p.id="infoSuma";
                let sectiuneProduse = document.getElementById("produse");
                sectiuneProduse.parentElement.insertBefore(p, sectiuneProduse);
                this.setTimeout(function() {
                    let p1 = document.getElementById("infoSuma");
                    p1.remove();
                }, 2000 //trebuie sa apara ca o notificare, deci cu position: fixed; in CSS, fara sa ne strice layout-ul.
                );
            }
            else {
                p.innerHTML = suma;
            }
        }
    }
}