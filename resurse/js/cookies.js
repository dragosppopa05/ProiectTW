function setCookie(nume, val, timpExpirare){
    d = new Date();
    d.setTime(d.getTime() + timpExpirare);
    document.cookie=`${nume}=${val}; expires=${d.toUTCString()}`;
}

function getCookie(nume){
    vectorParametri=document.cookie.split(";");
    for (let parametru of vectorParametri) {
        if (parametru.trim().startsWith(nume + "="))
            return parametru.split("=")[1];
    }
    return null;
}

function deleteCookie(nume){
    console.log(`${nume}; expires=${(new Date()).toUTCString()}`);
    document.cookie=`${nume}=0; expires=${(new Date()).toUTCString()}`;
}


window.addEventListener("load", function(){
    if (getCookie("acceptat_banner")) {
        document.getElementById("banner").style.display="none";
    }

    this.document.getElementById("ok_cookies").onclick=function() {
        setCookie("acceptat_banner",true,60000);
        document.getElementById("banner").style.display="none";
    }
}
);