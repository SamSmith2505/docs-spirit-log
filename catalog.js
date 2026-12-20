/* Built-in bottle catalogue, used to fill in the "Add a bottle" form.
   Row format:  Name|Producer|Age|ABV|Region|Style|Cask or agave
   Region and style fall back to the group's defaults when left blank.
   Strengths are the common US bottlings; always worth a glance at the label. */
(() => {
const out = [];
const add = (c, co, r, s, rows) => rows.split('\n').forEach(line => {
  line = line.trim(); if (!line) return;
  const [n, p, a, v, r2, s2, x] = line.split('|');
  out.push({ n, p, c, co, r: r2 || r, s: s2 || s, a: a ? +a : '', v: v ? +v : '', x: x || '' });
});

add('Bourbon', 'USA', 'Kentucky', 'Kentucky straight bourbon', `
Buffalo Trace|Buffalo Trace||45
Eagle Rare 10|Buffalo Trace|10|45
Blanton's Original Single Barrel|Buffalo Trace||46.5||Single barrel bourbon
W.L. Weller Special Reserve|Buffalo Trace||45||Wheated bourbon
W.L. Weller Antique 107|Buffalo Trace||53.5||Wheated bourbon
W.L. Weller 12|Buffalo Trace|12|45||Wheated bourbon
E.H. Taylor Small Batch|Buffalo Trace||50||Bottled-in-bond bourbon
Elmer T. Lee Single Barrel|Buffalo Trace||45||Single barrel bourbon
Pappy Van Winkle 15|Old Rip Van Winkle|15|53.5||Wheated bourbon
Pappy Van Winkle 20|Old Rip Van Winkle|20|45.2||Wheated bourbon
Van Winkle Special Reserve 12 Lot B|Old Rip Van Winkle|12|45.2||Wheated bourbon
Maker's Mark|Maker's Mark||45||Wheated bourbon
Maker's Mark 46|Maker's Mark||47||Wheated bourbon|French oak staves
Woodford Reserve|Woodford Reserve||45.2
Woodford Reserve Double Oaked|Woodford Reserve||45.2|||Second toasted barrel
Knob Creek 9|Jim Beam|9|50
Knob Creek 12|Jim Beam|12|50
Baker's 7|Jim Beam|7|53.5||Single barrel bourbon
Basil Hayden|Jim Beam||40
Jim Beam White Label|Jim Beam||40
Wild Turkey 101|Wild Turkey||50.5
Wild Turkey Rare Breed|Wild Turkey||58.4||Barrel proof bourbon
Russell's Reserve 10|Wild Turkey|10|45
Russell's Reserve Single Barrel|Wild Turkey||55||Single barrel bourbon
Four Roses Bourbon|Four Roses||40
Four Roses Small Batch|Four Roses||45
Four Roses Single Barrel|Four Roses||50||Single barrel bourbon
Four Roses Small Batch Select|Four Roses||52
Elijah Craig Small Batch|Heaven Hill||47
Evan Williams Black Label|Heaven Hill||43
Evan Williams Bottled-in-Bond|Heaven Hill||50||Bottled-in-bond bourbon
Evan Williams Single Barrel|Heaven Hill||43.3||Single barrel bourbon
Henry McKenna Single Barrel 10|Heaven Hill|10|50||Bottled-in-bond bourbon
Larceny Small Batch|Heaven Hill||46||Wheated bourbon
Old Forester 86 Proof|Old Forester||43
Old Forester 100 Proof|Old Forester||50
Old Forester 1920 Prohibition Style|Old Forester||57.5
Old Forester 1910 Old Fine Whisky|Old Forester||46.5|||Second heavily charred barrel
Angel's Envy|Angel's Envy||43.3|||Port wine cask finish
Bulleit Bourbon|Bulleit||45
Michter's US*1 Small Batch Bourbon|Michter's||45.7
Michter's 10 Year Bourbon|Michter's|10|47.2||Single barrel bourbon
Old Grand-Dad Bonded|Jim Beam||50||Bottled-in-bond bourbon
Old Grand-Dad 114|Jim Beam||57
Noah's Mill|Willett||57.15
Rowan's Creek|Willett||50.05
Willett Pot Still Reserve|Willett||47
1792 Small Batch|Barton 1792||46.85
Old Ezra 7 Barrel Strength|Lux Row|7|58.5
New Riff Bottled in Bond|New Riff||50||Bottled-in-bond bourbon
Jack Daniel's Old No. 7|Jack Daniel's||40|Tennessee|Tennessee whiskey
Jack Daniel's Single Barrel Select|Jack Daniel's||47|Tennessee|Tennessee whiskey
Gentleman Jack|Jack Daniel's||40|Tennessee|Tennessee whiskey
George Dickel No. 12|George Dickel||45|Tennessee|Tennessee whisky
Uncle Nearest 1856|Uncle Nearest||50|Tennessee|Tennessee whiskey
Garrison Brothers Small Batch|Garrison Brothers||47|Texas|Texas straight bourbon
Woodinville Straight Bourbon|Woodinville||45|Washington|Straight bourbon
`);

add('Rye', 'USA', 'Kentucky', 'Straight rye', `
Rittenhouse Rye|Heaven Hill||50||Bottled-in-bond straight rye
Sazerac Rye|Buffalo Trace||45
Pikesville Rye|Heaven Hill|6|55
Wild Turkey 101 Rye|Wild Turkey||50.5
Russell's Reserve 6 Rye|Wild Turkey|6|45
Knob Creek Rye|Jim Beam||50
Old Overholt Bonded|Jim Beam||50||Bottled-in-bond straight rye
Elijah Craig Straight Rye|Heaven Hill||47
Old Forester Rye|Old Forester||50
Michter's US*1 Single Barrel Rye|Michter's||42.4
Angel's Envy Rye|Angel's Envy||50|||Rum cask finish
New Riff Rye Bottled in Bond|New Riff||50||Bottled-in-bond straight rye
Bulleit Rye|Bulleit||45|Indiana
George Dickel Rye|George Dickel||45|Indiana
Templeton Rye 4|Templeton|4|40|Iowa
WhistlePig 10|WhistlePig|10|50|Vermont
WhistlePig PiggyBack 6|WhistlePig|6|48.28|Vermont
Sagamore Spirit Rye|Sagamore Spirit||41.5|Maryland
High West Double Rye|High West||46|Utah|Blend of straight ryes
`);
add('Rye', 'Canada', 'Ontario', 'Canadian rye', `
Lot No. 40|Hiram Walker||43
`);

add('Scotch', 'Scotland', 'Islay', 'Single malt', `
Lagavulin 16|Lagavulin|16|43|||Ex-bourbon & sherry
Lagavulin 8|Lagavulin|8|48
Laphroaig 10|Laphroaig|10|43|||Ex-bourbon
Laphroaig Quarter Cask|Laphroaig||48|||Quarter casks
Ardbeg 10|Ardbeg|10|46|||Ex-bourbon
Ardbeg Uigeadail|Ardbeg||54.2|||Ex-bourbon & sherry
Ardbeg Corryvreckan|Ardbeg||57.1
Ardbeg An Oa|Ardbeg||46.6
Bowmore 12|Bowmore|12|40
Bowmore 15|Bowmore|15|43|||Sherry cask finish
Bruichladdich The Classic Laddie|Bruichladdich||50
Port Charlotte 10|Bruichladdich|10|50
Caol Ila 12|Caol Ila|12|43
Bunnahabhain 12|Bunnahabhain|12|46.3|||Sherry & bourbon
Kilchoman Machir Bay|Kilchoman||46
`);
add('Scotch', 'Scotland', 'Islands', 'Single malt', `
Talisker 10|Talisker|10|45.8|Isle of Skye
Talisker Storm|Talisker||45.8|Isle of Skye
Highland Park 12|Highland Park|12|43|Orkney||Sherry-seasoned oak
Highland Park 18|Highland Park|18|43|Orkney||Sherry-seasoned oak
Arran 10|Arran|10|46|Isle of Arran
Jura 10|Jura|10|40|Isle of Jura
Tobermory 12|Tobermory|12|46.3|Isle of Mull
Ledaig 10|Tobermory|10|46.3|Isle of Mull
`);
add('Scotch', 'Scotland', 'Speyside', 'Single malt', `
The Macallan 12 Sherry Oak|The Macallan|12|43|||Sherry-seasoned oak
The Macallan 12 Double Cask|The Macallan|12|43|||American & European sherry oak
The Macallan 18 Sherry Oak|The Macallan|18|43|||Sherry-seasoned oak
Glenfiddich 12|Glenfiddich|12|40
Glenfiddich 15 Solera|Glenfiddich|15|40|||Solera vat
Glenfiddich 18|Glenfiddich|18|40
The Glenlivet 12|The Glenlivet|12|40
The Glenlivet 15 French Oak Reserve|The Glenlivet|15|40|||French oak
The Glenlivet 18|The Glenlivet|18|43
The Balvenie 12 DoubleWood|The Balvenie|12|43|||Bourbon then sherry
The Balvenie 14 Caribbean Cask|The Balvenie|14|43|||Rum cask finish
Aberlour 12 Double Cask|Aberlour|12|40|||Bourbon & sherry
Aberlour A'bunadh|Aberlour|||||Oloroso sherry, cask strength
Glenfarclas 12|Glenfarclas|12|43|||Sherry
Glenfarclas 15|Glenfarclas|15|46|||Sherry
Glenfarclas 105|Glenfarclas||60|||Sherry, cask strength
Craigellachie 13|Craigellachie|13|46
Mortlach 12|Mortlach|12|43.4
Cragganmore 12|Cragganmore|12|40
Glen Grant 12|Glen Grant|12|43
Benriach The Original Ten|Benriach|10|43
Monkey Shoulder|William Grant & Sons||43||Blended malt
`);
add('Scotch', 'Scotland', 'Highlands', 'Single malt', `
Glenmorangie The Original|Glenmorangie|||||Ex-bourbon
Glenmorangie Lasanta 12|Glenmorangie|12|43|||Sherry cask finish
Glenmorangie Quinta Ruban 14|Glenmorangie|14|46|||Port cask finish
Glenmorangie Nectar d'Or|Glenmorangie||46|||Sauternes cask finish
Glenmorangie Signet|Glenmorangie||46
Oban 14|Oban|14|43
The Dalmore 12|The Dalmore|12|40|||Bourbon & sherry
The Dalmore 15|The Dalmore|15|40|||Sherry
Dalwhinnie 15|Dalwhinnie|15|43
GlenDronach 12|GlenDronach|12|43|||Pedro Ximénez & oloroso sherry
GlenDronach 15 Revival|GlenDronach|15|46|||Pedro Ximénez & oloroso sherry
GlenDronach 18 Allardice|GlenDronach|18|46|||Oloroso sherry
Clynelish 14|Clynelish|14|46
Old Pulteney 12|Old Pulteney|12|40
Glengoyne 12|Glengoyne|12|43
Aberfeldy 12|Aberfeldy|12|40
Deanston 12|Deanston|12|46.3
Tomatin 12|Tomatin|12|43
Springbank 10|Springbank|10|46|Campbeltown
Springbank 15|Springbank|15|46|Campbeltown||Sherry
Longrow Peated|Springbank||46|Campbeltown
Kilkerran 12|Glengyle|12|46|Campbeltown
Glen Scotia Double Cask|Glen Scotia||46|Campbeltown
Auchentoshan 12|Auchentoshan|12|40|Lowlands
Auchentoshan Three Wood|Auchentoshan||43|Lowlands||Bourbon, oloroso & PX sherry
Glenkinchie 12|Glenkinchie|12|43|Lowlands
`);
add('Scotch', 'Scotland', '', 'Blended Scotch', `
Johnnie Walker Black Label|Johnnie Walker|12|40
Johnnie Walker Double Black|Johnnie Walker||40
Johnnie Walker Green Label|Johnnie Walker|15|43||Blended malt
Johnnie Walker Blue Label|Johnnie Walker||40
Chivas Regal 12|Chivas Brothers|12|40
Chivas Regal 18|Chivas Brothers|18|40
Dewar's 12|Dewar's|12|40
The Famous Grouse|The Famous Grouse||40
Compass Box The Peat Monster|Compass Box||46||Blended malt
`);

add('Irish', 'Ireland', 'Co. Cork', 'Single pot still', `
Redbreast 12|Midleton|12|40|||Bourbon & oloroso sherry
Redbreast 15|Midleton|15|46|||Bourbon & oloroso sherry
Redbreast Lustau Edition|Midleton||46|||Lustau oloroso sherry finish
Green Spot|Midleton||40
Yellow Spot 12|Midleton|12|46|||Bourbon, sherry & Málaga
Powers John's Lane 12|Midleton|12|46
Jameson|Midleton||40||Blended Irish whiskey
Jameson Black Barrel|Midleton||40||Blended Irish whiskey
Midleton Very Rare|Midleton||40||Blended Irish whiskey
`);
add('Irish', 'Ireland', '', 'Blended Irish whiskey', `
Bushmills Original|Bushmills||40|Co. Antrim
Bushmills Black Bush|Bushmills||40|Co. Antrim||Oloroso sherry
Bushmills 10|Bushmills|10|40|Co. Antrim|Single malt
Bushmills 16|Bushmills|16|40|Co. Antrim|Single malt|Bourbon, sherry & port
Tullamore D.E.W.|Tullamore||40|Co. Offaly
Teeling Small Batch|Teeling||46|Dublin||Rum cask finish
Teeling Single Malt|Teeling||46|Dublin|Single malt
Writers' Tears Copper Pot|Walsh Whiskey||40||Pot still & malt blend
Connemara Peated|Cooley||40|Co. Louth|Peated single malt
`);

add('Japanese', 'Japan', '', 'Single malt', `
Yamazaki 12|Suntory|12|43|Osaka
Yamazaki 18|Suntory|18|43|Osaka
Hakushu 12|Suntory|12|43|Yamanashi
Hibiki Japanese Harmony|Suntory||43||Blended whisky
Hibiki 17|Suntory|17|43||Blended whisky
Suntory Toki|Suntory||43||Blended whisky
Nikka From the Barrel|Nikka||51.4||Blended whisky
Nikka Coffey Grain|Nikka||45||Grain whisky
Nikka Coffey Malt|Nikka||45||Coffey still malt
Nikka Taketsuru Pure Malt|Nikka||43||Blended malt
Yoichi Single Malt|Nikka||45|Hokkaido
Miyagikyo Single Malt|Nikka||45|Miyagi
Mars Iwai Tradition|Mars Shinshu||40|Nagano|Blended whisky
`);

add('World Whisky', 'Canada', '', 'Canadian whisky', `
Crown Royal|Crown Royal||40|Manitoba
Crown Royal Northern Harvest Rye|Crown Royal||45|Manitoba
Canadian Club|Canadian Club||40|Ontario
`);
add('World Whisky', '', '', 'Single malt', `
Amrut Fusion|Amrut||50|Bangalore
Kavalan Classic|Kavalan||40|Yilan
Starward Nova|Starward||41|Melbourne||Red wine barrels
Penderyn Madeira Finish|Penderyn||46|Wales||Madeira cask finish
Westland American Single Malt|Westland||46|Washington|American single malt
Balcones "1" Texas Single Malt|Balcones||53|Texas|American single malt
Stranahan's Original|Stranahan's||47|Colorado|American single malt
`);

add('Mezcal', 'Mexico', 'Oaxaca', 'Joven · Artesanal', `
Del Maguey Vida|Del Maguey||42|||Espadín
Del Maguey Chichicapa|Del Maguey||46|||Espadín
Del Maguey San Luis del Río|Del Maguey||47|||Espadín
Del Maguey Santo Domingo Albarradas|Del Maguey||48|||Espadín
Del Maguey Tobalá|Del Maguey||45|||Tobalá
Montelobos Espadín|Montelobos||43.2|||Espadín
Ilegal Joven|Ilegal||40|||Espadín
Ilegal Reposado|Ilegal||40||Reposado|Espadín
Ilegal Añejo|Ilegal||40||Añejo|Espadín
Los Vecinos del Campo Espadín|Los Vecinos del Campo||45|||Espadín
Banhez Ensamble|Banhez||42||Joven · Ensamble|Espadín & Barril
Bozal Ensamble|Bozal||47||Joven · Ensamble|Espadín, Barril & Mexicano
El Silencio Espadín|El Silencio||43|||Espadín
Mezcal Unión Uno|Mezcal Unión||40||Joven · Ensamble|Espadín & Cirial
Xicaru Silver|Xicaru||40.5|||Espadín
Rey Campero Espadín|Rey Campero||48|||Espadín
Rey Campero Tepextate|Rey Campero||48|||Tepextate
Dos Hombres Espadín|Dos Hombres||42|||Espadín
Sombra Joven|Sombra||45|||Espadín
Casamigos Mezcal Joven|Casamigos||40|||Espadín
Mezcal Vago Espadín|Mezcal Vago|||||Espadín
Mezcal Vago Elote|Mezcal Vago|||||Espadín, infused with roasted corn
El Jolgorio Tobalá|El Jolgorio|||||Tobalá
Real Minero Largo|Real Minero||||Joven · Ancestral|Largo
Alipús San Juan del Río|Alipús|||||Espadín
Nuestra Soledad San Luis del Río|Nuestra Soledad|||||Espadín
Madre Mezcal Ensamble|Madre||||Joven · Ensamble|Espadín & Cuishe
Mal Bien Espadín|Mal Bien|||||Espadín
`);

add('Tequila', 'Mexico', 'Jalisco', 'Blanco', `
Fortaleza Blanco|Fortaleza||40|||Blue Weber
Fortaleza Reposado|Fortaleza||40||Reposado|Blue Weber
Fortaleza Añejo|Fortaleza||40||Añejo|Blue Weber
Don Julio Blanco|Don Julio||40|||Blue Weber
Don Julio Reposado|Don Julio||40||Reposado|Blue Weber
Don Julio 1942|Don Julio||40||Añejo|Blue Weber
Patrón Silver|Patrón||40|||Blue Weber
Casamigos Blanco|Casamigos||40|||Blue Weber
Casamigos Reposado|Casamigos||40||Reposado|Blue Weber
Espolòn Blanco|Espolòn||40|||Blue Weber
El Tesoro Blanco|El Tesoro||40|||Blue Weber
Tequila Ocho Plata|Tequila Ocho||40|||Blue Weber
Siete Leguas Blanco|Siete Leguas||40|||Blue Weber
G4 Blanco|G4||40|||Blue Weber
Tapatio Blanco|Tapatio||40|||Blue Weber
Olmeca Altos Plata|Olmeca Altos||40|||Blue Weber
LALO Blanco|LALO||40|||Blue Weber
Clase Azul Reposado|Clase Azul||40||Reposado|Blue Weber
Herradura Reposado|Herradura||40||Reposado|Blue Weber
`);

add('Rum', '', '', 'Aged rum', `
Appleton Estate 12|Appleton Estate|12|43|Jamaica
Smith & Cross|Hampden Estate||57|Jamaica|Navy strength pot still rum
Mount Gay XO|Mount Gay||43|Barbados
Diplomático Reserva Exclusiva|Diplomático||40|Venezuela
Ron Zacapa 23|Zacapa||40|Guatemala|Solera rum
El Dorado 12|Demerara Distillers|12|40|Guyana
El Dorado 15|Demerara Distillers|15|43|Guyana
Havana Club 7|Havana Club|7|40|Cuba
Flor de Caña 12|Flor de Caña|12|40|Nicaragua
Rhum Barbancourt 8|Barbancourt|8|43|Haiti
Goslings Black Seal|Goslings||40|Bermuda|Dark rum
Bacardí Reserva Ocho|Bacardí|8|40|Puerto Rico
`);

add('Brandy', 'France', 'Cognac', 'Cognac', `
Hennessy V.S|Hennessy||40
Hennessy X.O|Hennessy||40
Rémy Martin VSOP|Rémy Martin||40
Rémy Martin XO|Rémy Martin||40
Courvoisier VSOP|Courvoisier||40
Pierre Ferrand 1840 Original Formula|Pierre Ferrand||45
Martell Cordon Bleu|Martell||40
`);
add('Brandy', 'USA', 'Virginia', 'Apple brandy', `
Laird's Straight Apple Brandy Bottled in Bond|Laird's||50
`);

// Country for the mixed groups comes from the region.
const COUNTRY = { Bangalore: 'India', Yilan: 'Taiwan', Melbourne: 'Australia', Wales: 'Wales', Washington: 'USA', Texas: 'USA', Colorado: 'USA' };
out.forEach(e => { if (!e.co) e.co = COUNTRY[e.r] || e.r; });
window.CATALOG = out;
})();
