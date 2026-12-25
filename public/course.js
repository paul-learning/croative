// Kursinhalt. Neue Lektionen: einfach hier ergänzen. ids nie ändern, daran hängt der Lernstand.
// w: [Kroatisch, Deutsch]   s: [Kroatisch, Deutsch, {hr:[weitere richtige], de:[weitere richtige]}]
// d: Mithör-Dialog, lines: [Stimme, Kroatisch, Deutsch], q: [Frage, richtig, [falsch, falsch]]
// g: [Satz mit ___, richtig, [falsch, falsch], Deutsch]
const COURSE = [
{"id":"u1","city":"Zagreb","title":"Begrüßen und vorstellen","tips":[
["So liest du Kroatisch","Fast jeder Buchstabe hat genau einen Laut. č klingt wie „tsch“, ć ist ein weicheres „tch“ wie in „Brötchen“, š ist „sch“, ž wie das g in „Garage“, đ ein weiches „dsch“. c ist immer „z“ wie in „Zebra“, z ist ein stimmhaftes s wie in „Sonne“, und v spricht man wie w."],
["Vorsicht, falscher Freund","ja heißt „ich“. Das deutsche „ja“ heißt da."],
["sein","ja sam, ti si, on/ona je, mi smo, vi ste, oni su. Das Pronomen kannst du weglassen, dann rückt sam nach hinten: Dobro sam."],
["Woher?","Nach iz (aus) ändert sich die Endung: Austrija wird zu iz Austrije, Njemačka zu iz Njemačke."]],
"lessons":[
{"id":"u1l1","title":"Hallo!",
 "w":[["bok","hallo, tschüss"],["dobar dan","guten Tag"],["dobro jutro","guten Morgen"],["dobra večer","guten Abend"],["laku noć","gute Nacht"],["doviđenja","auf Wiedersehen"],["hvala","danke"],["molim","bitte"]],
 "s":[
  ["Bok, Ana!","Hallo, Ana!",{"de":["Tschüss, Ana!"]}],
  ["Dobro jutro, Marko!","Guten Morgen, Marko!"],
  ["Dobar dan, gospođo Horvat!","Guten Tag, Frau Horvat!"],
  ["Laku noć i hvala!","Gute Nacht und danke!"],
  ["Hvala, doviđenja!","Danke, auf Wiedersehen!"]],
 "g":[
  ["Dobar ___, Ana!","dan",["jutro","noć"],"Guten Tag, Ana!"],
  ["Laku ___!","noć",["dan","jutro"],"Gute Nacht!"],
  ["Dobro ___, Marko!","jutro",["dan","večer"],"Guten Morgen, Marko!"]]},
{"id":"u1l2","title":"Wer bist du?",
 "w":[["ja","ich"],["ti","du"],["da","ja (Zustimmung)"],["ne","nein"],["tko","wer"],["zovem se","ich heiße"],["drago mi je","freut mich"]],
 "s":[
  ["Ja sam Marko.","Ich bin Marko."],
  ["Ti si Ana.","Du bist Ana."],
  ["Zovem se Ivana.","Ich heiße Ivana.",{"hr":["Ja se zovem Ivana"]}],
  ["Tko si ti?","Wer bist du?",{"hr":["Tko si"]}],
  ["Drago mi je, ja sam Luka.","Freut mich, ich bin Luka."]],
 "g":[
  ["Ja ___ Ana.","sam",["si","je"],"Ich bin Ana."],
  ["Ti ___ Marko.","si",["sam","je"],"Du bist Marko."],
  ["Zovem ___ Luka.","se",["sam","si"],"Ich heiße Luka."]]},
{"id":"u1l3","title":"Wie geht's?",
 "w":[["kako","wie"],["kako si","wie geht es dir"],["kako ste","wie geht es Ihnen"],["dobro","gut"],["loše","schlecht"],["odlično","ausgezeichnet"],["jako","sehr"],["a ti","und du, und dir"]],
 "s":[
  ["Kako si?","Wie geht es dir?"],
  ["Dobro sam, hvala.","Mir geht es gut, danke.",{"de":["Es geht mir gut, danke"],"hr":["Ja sam dobro, hvala","Hvala, dobro sam"]}],
  ["Kako ste, gospođo Horvat?","Wie geht es Ihnen, Frau Horvat?",{"de":["Frau Horvat, wie geht es Ihnen"],"hr":["Gospođo Horvat, kako ste"]}],
  ["Jako sam dobro.","Mir geht es sehr gut.",{"de":["Es geht mir sehr gut"],"hr":["Ja sam jako dobro","Jako dobro sam","Vrlo sam dobro"]}],
  ["Dobro sam, a ti?","Mir geht es gut, und dir?",{"de":["Es geht mir gut, und dir"],"hr":["Ja sam dobro, a ti"]}]],
 "g":[
  ["Kako ___, gospođo Horvat?","ste",["si","sam"],"Wie geht es Ihnen, Frau Horvat?"],
  ["Kako ___, Marko?","si",["ste","sam"],"Wie geht es dir, Marko?"],
  ["Dobro ___, hvala.","sam",["si","ste"],"Mir geht es gut, danke."]]},
{"id":"u1l4","title":"Woher kommst du?",
 "w":[["odakle","woher"],["iz","aus"],["Hrvatska","Kroatien"],["Njemačka","Deutschland"],["Austrija","Österreich"],["Švicarska","die Schweiz"],["govorim","ich spreche"],["malo","ein bisschen"],["hrvatski","Kroatisch"],["njemački","Deutsch"]],
 "s":[
  ["Odakle si?","Woher bist du?",{"de":["Woher kommst du"],"hr":["Odakle si ti"]}],
  ["Ja sam iz Njemačke.","Ich bin aus Deutschland.",{"hr":["Iz Njemačke sam"],"de":["Ich komme aus Deutschland"]}],
  ["Ja sam iz Austrije.","Ich bin aus Österreich.",{"hr":["Iz Austrije sam"],"de":["Ich komme aus Österreich"]}],
  ["Govorim njemački.","Ich spreche Deutsch.",{"hr":["Ja govorim njemački"]}],
  ["Govorim malo hrvatski.","Ich spreche ein bisschen Kroatisch.",{"hr":["Malo govorim hrvatski","Ja govorim malo hrvatski","Ja malo govorim hrvatski"]}]],
 "g":[
  ["Ja sam iz ___.","Njemačke",["Njemačka","njemački"],"Ich bin aus Deutschland."],
  ["Ona ___ iz Hrvatske.","je",["sam","si"],"Sie ist aus Kroatien."],
  ["Govorim malo ___.","hrvatski",["Hrvatska","Hrvatske"],"Ich spreche ein bisschen Kroatisch."]]}],
"d":{"id":"u1d","title":"Mama ruft an","lines":[
  ["Mama","Bok, Ivana! Kako si?","Hallo, Ivana! Wie geht es dir?"],
  ["Ivana","Bok, mama! Dobro sam, a ti?","Hallo, Mama! Mir geht es gut, und dir?"],
  ["Mama","Dobro, hvala. A kako je Marko?","Gut, danke. Und wie geht es Marko?"],
  ["Ivana","Odlično. Uči hrvatski!","Ausgezeichnet. Er lernt Kroatisch!"],
  ["Mama","Stvarno? Bravo, Marko!","Wirklich? Bravo, Marko!"]],"q":[
  ["Wie geht es Ivana?","Gut",["Schlecht","So lala"]],
  ["Was erzählt Ivana über Marko?","Er lernt Kroatisch",["Er ist krank","Er ist in Kroatien"]],
  ["Wie reagiert Mama?","Sie lobt Marko",["Sie ärgert sich","Sie legt auf"]]]}},
{"id":"u3","city":"Rijeka","title":"Familie und Freunde","tips":[
["mein","moj brat (männlich), moja sestra (weiblich), moje dijete (sächlich)."],
["haben","imam, imaš, ima, imamo, imate, imaju. Verneint wird es ein eigenes Wort: nemam, nemaš, nema."],
["Lebewesen als Objekt","Bei Männern und männlichen Tieren endet das Objekt auf -a: brat wird zu Imam brata, pas zu Imam psa."],
["Zählen","Nach 2, 3 und 4 steht eine eigene Form (dva brata, tri mačke), ab 5 der Genitiv Plural (pet eura). „Zwei“ heißt bei weiblichen Wörtern dvije."],
["Fragen mit li","Ja-Nein-Fragen baust du mit Verb und li: Imaš li djecu?"]],
"lessons":[
{"id":"u3l1","title":"Meine Familie",
 "w":[["majka","Mutter"],["otac","Vater"],["brat","Bruder"],["sestra","Schwester"],["sin","Sohn"],["kći","Tochter"],["baka","Oma"],["djed","Opa"],["obitelj","Familie"]],
 "s":[
  ["Ovo je moja majka.","Das ist meine Mutter.",{"hr":["To je moja majka"]}],
  ["Ovo je moj otac.","Das ist mein Vater.",{"hr":["To je moj otac"]}],
  ["Moj brat je u Zadru.","Mein Bruder ist in Zadar.",{"hr":["Moj je brat u Zadru"]}],
  ["Moja sestra se zove Ana.","Meine Schwester heißt Ana.",{"hr":["Moja se sestra zove Ana"]}],
  ["Ovo je moja obitelj.","Das ist meine Familie.",{"hr":["To je moja obitelj"]}]],
 "g":[
  ["Ovo je ___ majka.","moja",["moj","moje"],"Das ist meine Mutter."],
  ["Ovo je ___ brat.","moj",["moja","moje"],"Das ist mein Bruder."],
  ["Ovo je ___ dijete.","moje",["moj","moja"],"Das ist mein Kind."]]},
{"id":"u3l2","title":"Haben und nicht haben",
 "w":[["imam","ich habe"],["nemam","ich habe nicht, ich habe kein"],["dijete","Kind"],["djeca","Kinder"],["prijatelj","Freund"],["prijateljica","Freundin"],["pas","Hund"],["mačka","Katze"]],
 "s":[
  ["Imam brata i sestru.","Ich habe einen Bruder und eine Schwester.",{"hr":["Ja imam brata i sestru","Imam sestru i brata"],"de":["Ich habe eine Schwester und einen Bruder"]}],
  ["Imaš li djecu?","Hast du Kinder?"],
  ["Nemam psa.","Ich habe keinen Hund.",{"hr":["Ja nemam psa"]}],
  ["Moja prijateljica ima mačku.","Meine Freundin hat eine Katze."],
  ["Imam dobrog prijatelja.","Ich habe einen guten Freund.",{"hr":["Ja imam dobrog prijatelja"]}]],
 "g":[
  ["Imam ___.","psa",["pas","psi"],"Ich habe einen Hund."],
  ["Ana ___ mačku.","ima",["imam","imaš"],"Ana hat eine Katze."],
  ["Imaš ___ djecu?","li",["je","se"],"Hast du Kinder?"]]},
{"id":"u3l3","title":"Groß, klein, schön",
 "w":[["velik","groß"],["malen","klein"],["star","alt"],["mlad","jung"],["lijep","schön"],["nov","neu"],["sretan","glücklich"],["grad","Stadt"],["kuća","Haus"]],
 "s":[
  ["Grad je lijep.","Die Stadt ist schön."],
  ["Moja baka je stara.","Meine Oma ist alt.",{"hr":["Moja je baka stara"]}],
  ["Moj pas je velik.","Mein Hund ist groß.",{"hr":["Moj je pas velik"]}],
  ["Ana je sretna.","Ana ist glücklich."],
  ["Naša kuća je nova.","Unser Haus ist neu.",{"hr":["Naša je kuća nova"]}]],
 "g":[
  ["Moja sestra je ___.","mlada",["mlad","mlado"],"Meine Schwester ist jung."],
  ["Grad je ___.","velik",["velika","veliko"],"Die Stadt ist groß."],
  ["More je ___.","lijepo",["lijepa","lijep"],"Das Meer ist schön."]]},
{"id":"u3l4","title":"Zahlen bis zehn",
 "w":[["jedan","eins"],["dva","zwei"],["tri","drei"],["četiri","vier"],["pet","fünf"],["šest","sechs"],["sedam","sieben"],["osam","acht"],["devet","neun"],["deset","zehn"]],
 "s":[
  ["Imam dva brata.","Ich habe zwei Brüder.",{"hr":["Ja imam dva brata"]}],
  ["Imam tri mačke.","Ich habe drei Katzen.",{"hr":["Ja imam tri mačke"]}],
  ["Dvije kave, molim.","Zwei Kaffee, bitte.",{"hr":["Molim dvije kave"],"de":["Bitte zwei Kaffee"]}],
  ["Imam pet eura.","Ich habe fünf Euro.",{"hr":["Ja imam pet eura"]}],
  ["Koliko imaš godina?","Wie alt bist du?",{"hr":["Koliko godina imaš"]}]],
 "g":[
  ["___ kave, molim.","Dvije",["Dva","Pet"],"Zwei Kaffee, bitte."],
  ["Imam ___ brata.","dva",["dvije","pet"],"Ich habe zwei Brüder."],
  ["Imam pet ___.","eura",["euro","eurom"],"Ich habe fünf Euro."]]}],
"d":{"id":"u3d","title":"Das Familienfoto","lines":[
  ["Marko","Tko je ovo?","Wer ist das?"],
  ["Ivana","Ovo je moja baka.","Das ist meine Oma."],
  ["Marko","A tko je ovo?","Und wer ist das?"],
  ["Ivana","To je moj brat Luka. Ima dvoje djece.","Das ist mein Bruder Luka. Er hat zwei Kinder."],
  ["Marko","A ovaj pas?","Und dieser Hund?"],
  ["Ivana","To je naš stari pas Medo.","Das ist unser alter Hund Medo."]],"q":[
  ["Wer ist zuerst auf dem Foto?","Die Oma",["Die Tante","Die Schwester"]],
  ["Wie viele Kinder hat Luka?","Zwei",["Keine","Fünf"]],
  ["Was erfährst du über den Hund?","Er ist alt",["Er ist klein","Er ist neu"]]]}},
{"id":"u7","city":"Pula","title":"Am Familientisch","tips":[
["Was du am Tisch hörst","Aufforderungen an dich sind kurz: dođi, sjedni, jedi, uzmi. An mehrere gerichtet kommt -te dazu: dođite, sjednite."],
["Kleine Wörter","ma, pa, baš und ajde fallen ständig. Sie färben den Satz und lassen sich kaum wörtlich übersetzen. Wenn du sie erkennst, bleibt der Kern übrig, auf den es ankommt."],
["da heißt auch „dass“","Kaže da dolazi: Sie sagt, dass sie kommt. Am Satzanfang als Antwort ist da ein „ja“."],
["Verwandte ganz genau","Die Mutter der Ehefrau ist punica, die Mutter des Ehemanns svekrva. ujak ist der Bruder der Mutter, stric der Bruder des Vaters."]],
"lessons":[
{"id":"u7l1","title":"Komm, setz dich!",
 "w":[["dođi","komm"],["sjedni","setz dich"],["jedi","iss"],["uzmi","nimm"],["čekaj","warte"],["slušaj","hör zu"],["ajde","los, komm schon"],["evo","hier, bitte schön"]],
 "s":[
  ["Dođi i sjedni!","Komm und setz dich!"],
  ["Uzmi još malo!","Nimm noch ein bisschen!"],
  ["Jesi li gladan?","Bist du hungrig?",{"hr":["Jesi li gladna"]}],
  ["Ajde, jedi!","Los, iss!"],
  ["Čekaj malo!","Warte ein bisschen!"]],
 "g":[
  ["___ malo juhe!","Uzmi",["Uzima","Uzeti"],"Nimm ein bisschen Suppe!"],
  ["___ i sjedni!","Dođi",["Dođem","Doći"],"Komm und setz dich!"],
  ["Ana, jesi li ___?","gladna",["gladan","gladno"],"Ana, bist du hungrig?"]]},
{"id":"u7l2","title":"Die Schwiegerfamilie",
 "w":[["žena","Frau, Ehefrau"],["muž","Ehemann"],["punica","Schwiegermutter (Mutter der Frau)"],["punac","Schwiegervater (Vater der Frau)"],["teta","Tante"],["ujak","Onkel (Bruder der Mutter)"],["unuk","Enkel"],["unuka","Enkelin"]],
 "s":[
  ["Moja punica je iz Hrvatske.","Meine Schwiegermutter ist aus Kroatien.",{"hr":["Moja je punica iz Hrvatske"],"de":["Meine Schwiegermutter kommt aus Kroatien"]}],
  ["Moja žena govori hrvatski.","Meine Frau spricht Kroatisch."],
  ["Teta dolazi sutra.","Die Tante kommt morgen.",{"hr":["Sutra dolazi teta","Teta sutra dolazi"],"de":["Morgen kommt die Tante"]}],
  ["Gdje je ujak?","Wo ist der Onkel?"],
  ["Ovo je moj punac.","Das ist mein Schwiegervater.",{"hr":["To je moj punac"]}]],
 "g":[
  ["Moja žena ___ hrvatski.","govori",["govorim","govoriš"],"Meine Frau spricht Kroatisch."],
  ["Teta ___ sutra.","dolazi",["dolazim","dolaze"],"Die Tante kommt morgen."],
  ["Ovo je ___ punac.","moj",["moja","moje"],"Das ist mein Schwiegervater."]]},
{"id":"u7l3","title":"Kleine Wörter, ständig da",
 "w":[["ma","ach"],["pa","na ja, also"],["baš","echt, gerade"],["stvarno","wirklich"],["ništa","nichts"],["nešto","etwas"],["svi","alle"],["u redu","in Ordnung"],["nema veze","macht nichts"],["gotovo","fertig"]],
 "s":[
  ["Ma nema veze!","Ach, macht nichts!"],
  ["Sve je u redu.","Alles ist in Ordnung.",{"de":["Es ist alles in Ordnung"]}],
  ["Baš je lijepo.","Es ist echt schön."],
  ["Ništa ne razumijem.","Ich verstehe nichts.",{"hr":["Ne razumijem ništa","Ja ništa ne razumijem"]}],
  ["Jesu li svi ovdje?","Sind alle hier?",{"hr":["Jesu li ovdje svi"]}]],
 "g":[
  ["Sve ___ u redu.","je",["su","sam"],"Alles ist in Ordnung."],
  ["___ ne razumijem.","Ništa",["Nešto","Svi"],"Ich verstehe nichts."],
  ["___ li svi ovdje?","Jesu",["Je","Jesi"],"Sind alle hier?"]]},
{"id":"u7l4","title":"Wer hat was gesagt?",
 "w":[["kaže","er sagt, sie sagt"],["rekla je","sie hat gesagt"],["rekao je","er hat gesagt"],["misli","er denkt, sie denkt"],["zna","er weiß, sie weiß"],["dolazi","er kommt, sie kommt"],["ide","er geht, sie geht"],["radi","er macht, sie arbeitet"],["umoran","müde"]],
 "s":[
  ["Što je rekla?","Was hat sie gesagt?"],
  ["Rekao je da dolazi sutra.","Er hat gesagt, dass er morgen kommt.",{"hr":["Rekao je da sutra dolazi"]}],
  ["Ona kaže da je umorna.","Sie sagt, dass sie müde ist.",{"hr":["Kaže da je umorna"]}],
  ["Što radi Ivana?","Was macht Ivana?",{"hr":["Što Ivana radi"]}],
  ["On ne zna ništa.","Er weiß nichts.",{"hr":["On ništa ne zna","Ne zna ništa","Ništa ne zna"]}]],
 "g":[
  ["Što je ___?","rekla",["rekao","reći"],"Was hat sie gesagt?"],
  ["Kaže ___ dolazi.","da",["je","li"],"Sie sagt, dass sie kommt."],
  ["Što ___ Marko?","radi",["radim","rade"],"Was macht Marko?"]]}],
"d":{"id":"u7d","title":"Sonntagsessen","lines":[
  ["Mama","Ajde, dođite za stol! Juha je gotova.","Los, kommt zu Tisch! Die Suppe ist fertig."],
  ["Ivana","Evo nas, mama!","Da sind wir, Mama!"],
  ["Mama","Marko, uzmi još malo mesa!","Marko, nimm noch ein bisschen Fleisch!"],
  ["Marko","Hvala, ne mogu više.","Danke, ich kann nicht mehr."],
  ["Mama","Ma daj, jedi! Ništa nisi jeo.","Ach komm, iss! Du hast nichts gegessen."],
  ["Ivana","Mama, pusti ga!","Mama, lass ihn!"]],"q":[
  ["Was ist fertig?","Die Suppe",["Der Kaffee","Der Fisch"]],
  ["Was soll Marko noch nehmen?","Fleisch",["Brot","Salat"]],
  ["Was antwortet Marko?","Er kann nicht mehr",["Er ist noch hungrig","Er mag kein Fleisch"]]]}},
{"id":"u2","city":"Zadar","title":"Im Café bestellen","tips":[
["Drei Geschlechter, leicht erkennbar","Endet ein Wort auf einen Konsonanten, ist es meist männlich (čaj), auf -a meist weiblich (kava), auf -o oder -e meist sächlich (pivo). Einen Artikel gibt es nicht."],
["Das Adjektiv zieht mit","čaj je hladan, voda je hladna, pivo je hladno."],
["Etwas bestellen","Weibliche Wörter auf -a bekommen als Objekt ein -u: kava wird zu Jednu kavu, molim. Bei čaj und pivo ändert sich nichts."],
["Mit und ohne","bez (ohne) verlangt den Genitiv: bez šećera. s (mit) verlangt den Instrumental: s mlijekom."]],
"lessons":[
{"id":"u2l1","title":"Getränke",
 "w":[["kava","Kaffee"],["čaj","Tee"],["voda","Wasser"],["pivo","Bier"],["vino","Wein"],["mlijeko","Milch"],["sok","Saft"],["i","und"]],
 "s":[
  ["Kava i voda.","Kaffee und Wasser."],
  ["Jednu kavu, molim.","Einen Kaffee, bitte.",{"hr":["Molim jednu kavu"]}],
  ["Čaj s mlijekom, molim.","Tee mit Milch, bitte.",{"hr":["Molim čaj s mlijekom"],"de":["Bitte Tee mit Milch"]}],
  ["Pivo je hladno.","Das Bier ist kalt."],
  ["Voda je hladna.","Das Wasser ist kalt."]],
 "g":[
  ["Voda je ___.","hladna",["hladno","hladan"],"Das Wasser ist kalt."],
  ["Pivo je ___.","hladno",["hladna","hladan"],"Das Bier ist kalt."],
  ["Čaj je ___.","topao",["topla","toplo"],"Der Tee ist warm."]]},
{"id":"u2l2","title":"Bestellen und zahlen",
 "w":[["želim","ich möchte"],["mogu li dobiti","kann ich bekommen"],["račun","Rechnung"],["šećer","Zucker"],["s","mit"],["bez","ohne"],["još jedno","noch ein"],["platiti","bezahlen"]],
 "s":[
  ["Mogu li dobiti kavu?","Kann ich einen Kaffee bekommen?"],
  ["Račun, molim.","Die Rechnung, bitte.",{"hr":["Molim račun"]}],
  ["Kava bez šećera.","Kaffee ohne Zucker."],
  ["Želim platiti.","Ich möchte bezahlen.",{"hr":["Ja želim platiti"]}],
  ["Još jedno pivo, molim.","Noch ein Bier, bitte.",{"hr":["Molim još jedno pivo"],"de":["Bitte noch ein Bier"]}]],
 "g":[
  ["Mogu li dobiti ___?","kavu",["kava","kave"],"Kann ich einen Kaffee bekommen?"],
  ["Kava bez ___.","šećera",["šećer","šećerom"],"Kaffee ohne Zucker."],
  ["Još ___ pivo, molim.","jedno",["jedna","jednu"],"Noch ein Bier, bitte."]]},
{"id":"u2l3","title":"Essen",
 "w":[["kruh","Brot"],["sir","Käse"],["riba","Fisch"],["meso","Fleisch"],["juha","Suppe"],["salata","Salat"],["sladoled","Eis"],["voće","Obst"]],
 "s":[
  ["Jedem ribu.","Ich esse Fisch.",{"hr":["Ja jedem ribu"]}],
  ["Ne jedem meso.","Ich esse kein Fleisch.",{"hr":["Ja ne jedem meso"]}],
  ["Juha je vruća.","Die Suppe ist heiß."],
  ["Želim sladoled.","Ich möchte ein Eis.",{"hr":["Ja želim sladoled"]}],
  ["Kruh i sir, molim.","Brot und Käse, bitte.",{"hr":["Sir i kruh, molim","Molim kruh i sir"],"de":["Käse und Brot, bitte","Bitte Brot und Käse"]}]],
 "g":[
  ["Jedem ___.","ribu",["riba","ribom"],"Ich esse Fisch."],
  ["Ne ___ meso.","jedem",["jedeš","jede"],"Ich esse kein Fleisch."],
  ["Juha je ___.","vruća",["vruće","vruć"],"Die Suppe ist heiß."]]},
{"id":"u2l4","title":"Im Restaurant",
 "w":[["jelovnik","Speisekarte"],["stol","Tisch"],["za dvoje","für zwei Personen"],["konobar","Kellner"],["ukusno","lecker"],["gladan","hungrig"],["žedan","durstig"],["dobar tek","guten Appetit"],["živjeli","prost"]],
 "s":[
  ["Stol za dvoje, molim.","Einen Tisch für zwei, bitte.",{"hr":["Molim stol za dvoje"],"de":["Bitte einen Tisch für zwei"]}],
  ["Jelovnik, molim.","Die Speisekarte, bitte.",{"hr":["Molim jelovnik"]}],
  ["Jako je ukusno!","Es ist sehr lecker!",{"hr":["To je jako ukusno","Vrlo je ukusno"]}],
  ["Živjeli i dobar tek!","Prost und guten Appetit!"],
  ["Što želite piti?","Was möchten Sie trinken?"]],
 "g":[
  ["Ana je ___.","gladna",["gladan","gladno"],"Ana ist hungrig."],
  ["Marko je ___.","žedan",["žedna","žedno"],"Marko ist durstig."],
  ["Stol ___ dvoje, molim.","za",["s","bez"],"Einen Tisch für zwei, bitte."]]}],
"d":{"id":"u2d","title":"Bestellung zu zweit","lines":[
  ["Kellner","Dobar dan! Što želite piti?","Guten Tag! Was möchten Sie trinken?"],
  ["Mama","Jednu kavu s mlijekom, molim.","Einen Kaffee mit Milch, bitte."],
  ["Ivana","A ja ću čaj bez šećera.","Und ich nehme Tee ohne Zucker."],
  ["Kellner","Želite li nešto jesti?","Möchten Sie etwas essen?"],
  ["Ivana","Ne, hvala. Samo račun, molim.","Nein, danke. Nur die Rechnung, bitte."],
  ["Kellner","Naravno.","Natürlich."]],"q":[
  ["Was trinkt Mama?","Kaffee mit Milch",["Tee mit Milch","Kaffee ohne Zucker"]],
  ["Was nimmt Ivana?","Tee ohne Zucker",["Kaffee ohne Milch","Wasser"]],
  ["Was essen die beiden?","Nichts",["Suppe","Eis"]]]}},
{"id":"u4","city":"Šibenik","title":"Unterwegs","tips":[
["Nach dem Weg fragen","Oprostite, gdje je …? reicht fast immer. Bei mehreren Dingen heißt es gdje su."],
["Höflich auffordern","Die Sie-Form endet auf -ite: idite, skrenite. Zu Freunden sagst du idi und skreni."],
["Womit fährst du?","Verkehrsmittel stehen im Instrumental, ganz ohne „mit“: vlakom, autobusom, autom."],
["Mit Karte zahlen","Auch hier der Instrumental: platiti karticom."]],
"lessons":[
{"id":"u4l1","title":"Orte in der Stadt",
 "w":[["gdje","wo"],["plaža","Strand"],["kolodvor","Bahnhof"],["zračna luka","Flughafen"],["trgovina","Geschäft"],["ljekarna","Apotheke"],["trg","Platz"],["ulica","Straße"],["ovdje","hier"],["tamo","dort"]],
 "s":[
  ["Gdje je plaža?","Wo ist der Strand?"],
  ["Gdje je kolodvor?","Wo ist der Bahnhof?"],
  ["Ljekarna je ovdje.","Die Apotheke ist hier.",{"hr":["Ovdje je ljekarna"],"de":["Hier ist die Apotheke"]}],
  ["Plaža je tamo.","Der Strand ist dort.",{"hr":["Tamo je plaža"],"de":["Dort ist der Strand"]}],
  ["Oprostite, gdje je trg?","Entschuldigung, wo ist der Platz?"]],
 "g":[
  ["Gdje ___ plaža?","je",["si","su"],"Wo ist der Strand?"],
  ["Gdje ___ toaleti?","su",["je","ste"],"Wo sind die Toiletten?"],
  ["Oprostite, ___ je trg?","gdje",["kako","tko"],"Entschuldigung, wo ist der Platz?"]]},
{"id":"u4l2","title":"Links, rechts, geradeaus",
 "w":[["lijevo","links"],["desno","rechts"],["ravno","geradeaus"],["blizu","nah"],["daleko","weit"],["idite","gehen Sie"],["skrenite","biegen Sie ab"],["do","bis"]],
 "s":[
  ["Idite ravno.","Gehen Sie geradeaus."],
  ["Skrenite lijevo.","Biegen Sie links ab."],
  ["Je li daleko?","Ist es weit?",{"hr":["Je li to daleko"]}],
  ["Ljekarna je blizu.","Die Apotheke ist nah."],
  ["Idite ravno do trga.","Gehen Sie geradeaus bis zum Platz."]],
 "g":[
  ["___ li daleko?","Je",["Su","Si"],"Ist es weit?"],
  ["Idite ravno do ___.","trga",["trg","trgu"],"Gehen Sie geradeaus bis zum Platz."],
  ["___ desno.","Skrenite",["Skreni","Skrenem"],"Biegen Sie rechts ab."]]},
{"id":"u4l3","title":"Bus, Bahn und Fähre",
 "w":[["autobus","Bus"],["vlak","Zug"],["brod","Schiff"],["trajekt","Fähre"],["auto","Auto"],["karta","Fahrkarte"],["kada","wann"],["polazi","fährt ab"]],
 "s":[
  ["Kada polazi autobus?","Wann fährt der Bus ab?",{"hr":["Kada autobus polazi"]}],
  ["Jednu kartu za Split, molim.","Eine Fahrkarte nach Split, bitte.",{"hr":["Molim jednu kartu za Split"],"de":["Bitte eine Fahrkarte nach Split"]}],
  ["Idem vlakom.","Ich fahre mit dem Zug.",{"hr":["Ja idem vlakom"]}],
  ["Trajekt polazi sutra.","Die Fähre fährt morgen ab.",{"hr":["Sutra polazi trajekt","Trajekt sutra polazi"],"de":["Morgen fährt die Fähre ab"]}],
  ["Brod je velik.","Das Schiff ist groß."]],
 "g":[
  ["Idem ___.","vlakom",["vlak","vlaka"],"Ich fahre mit dem Zug."],
  ["Jednu ___ za Zadar, molim.","kartu",["karta","karte"],"Eine Fahrkarte nach Zadar, bitte."],
  ["Putujem ___.","autobusom",["autobus","autobusa"],"Ich reise mit dem Bus."]]},
{"id":"u4l4","title":"Einkaufen",
 "w":[["koliko košta","wie viel kostet"],["skupo","teuer"],["jeftino","billig"],["otvoreno","geöffnet"],["zatvoreno","geschlossen"],["kupiti","kaufen"],["novac","Geld"],["kartica","Bankkarte"]],
 "s":[
  ["Koliko košta kava?","Wie viel kostet der Kaffee?"],
  ["To je skupo.","Das ist teuer.",{"hr":["Ovo je skupo"]}],
  ["Mogu li platiti karticom?","Kann ich mit Karte bezahlen?",{"hr":["Mogu li karticom platiti"]}],
  ["Trgovina je zatvorena.","Das Geschäft ist geschlossen."],
  ["Želim kupiti kruh.","Ich möchte Brot kaufen.",{"hr":["Ja želim kupiti kruh"]}]],
 "g":[
  ["Mogu li platiti ___?","karticom",["kartica","karticu"],"Kann ich mit Karte bezahlen?"],
  ["Trgovina je ___.","otvorena",["otvoreno","otvoren"],"Das Geschäft ist geöffnet."],
  ["Koliko ___ karta?","košta",["koštam","koštaš"],"Wie viel kostet die Fahrkarte?"]]}],
"d":{"id":"u4d","title":"Wir holen die Tante ab","lines":[
  ["Mama","Kada dolazi vlak?","Wann kommt der Zug?"],
  ["Ivana","U pet. Kolodvor je blizu.","Um fünf. Der Bahnhof ist nah."],
  ["Mama","Idemo li autom?","Fahren wir mit dem Auto?"],
  ["Ivana","Ne, idemo pješice. Samo ravno i onda lijevo.","Nein, wir gehen zu Fuß. Nur geradeaus und dann links."],
  ["Mama","Dobro. A gdje je teta?","Gut. Und wo ist die Tante?"],
  ["Ivana","Ona čeka na trgu.","Sie wartet auf dem Platz."]],"q":[
  ["Wann kommt der Zug?","Um fünf",["Um sieben","Um zehn"]],
  ["Wie kommen sie hin?","Zu Fuß",["Mit dem Auto","Mit dem Bus"]],
  ["Wo wartet die Tante?","Auf dem Platz",["Am Strand","Zu Hause"]]]}},
{"id":"u5","city":"Split","title":"Mein Alltag","tips":[
["Verben in der Gegenwart","Die Endung verrät die Person: radim, radiš, radi, radimo, radite, rade. Bei čitati genauso mit a: čitam, čitaš, čita."],
["Verneinen","Ein ne vor dem Verb genügt: Ne razumijem."],
["Wo oder wohin?","Wo du bist, steht im Lokativ: u Splitu, na plaži. Wohin du gehst, im Akkusativ: u Split, na plažu."],
["Am Montag","u plus Akkusativ: u ponedjeljak, u srijedu, u subotu, u nedjelju. Wochentage schreibt man klein."]],
"lessons":[
{"id":"u5l1","title":"Was ich mache",
 "w":[["radim","ich arbeite"],["učim","ich lerne"],["živim","ich wohne, ich lebe"],["pijem","ich trinke"],["jedem","ich esse"],["čitam","ich lese"],["volim","ich mag, ich liebe"],["razumijem","ich verstehe"]],
 "s":[
  ["Učim hrvatski.","Ich lerne Kroatisch.",{"hr":["Ja učim hrvatski"]}],
  ["Živim u Splitu.","Ich wohne in Split.",{"hr":["Ja živim u Splitu"],"de":["Ich lebe in Split"]}],
  ["Volim more.","Ich liebe das Meer.",{"hr":["Ja volim more"],"de":["Ich mag das Meer"]}],
  ["Ne razumijem.","Ich verstehe nicht.",{"hr":["Ja ne razumijem"]}],
  ["Radim i učim.","Ich arbeite und lerne.",{"hr":["Učim i radim"],"de":["Ich lerne und arbeite"]}]],
 "g":[
  ["Marko ___ u Splitu.","živi",["živim","živiš"],"Marko wohnt in Split."],
  ["Ti ___ hrvatski.","učiš",["učim","uči"],"Du lernst Kroatisch."],
  ["Ona ne ___.","razumije",["razumijem","razumiješ"],"Sie versteht nicht."]]},
{"id":"u5l2","title":"Heute und morgen",
 "w":[["danas","heute"],["sutra","morgen"],["jučer","gestern"],["sada","jetzt"],["kasnije","später"],["ujutro","morgens"],["navečer","abends"],["uvijek","immer"]],
 "s":[
  ["Danas radim.","Heute arbeite ich.",{"hr":["Radim danas","Danas ja radim"],"de":["Ich arbeite heute"]}],
  ["Sutra idem na plažu.","Morgen gehe ich an den Strand.",{"hr":["Idem sutra na plažu","Idem na plažu sutra"],"de":["Ich gehe morgen an den Strand"]}],
  ["Ujutro pijem kavu.","Morgens trinke ich Kaffee.",{"hr":["Pijem kavu ujutro","Kavu pijem ujutro"],"de":["Ich trinke morgens Kaffee"]}],
  ["Navečer čitam knjigu.","Abends lese ich ein Buch.",{"hr":["Čitam knjigu navečer"],"de":["Ich lese abends ein Buch"]}],
  ["Vidimo se kasnije!","Wir sehen uns später!",{"de":["Bis später"]}]],
 "g":[
  ["Idem na ___.","plažu",["plaža","plaži"],"Ich gehe an den Strand."],
  ["Vidimo ___ sutra!","se",["si","sam"],"Wir sehen uns morgen!"],
  ["Ujutro ___ kavu.","pijem",["piješ","pije"],"Morgens trinke ich Kaffee."]]},
{"id":"u5l3","title":"Wochentage",
 "w":[["ponedjeljak","Montag"],["utorak","Dienstag"],["srijeda","Mittwoch"],["četvrtak","Donnerstag"],["petak","Freitag"],["subota","Samstag"],["nedjelja","Sonntag"],["dan","Tag"]],
 "s":[
  ["Danas je petak.","Heute ist Freitag."],
  ["U subotu idem u Split.","Am Samstag fahre ich nach Split.",{"hr":["Idem u Split u subotu","Idem u subotu u Split"],"de":["Ich fahre am Samstag nach Split"]}],
  ["U nedjelju ne radim.","Am Sonntag arbeite ich nicht.",{"hr":["Ne radim u nedjelju"],"de":["Ich arbeite am Sonntag nicht"]}],
  ["Sutra je ponedjeljak.","Morgen ist Montag."],
  ["Radim u utorak i srijedu.","Ich arbeite am Dienstag und Mittwoch.",{"hr":["U utorak i srijedu radim","Radim u srijedu i utorak"],"de":["Am Dienstag und Mittwoch arbeite ich","Ich arbeite am Mittwoch und Dienstag"]}]],
 "g":[
  ["U ___ ne radim.","nedjelju",["nedjelja","nedjelje"],"Am Sonntag arbeite ich nicht."],
  ["Vidimo se u ___.","subotu",["subota","subote"],"Wir sehen uns am Samstag."],
  ["Danas je ___.","srijeda",["srijedu","srijede"],"Heute ist Mittwoch."]]},
{"id":"u5l4","title":"Das Wetter",
 "w":[["vrijeme","Wetter"],["sunce","Sonne"],["kiša","Regen"],["vjetar","Wind"],["oblak","Wolke"],["vruće","heiß"],["hladno","kalt"],["pada kiša","es regnet"]],
 "s":[
  ["Danas je vruće.","Heute ist es heiß.",{"hr":["Vruće je danas"],"de":["Es ist heute heiß"]}],
  ["Pada kiša.","Es regnet.",{"hr":["Kiša pada"]}],
  ["Vrijeme je lijepo.","Das Wetter ist schön.",{"hr":["Lijepo je vrijeme"]}],
  ["Sutra će biti sunčano.","Morgen wird es sonnig.",{"hr":["Bit će sunčano sutra"],"de":["Es wird morgen sonnig"]}],
  ["Jučer je bilo hladno.","Gestern war es kalt.",{"hr":["Bilo je hladno jučer"],"de":["Es war gestern kalt"]}]],
 "g":[
  ["Danas ___ kiša.","pada",["padam","padaju"],"Heute regnet es."],
  ["Vrijeme je ___.","lijepo",["lijep","lijepa"],"Das Wetter ist schön."],
  ["Sutra ___ biti vruće.","će",["ću","ćeš"],"Morgen wird es heiß."]]}],
"d":{"id":"u5d","title":"Pläne für Samstag","lines":[
  ["Mama","Radiš li u subotu?","Arbeitest du am Samstag?"],
  ["Ivana","Ne, u subotu ne radim.","Nein, am Samstag arbeite ich nicht."],
  ["Mama","Super! Idemo li na plažu?","Super! Gehen wir an den Strand?"],
  ["Ivana","Ali u subotu pada kiša.","Aber am Samstag regnet es."],
  ["Mama","Onda dođite na ručak!","Dann kommt zum Mittagessen!"],
  ["Ivana","Može! Vidimo se u subotu.","Gern! Wir sehen uns am Samstag."]],"q":[
  ["Muss Ivana am Samstag arbeiten?","Nein",["Ja","Nur morgens"]],
  ["Warum gehen sie nicht an den Strand?","Es regnet",["Es ist zu weit","Es ist zu heiß"]],
  ["Was machen sie stattdessen?","Zusammen mittagessen",["Einkaufen gehen","Nach Split fahren"]]]}},
{"id":"u6","city":"Dubrovnik","title":"Erzählen und planen","tips":[
["können, müssen, wollen","Danach steht die Grundform: Moram raditi. Mogu ist unregelmäßig: mogu, možeš, može, možemo, možete, mogu."],
["Vergangenheit","sam, si, je … plus Partizip, das sich nach dem Geschlecht richtet: bio sam (ein Mann spricht), bila sam (eine Frau spricht), bili smo (wir)."],
["Zukunft","ću, ćeš, će, ćemo, ćete, će plus Grundform: Sutra ću raditi. Steht die Grundform auf -ti vorn, fällt das i weg: Radit ću."],
["Gefallen","Sviđa mi se heißt wörtlich „es gefällt mir“. mi bedeutet hier „mir“."]],
"lessons":[
{"id":"u6l1","title":"Können und müssen",
 "w":[["mogu","ich kann"],["moram","ich muss"],["smijem","ich darf"],["trebam","ich brauche"],["znam","ich weiß"],["pomoć","Hilfe"],["zašto","warum"],["doći","kommen"]],
 "s":[
  ["Moram raditi.","Ich muss arbeiten.",{"hr":["Ja moram raditi"]}],
  ["Ne mogu doći.","Ich kann nicht kommen.",{"hr":["Ja ne mogu doći"]}],
  ["Trebam pomoć.","Ich brauche Hilfe.",{"hr":["Ja trebam pomoć"]}],
  ["Ne znam zašto.","Ich weiß nicht warum.",{"hr":["Ja ne znam zašto"]}],
  ["Možete li mi pomoći?","Können Sie mir helfen?"]],
 "g":[
  ["Moram ___.","raditi",["radim","radi"],"Ich muss arbeiten."],
  ["Ti ___ doći.","možeš",["mogu","može"],"Du kannst kommen."],
  ["___ li mi pomoći?","Možete",["Mogu","Možeš"],"Können Sie mir helfen?"]]},
{"id":"u6l2","title":"Was war?",
 "w":[["bio sam","ich war (ein Mann spricht)"],["bila sam","ich war (eine Frau spricht)"],["bili smo","wir waren"],["jeli smo","wir haben gegessen"],["putovali smo","wir sind gereist"],["prošli tjedan","letzte Woche"],["odmor","Urlaub"]],
 "s":[
  ["Bili smo u Dubrovniku.","Wir waren in Dubrovnik.",{"hr":["Mi smo bili u Dubrovniku"]}],
  ["Jeli smo ribu.","Wir haben Fisch gegessen.",{"hr":["Mi smo jeli ribu"]}],
  ["Ana je kupila kruh.","Ana hat Brot gekauft."],
  ["Marko je jučer radio.","Marko hat gestern gearbeitet.",{"hr":["Marko je radio jučer","Jučer je Marko radio"],"de":["Gestern hat Marko gearbeitet"]}],
  ["Prošli tjedan smo putovali.","Letzte Woche sind wir gereist.",{"hr":["Prošli smo tjedan putovali","Putovali smo prošli tjedan"],"de":["Wir sind letzte Woche gereist"]}]],
 "g":[
  ["Ana je ___ u Splitu.","bila",["bio","bilo"],"Ana war in Split."],
  ["Marko je ___ kruh.","kupio",["kupila","kupili"],"Marko hat Brot gekauft."],
  ["Mi ___ jeli ribu.","smo",["ste","su"],"Wir haben Fisch gegessen."]]},
{"id":"u6l3","title":"Pläne machen",
 "w":[["uskoro","bald"],["sljedeći tjedan","nächste Woche"],["vidjeti","sehen"],["putovati","reisen"],["raditi","arbeiten"],["ostati","bleiben"],["zajedno","zusammen"]],
 "s":[
  ["Sutra ću raditi.","Morgen werde ich arbeiten.",{"hr":["Ja ću sutra raditi","Radit ću sutra"],"de":["Ich werde morgen arbeiten"]}],
  ["Doći ću kasnije.","Ich werde später kommen.",{"hr":["Kasnije ću doći","Ja ću doći kasnije","Ja ću kasnije doći"],"de":["Später werde ich kommen"]}],
  ["Sljedeći tjedan ćemo putovati.","Nächste Woche werden wir reisen.",{"hr":["Sljedeći ćemo tjedan putovati","Putovat ćemo sljedeći tjedan","Mi ćemo putovati sljedeći tjedan"],"de":["Wir werden nächste Woche reisen"]}],
  ["Uskoro ću doći.","Ich werde bald kommen.",{"hr":["Doći ću uskoro","Ja ću uskoro doći","Ja ću doći uskoro"],"de":["Bald werde ich kommen"]}],
  ["Hoćeš li doći sutra?","Wirst du morgen kommen?",{"hr":["Hoćeš li sutra doći"]}]],
 "g":[
  ["Sutra ___ doći.","ću",["će","ćemo"],"Morgen werde ich kommen."],
  ["Mi ___ putovati zajedno.","ćemo",["ću","ćete"],"Wir werden zusammen reisen."],
  ["Što ___ raditi sutra?","ćeš",["ću","ćete"],"Was wirst du morgen machen?"]]},
{"id":"u6l4","title":"Ins Gespräch kommen",
 "w":[["mislim","ich denke"],["možda","vielleicht"],["naravno","natürlich"],["slažem se","ich stimme zu"],["sviđa mi se","es gefällt mir"],["žao mi je","es tut mir leid"],["nema problema","kein Problem"],["polako","langsam"]],
 "s":[
  ["Sviđa mi se Dubrovnik.","Dubrovnik gefällt mir.",{"hr":["Dubrovnik mi se sviđa"],"de":["Mir gefällt Dubrovnik"]}],
  ["Žao mi je, ne razumijem.","Es tut mir leid, ich verstehe nicht."],
  ["Govorite polako, molim.","Sprechen Sie langsam, bitte.",{"hr":["Molim, govorite polako"],"de":["Sprechen Sie bitte langsam","Bitte sprechen Sie langsam"]}],
  ["Možda ću doći.","Vielleicht werde ich kommen.",{"hr":["Ja ću možda doći","Doći ću možda"],"de":["Ich werde vielleicht kommen"]}],
  ["Naravno, nema problema!","Natürlich, kein Problem!"]],
 "g":[
  ["Sviđa ___ se grad.","mi",["ja","me"],"Die Stadt gefällt mir."],
  ["Žao mi ___.","je",["sam","se"],"Es tut mir leid."],
  ["Možete li ___, molim?","ponoviti",["ponovim","ponovite"],"Können Sie das bitte wiederholen?"]]}],
"d":{"id":"u6d","title":"Neuigkeiten","lines":[
  ["Mama","Jesi li čula? Luka je kupio kuću!","Hast du gehört? Luka hat ein Haus gekauft!"],
  ["Ivana","Stvarno? Gdje?","Wirklich? Wo?"],
  ["Mama","Blizu mora, u Zadru.","In der Nähe des Meeres, in Zadar."],
  ["Ivana","Baš lijepo! Kada se seli?","Echt schön! Wann zieht er um?"],
  ["Mama","Sljedeći mjesec. Morat ćemo mu pomoći.","Nächsten Monat. Wir werden ihm helfen müssen."],
  ["Ivana","Naravno, doći ćemo svi zajedno.","Natürlich, wir kommen alle zusammen."]],"q":[
  ["Was ist passiert?","Luka hat ein Haus gekauft",["Luka hat geheiratet","Luka hat ein Auto verkauft"]],
  ["Wo ist das?","In Zadar, nah am Meer",["In Split, im Zentrum","In Zagreb, am Bahnhof"]],
  ["Was planen sie?","Beim Umzug helfen",["Zusammen essen gehen","Nächste Woche verreisen"]]]}}
];
