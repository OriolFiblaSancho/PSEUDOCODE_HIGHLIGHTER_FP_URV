$ Fitxer de prova del ressaltat (tret dels apunts T1-T5)
algorisme programa_exemple
const
    PREU_HORA ← 30
fconst
tipus
    data_t: registre
        dia, mes, any: enter
    fregistre
ftipus
var
    n_hores, cost_final: enters   $ Només s'admetran hores senceres
    dades: taula [MAX_FIL][MAX_COL] d’enters
    lletra: caràcter
    trobat, iguals: booleà
    fit: fitxer
fvar
inici
    escriure ("El preu per hora és ", PREU_HORA, " eur")
    llegir (n_hores)
    cost_final <- n_hores * PREU_HORA
    lletra ← 'a'; trobat := fals
    si (n mod 2 = 0) i (n ≠ 3) llavors
        escriure ("parell")
    sinó
        escriure ("senar")
    fsi
    i ← 0
    mentre (no trobat i i < n_elements) fer
        si (dades[i] ≥ 10 o dades[i] ≤ -1) llavors trobat ← cert fsi
        i ← i + 1
    fmentre
    per i ← 0 fins n-1 pas 2 fer
        escriure (dades[i])
    fper
    fer
        llegir (den)
    mentre (den = 0)
    opció (num_e)
        1: escriure ("Dilluns")
        6,7: escriure ("Cap de setmana")
        altre cas: escriure ("Valor no vàlid")
    fopció
    fit ← obrir_fitxer ("dades.txt", "L")
    mentre (no final_fitxer(fit)) fer
        llegir_fitxer (fit, lletra)
    fmentre
    tancar_fitxer (fit)
falgorisme

acció introduir_data (var d: data_t)
inici
    llegir (d->dia); escriure (d.mes)
facció

funció val_abs (n: enter) retorna enter
var abs: enter fvar
inici
    si (n < 0) llavors abs ← -n sinó abs ← n fsi
    retorna (abs)
ffunció
