# PSEUDOCODE_HIGHLIGHTER_FP_URV

Extensión de VS Code que resalta la sintaxis del pseudocódigo (en catalán) que se usa en las clases de **Fundamentos de la Programación** de la **URV** (Universitat Rovira i Virgili, Tarragona).

Proyecto de estudiante, no oficial de la URV.

## Instalación en VS Code

1. Descarga el fichero `.vsix` de la [última release](https://github.com/OriolFiblaSancho/PSEUDOCODE_HIGHLIGHTER_FP_URV/releases/latest).
2. En VS Code, abre la vista de extensiones (`Ctrl+Shift+X`).
3. Pulsa el menú `···` de arriba a la derecha y elige **Install from VSIX...** (*Instalar desde VSIX...*).
4. Selecciona el fichero descargado.

También se puede instalar desde la terminal, en la carpeta donde esté el fichero:

```bash
code --install-extension pseudocodi-fpi-0.1.2.vsix
```

## Uso

Abre o crea un fichero con extensión `.psc` o `.alg` y el resaltado se activa solo. En cualquier otro fichero, haz clic en el lenguaje de la barra de estado (abajo a la derecha) y elige **Pseudocodi FPI**.

También funciona en Markdown, tanto en el editor como en la vista previa (`Ctrl+Shift+V`). El bloque tiene que llevar una de estas etiquetas: `pseudocodi`, `pseudocodigo`, `pseudocode`, `psc` o `alg`. Por ejemplo:

````markdown
```pseudocodi
n ← n + 1   $ Comentari
```
````

Así se ve (imagen generada con el resaltado de la extensión):

<img src="ejemplo.png" width="430" alt="Algorisme de ejemplo en pseudocódigo, con palabras clave, tipos, textos y comentarios coloreados">

Los colores exactos dependen de tu tema de VS Code. En la web de GitHub el pseudocódigo no se colorea, porque GitHub no usa las extensiones de VS Code.

Hay un ejemplo más completo en [`ejemplo.psc`](ejemplo.psc).

## Qué reconoce

- **Comentarios:** `$`
- **Asignación:** `←`, `<-`, `:=`
- **Comparación:** `=`, `≠`, `≤`, `≥`, `<>`, `!=`, `<=`, `>=`, `<`, `>`
- **Declaraciones:** `algorisme`, `const`, `var`, `tipus`, `registre`, `acció`, `funció … retorna`
- **Control:** `si … llavors … sinó … fsi`, `mentre … fer … fmentre`, `fer … mentre`, `per … fins … pas … fer … fper`, `opció … altre cas … fopció`
- **Tipos:** `enter`, `real`, `booleà`, `caràcter`, `cadena`, `fitxer`, `taula`
- **Entrada/salida y ficheros:** `llegir`, `escriure`, `obrir_fitxer`, `llegir_fitxer`, `escriure_fitxer`, `final_fitxer`, `tancar_fitxer`

**Limitación:** `i` y `o` se marcan como operadores lógicos según lo que tienen alrededor, para no confundirlos con variables como la `i` de un bucle. En algún caso raro puede fallar.

## Desarrollo

La gramática se genera desde `syntaxes/gen.mjs`; no edites a mano `pseudocodi.tmLanguage.json`.

```bash
node syntaxes/gen.mjs                                                # regenerar la gramática
npm i --no-save vscode-textmate vscode-oniguruma markdown-it && node check.mjs   # comprobarla
npx @vscode/vsce package --skip-license                              # crear el .vsix
```
