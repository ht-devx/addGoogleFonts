/*----------------------------------------------------
    
    addGoogleFonts: a plugin that quickly imports
    Google Fonts with all available styles
    (i.e. italic & bold weight variants)
    
    * Author: HT (@ht-devx)
    * v2.0.2
    * MIT License
    
    github.com/ht-devx/addGoogleFonts

----------------------------------------------------*/

window.addGoogleFonts = (googleFontsList, opts) => {
  // googleFontsList param must be valid
  if(typeof googleFontsList !== "undefined" && googleFontsList.trim() !== ""){
    let gFontsArray = [] // user input (specifies which fonts)

    let useBunny = opts && (opts.bunnyFonts === true || opts.bunnyFonts == "true") ? true : false
    let showLogs = opts && (opts.logs === true || opts.logs == "true") ? true : false

    function char(code){
      return String.fromCharCode(parseInt(code.replace(/[&#x;]/g,""),16))
    }

    /*----- CLEAN USER INPUT -----*/
    googleFontsList = googleFontsList.replaceAll(",,",",").replaceAll(", ",",").replaceAll(" ,",",").replaceAll(" , ",",")

    // capitalize first letter
    let temp = googleFontsList.split(" ")
    for(let i=0; i<temp.length; i++){
      temp[i] = `${temp[i].charAt(0).toUpperCase()}${temp[i].slice(1)}`
    }

    googleFontsList = temp.join(" ")

    /*----- MULTI [OR] SINGLE FONT(S) -----*/
    // if the string DOES contain ","
    // assume there are multiple fonts to load
    if(googleFontsList.indexOf(",") > -1){
      // if list ends with a "," -> remove it
      if(googleFontsList.slice(-1) == ","){
        googleFontsList = googleFontsList.slice(0,-1)
      }

      gFontsArray = googleFontsList.split(",")
    }

    // if string DOESN'T contain ","
    // assume that it's just one singular font
    else {
      gFontsArray.push(googleFontsList)
    }

    // remove dupes and empty vals
    gFontsArray = [...new Set(gFontsArray.filter(x => Object.keys(x).length > 0))]

    /*----- MAIN FETCH -----*/
    fetch("https://glen-api.gitlab.io/public/gfonts-latest.json")
    .then(r => r.json())
    .then(res => {

      let items = res.items
      //console.log(items)
      
      let fontsList = []
      let missingFonts = []

      if(Array.isArray(items)){
        for(let font of gFontsArray){
          let findFont = items.find(obj => obj.family === font)

          /*----- CURRENT FONT EXISTS -----*/
          if(findFont){
            let currentFont = {}
            currentFont.originalName = font

            // font name
            let fontName

            // font name: bunny
            if(useBunny){
              fontName = font.toLowerCase().replaceAll(" ","-")
            }

            // font name: gfonts
            else {
              fontName = font.replaceAll(" ","+")
            }

            currentFont.name = fontName
            // console.log(fontName)

            // IS a variable font
            if(findFont.axes){
              let varRange = findFont.axes
              if(varRange){
                if(Array.isArray(varRange)){
                  for(let axis of varRange){
                    if(axis.tag == "wght"){
                      if(axis.start && axis.end){
                        let min = axis.start
                        let max = axis.end

                        currentFont.variable = true
                        currentFont.min = min
                        currentFont.max = max

                        // variable :: bunny
                        if(useBunny){
                          let bunnyNorms = [min] // start of 'range'
                          let diff = (max - min) / 100
                          for(let i=1; i<diff; i++){
                            let last_item = bunnyNorms[bunnyNorms.length-1]
                            bunnyNorms.push(last_item + 100)
                          }
                          bunnyNorms.push(max) // end of 'range'

                          let bunnyItals = bunnyNorms.map(x => x)
                          for(let i=0; i<bunnyItals.length; i++){
                            bunnyItals[i] = `${bunnyItals[i]}i`
                          }

                          currentFont.variants = `${bunnyNorms.join(",")},${bunnyItals.join(",")}`
                        }

                        // variable :: gfonts
                        else {
                          currentFont.variants = `ital,wght@0,${min}..${max};1,${min}..${max}`
                        }
                      }
                    }
                  }
                }
              }
            }//end: is a variable font

            // IS NOT a variable font
            else {
              let wghts = findFont.variants
              if(wghts){
                if(Array.isArray(wghts)){
                  
                  let weights = []
                  let italics = []
                  
                  // clean weights
                  for(let wght of wghts){
                    // "regular" -> "400"
                    if(wght.trim() == "regular"){
                      let index = wghts.findIndex(variant => variant.trim() === "regular")
                      if(index > -1){
                        wghts[index] = "400"
                      }
                    }
                    
                    // filter out italics
                    if(wght.trim().indexOf("italic") > -1){
                      wghts = wghts.filter(variant => !variant.includes("italic"))
                    }
                  }

                  // add to weights & italics
                  for(let wght of wghts){
                    // add each variant :: bunny
                    if(useBunny){
                      weights = wghts.map(x => x)
                      italics.push(`${wght}i`)
                    }

                    // add each variant :: gfonts
                    else {
                      weights.push(`0,${wght}`)
                      italics.push(`1,${wght}`)
                    }
                  }

                  // combine weights & italics
                  if(useBunny){
                    currentFont.variants = `${weights.join(",")},${italics.join(",")}`
                  } else {
                    currentFont.variants = `ital,wght@${weights.join(";")};${italics.join(";")}`
                  }

                  // console.log(weights)
                  // console.log(italics)
                }//end: list of weights is an array

                currentFont.variable = false
                currentFont.staticWeights = wghts
              }//end: has list of weights
            }//end: is NOT a variable font

            fontsList.push(currentFont)
            // console.log(currentFont)
          }// end: font exists
          
          /*----- CURRENT FONT DOESN'T EXIST -----*/
          else {
            missingFonts.push(font)
          }
        }//end: loop through fonts (user input)

        /*----- AT LEAST 1 FONT FOUND -----*/
        // therefore add the things
        if(fontsList.length){
          // combine processed font names with their variants
          // i.e. joinedFonts contains an array of each font's str
          let joinedFonts = []
          for(let font of fontsList){
            let str = `${font.name}:${font.variants}`
            joinedFonts.push(str)

            // show logs (optional)
            if(showLogs){
              console.info(`${char("AB")} ${font.originalName} ${char("BB")} ${!font.variable ? "is NOT" : "is"} a variable font: ${font.variable ? font.min + " to " + font.max : font.staticWeights ? font.staticWeights.join(", ") + " only" : ""}`)
            }
          }
          let sheetLink = ""

          // if: bunny fonts
          if(opts && opts.bunnyFonts === true){
            if(!document.querySelector("link[rel='preconnect'][href*='//fonts.bunny.net']")){
              let preconnect = document.createElement("link")
              preconnect.rel = "preconnect"
              preconnect.href = "https://fonts.bunny.net"
              document.head.append(preconnect)
            }
            
            sheetLink = `https://fonts.bunny.net/css?family=${joinedFonts.join("|")}&display=swap`
          }

          // if: google fonts
          else {
            if(!document.querySelector("link[rel='preconnect'][href*='//fonts.googleapis.com']")){
              let preconnect1 = document.createElement("link")
              preconnect1.rel = "preconnect"
              preconnect1.href = "https://fonts.googleapis.com"
              document.head.append(preconnect1)
            }

            if(!document.querySelector("link[rel='preconnect'][href*='//fonts.gstatic.com'][crossorigin]")){
              let preconnect2 = document.createElement("link")
              preconnect2.rel = "preconnect"
              preconnect2.href = "https://fonts.gstatic.com"
              preconnect2.crossOrigin = ""
              document.head.append(preconnect2)
            }

            let joinedFonts = []
            for(let font of fontsList){
              let str = `${font.name}:${font.variants}`
              joinedFonts.push(str)
            }
            
            sheetLink = `https://fonts.googleapis.com/css2?family=${joinedFonts.join("&family=")}&display=swap`
          }

          // console.log(sheetLink)
          let addSheet = document.createElement("link")
          addSheet.href = sheetLink
          addSheet.rel = "stylesheet"
          document.head.append(addSheet)
        }//end: at least 1 font found

        // if any font(s) cannot be found, log it (optional)
        if(missingFonts.length && showLogs){
          for(let font of missingFonts){
            console.warn(`${char("AB")} ${font} ${char("BB")} does not exist on Google Fonts`)
          }
        }
      }//end: if fetched "items" is an array
    }).catch(err => console.error(err))
  }//end: googleFontsList is valid
}//end addGoogleFonts func