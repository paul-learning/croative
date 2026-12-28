// Spanischkurs für Anfänger, Spanisch wie in Spanien. Aufbau wie in course.js, statt „hr“ steht bei den weiteren
// richtigen Sätzen „es“. ids nie ändern, daran hängt der Lernstand. Im Lernstand und bei den Aufnahmen steht vor
// jedem Text „es:“ (Logic.keyOf), damit er nicht mit einem kroatischen zusammenstößt.
const COURSE_ES = [
{"id":"es1","city":"Barcelona","title":"Begrüßen und vorstellen","tips":[
["So liest du Spanisch","Fast alles wird gelesen, wie es dasteht. h bleibt stumm (hola), ll klingt wie j (me llamo), ñ wie „nj“ (España). j und g vor e oder i klingen wie „ch“ in „Dach“. c vor e oder i und z klingen in Spanien gelispelt wie im englischen „think“, in Lateinamerika und bei den Stimmen hier wie ein scharfes s."],
["Zeichen am Satzanfang","Fragen und Ausrufe beginnen mit umgedrehten Zeichen: ¿Cómo estás? ¡Hola!"],
["sein für Name und Herkunft","soy, eres, es, somos, sois, son. Das „ich“ kannst du weglassen: Soy Pablo."],
["Wie geht es dir?","Für das Befinden nimmt man ein anderes „sein“: estoy, estás, está. Estoy bien heißt „Mir geht es gut“."]],
"lessons":[
{"id":"es1l1","title":"¡Hola!",
 "w":[["hola","hallo"],["buenos días","guten Morgen"],["buenas tardes","guten Tag (ab mittags)"],["buenas noches","guten Abend, gute Nacht"],["adiós","tschüss"],["hasta luego","bis später"],["gracias","danke"],["por favor","bitte"]],
 "s":[
  ["¡Hola, Lucía!","Hallo, Lucía!"],
  ["¡Buenos días, Pablo!","Guten Morgen, Pablo!"],
  ["¡Buenas tardes, señora García!","Guten Tag, Frau García!"],
  ["¡Buenas noches y gracias!","Gute Nacht und danke!"],
  ["¡Adiós, hasta luego!","Tschüss, bis später!",{"es":["Hasta luego, adiós"],"de":["Bis später, tschüss"]}]],
 "g":[
  ["¡Buenos ___, Pablo!","días",["tardes","noches"],"Guten Morgen, Pablo!"],
  ["¡Buenas ___!","noches",["días","luego"],"Gute Nacht!"],
  ["¡Hasta ___!","luego",["gracias","días"],"Bis später!"]]},
{"id":"es1l2","title":"Wer bist du?",
 "w":[["yo","ich"],["tú","du"],["sí","ja"],["no","nein, nicht"],["quién","wer"],["me llamo","ich heiße"],["te llamas","du heißt"],["encantado","freut mich (sagt ein Mann)"],["encantada","freut mich (sagt eine Frau)"]],
 "s":[
  ["Yo soy Pablo.","Ich bin Pablo.",{"es":["Soy Pablo"]}],
  ["Me llamo Lucía.","Ich heiße Lucía."],
  ["¿Quién eres?","Wer bist du?"],
  ["¿Cómo te llamas?","Wie heißt du?"],
  ["Encantada, soy Marta.","Freut mich, ich bin Marta.",{"es":["Soy Marta, encantada"],"de":["Ich bin Marta, freut mich"]}]],
 "g":[
  ["Yo ___ Lucía.","soy",["eres","es"],"Ich bin Lucía."],
  ["Tú ___ Pablo.","eres",["soy","es"],"Du bist Pablo."],
  ["Me ___ Marta.","llamo",["llamas","llama"],"Ich heiße Marta."]]},
{"id":"es1l3","title":"Wie geht's?",
 "w":[["cómo","wie"],["cómo estás","wie geht es dir"],["cómo está usted","wie geht es Ihnen"],["bien","gut"],["mal","schlecht"],["regular","so lala"],["muy","sehr"],["y tú","und du, und dir"]],
 "s":[
  ["¿Cómo estás?","Wie geht es dir?"],
  ["Estoy bien, gracias.","Mir geht es gut, danke.",{"es":["Gracias, estoy bien"],"de":["Es geht mir gut, danke","Danke, mir geht es gut","Danke, es geht mir gut"]}],
  ["¿Cómo está usted, señora García?","Wie geht es Ihnen, Frau García?",{"es":["Señora García, cómo está usted","Cómo está, señora García","Señora García, cómo está"],"de":["Frau García, wie geht es Ihnen"]}],
  ["Estoy muy bien.","Mir geht es sehr gut.",{"de":["Es geht mir sehr gut"]}],
  ["Muy bien, ¿y tú?","Sehr gut, und dir?"]],
 "g":[
  ["¿Cómo ___, Pablo?","estás",["está","estoy"],"Wie geht es dir, Pablo?"],
  ["¿Cómo ___ usted?","está",["estás","estoy"],"Wie geht es Ihnen?"],
  ["___ bien, gracias.","Estoy",["Estás","Soy"],"Mir geht es gut, danke."]]},
{"id":"es1l4","title":"Woher kommst du?",
 "w":[["de dónde","woher"],["de","von, aus"],["España","Spanien"],["Alemania","Deutschland"],["Austria","Österreich"],["Suiza","die Schweiz"],["hablo","ich spreche"],["un poco","ein bisschen"],["español","Spanisch"],["alemán","Deutsch"]],
 "s":[
  ["¿De dónde eres?","Woher bist du?",{"de":["Woher kommst du"]}],
  ["Soy de Alemania.","Ich bin aus Deutschland.",{"de":["Ich komme aus Deutschland"]}],
  ["Soy de Austria.","Ich bin aus Österreich.",{"de":["Ich komme aus Österreich"]}],
  ["Hablo alemán.","Ich spreche Deutsch."],
  ["Hablo un poco de español.","Ich spreche ein bisschen Spanisch."]],
 "g":[
  ["Soy ___ Austria.","de",["en","un"],"Ich bin aus Österreich."],
  ["Hablo un ___ de español.","poco",["muy","bien"],"Ich spreche ein bisschen Spanisch."],
  ["___ alemán.","Hablo",["Hablas","Habla"],"Ich spreche Deutsch."]]}],
"d":{"id":"es1d","title":"Lucía ruft an","lines":[
  ["Lucía","¡Hola, Pablo! ¿Cómo estás?","Hallo, Pablo! Wie geht es dir?"],
  ["Pablo","Muy bien, gracias. ¿Y tú?","Sehr gut, danke. Und dir?"],
  ["Lucía","Bien, bien. ¿De dónde es Marta?","Gut, gut. Woher ist Marta?"],
  ["Pablo","Marta es de Austria. Habla alemán.","Marta ist aus Österreich. Sie spricht Deutsch."],
  ["Lucía","¡Qué bien! Yo hablo un poco de alemán.","Wie schön! Ich spreche ein bisschen Deutsch."]],"q":[
  ["Wie geht es Pablo?","Sehr gut",["Schlecht","So lala"]],
  ["Woher ist Marta?","Aus Österreich",["Aus Spanien","Aus der Schweiz"]],
  ["Was sagt Lucía über sich?","Sie spricht ein bisschen Deutsch",["Sie wohnt in Österreich","Sie versteht kein Deutsch"]]]}},
{"id":"es2","city":"Valencia","title":"Im Café und Restaurant","tips":[
["der und ein","el und un stehen vor männlichen Wörtern (el café, un zumo), la und una vor weiblichen (la leche, una mesa). Viele Wörter auf -o sind männlich, viele auf -a weiblich."],
["mögen","Me gusta el queso heißt wörtlich „Mir gefällt der Käse“. Bei mehreren Dingen steht gustan: Me gustan las patatas."],
["Höflich bestellen","Quiero oder einfach das Gewünschte, dazu por favor. Das reicht in jedem Café."],
["Ausnahme beim Wasser","agua ist weiblich, trotzdem heißt es el agua. So stoßen nicht zwei a zusammen."]],
"lessons":[
{"id":"es2l1","title":"Etwas zu trinken",
 "w":[["quiero","ich möchte"],["café","Kaffee"],["leche","Milch"],["agua","Wasser"],["zumo","Saft"],["té","Tee"],["cerveza","Bier"],["vino","Wein"],["con","mit"]],
 "s":[
  ["Un café, por favor.","Einen Kaffee, bitte.",{"es":["Por favor, un café"],"de":["Bitte einen Kaffee"]}],
  ["Quiero un café con leche.","Ich möchte einen Kaffee mit Milch."],
  ["Un zumo y un té, por favor.","Einen Saft und einen Tee, bitte.",{"es":["Un té y un zumo, por favor","Por favor, un zumo y un té","Por favor, un té y un zumo"],"de":["Einen Tee und einen Saft, bitte","Bitte einen Saft und einen Tee","Bitte einen Tee und einen Saft"]}],
  ["Quiero agua, por favor.","Ich möchte Wasser, bitte.",{"es":["Por favor, quiero agua"],"de":["Ich möchte bitte Wasser","Bitte, ich möchte Wasser"]}],
  ["Una cerveza, por favor.","Ein Bier, bitte.",{"es":["Por favor, una cerveza"],"de":["Bitte ein Bier"]}]],
 "g":[
  ["Quiero un café ___ leche.","con",["de","y"],"Ich möchte einen Kaffee mit Milch."],
  ["___ cerveza, por favor.","Una",["Un","Uno"],"Ein Bier, bitte."],
  ["Quiero ___ zumo.","un",["una","unas"],"Ich möchte einen Saft."]]},
{"id":"es2l2","title":"Etwas zu essen",
 "w":[["pan","Brot"],["queso","Käse"],["jamón","Schinken"],["carne","Fleisch"],["pescado","Fisch"],["ensalada","Salat"],["fruta","Obst"],["patatas","Kartoffeln"],["me gusta","ich mag"]],
 "s":[
  ["Me gusta el queso.","Ich mag Käse.",{"es":["El queso me gusta"]}],
  ["No me gusta el pescado.","Ich mag keinen Fisch.",{"es":["El pescado no me gusta"]}],
  ["Quiero pan con jamón.","Ich möchte Brot mit Schinken."],
  ["¿Te gusta la carne?","Magst du Fleisch?",{"es":["La carne te gusta"]}],
  ["La ensalada está muy buena.","Der Salat ist sehr gut."]],
 "g":[
  ["Me ___ el queso.","gusta",["gustan","gusto"],"Ich mag Käse."],
  ["Me ___ las patatas.","gustan",["gusta","gustas"],"Ich mag Kartoffeln."],
  ["No ___ gusta la carne.","me",["yo","mi"],"Ich mag kein Fleisch."]]},
{"id":"es2l3","title":"Im Restaurant",
 "w":[["mesa","Tisch"],["carta","Speisekarte"],["cuenta","Rechnung"],["para","für"],["camarero","Kellner"],["rico","lecker"],["tengo hambre","ich habe Hunger"],["tengo sed","ich habe Durst"],["algo más","noch etwas"]],
 "s":[
  ["La cuenta, por favor.","Die Rechnung, bitte.",{"es":["Por favor, la cuenta"],"de":["Bitte die Rechnung"]}],
  ["Una mesa para dos, por favor.","Einen Tisch für zwei, bitte.",{"es":["Por favor, una mesa para dos"],"de":["Bitte einen Tisch für zwei"]}],
  ["Tengo mucha hambre.","Ich habe großen Hunger."],
  ["¿Quiere algo más?","Möchten Sie noch etwas?"],
  ["El pescado está muy rico.","Der Fisch ist sehr lecker."]],
 "g":[
  ["Una mesa ___ dos, por favor.","para",["de","muy"],"Einen Tisch für zwei, bitte."],
  ["La ___, por favor.","cuenta",["mesa","carta"],"Die Rechnung, bitte."],
  ["___ sed.","Tengo",["Estoy","Soy"],"Ich habe Durst."]]},
{"id":"es2l4","title":"Zahlen bis zehn",
 "w":[["uno","eins"],["dos","zwei"],["tres","drei"],["cuatro","vier"],["cinco","fünf"],["seis","sechs"],["siete","sieben"],["ocho","acht"],["nueve","neun"],["diez","zehn"]],
 "s":[
  ["Dos cafés, por favor.","Zwei Kaffee, bitte.",{"es":["Por favor, dos cafés"],"de":["Bitte zwei Kaffee"]}],
  ["Son ocho euros.","Das macht acht Euro."],
  ["Una mesa para cuatro, por favor.","Einen Tisch für vier, bitte.",{"es":["Por favor, una mesa para cuatro"],"de":["Bitte einen Tisch für vier"]}],
  ["Quiero tres zumos.","Ich möchte drei Säfte."],
  ["¿Cuánto cuesta el vino?","Wie viel kostet der Wein?",{"es":["El vino cuánto cuesta"]}]],
 "g":[
  ["___ cafés, por favor.","Dos",["Un","Uno"],"Zwei Kaffee, bitte."],
  ["Son diez ___.","euros",["euro","café"],"Das macht zehn Euro."],
  ["Una mesa para ___.","seis",["siete","tres"],"Einen Tisch für sechs."]]}],
"d":{"id":"es2d","title":"Im Café","lines":[
  ["Camarero","Buenas tardes. ¿Qué quieren?","Guten Tag. Was möchten Sie?"],
  ["Marta","Un café con leche, por favor.","Einen Kaffee mit Milch, bitte."],
  ["Pablo","Para mí, un zumo y pan con jamón.","Für mich einen Saft und Brot mit Schinken."],
  ["Camarero","Muy bien. ¿Algo más?","Sehr gut. Noch etwas?"],
  ["Marta","No, gracias. ¿Cuánto es?","Nein, danke. Wie viel macht das?"],
  ["Camarero","Son nueve euros.","Das macht neun Euro."]],"q":[
  ["Was trinkt Marta?","Kaffee mit Milch",["Tee","Saft"]],
  ["Was isst Pablo?","Brot mit Schinken",["Salat","Fisch"]],
  ["Wie viel müssen sie bezahlen?","Neun Euro",["Sechs Euro","Zehn Euro"]]]}},
{"id":"es3","city":"Madrid","title":"Familie und Freunde","tips":[
["mein und dein","mi madre, mi padre: mi bleibt für beide gleich, ebenso tu (dein). Bei mehreren kommt ein s dazu: mis amigos."],
["haben","tengo, tienes, tiene, tenemos, tenéis, tienen."],
["Eigenschaften passen sich an","Mi padre es simpático, mi madre es simpática. Mehrzahl mit s: simpáticos, simpáticas. Wörter auf -e und viele auf Konsonant ändern sich nicht: grande, joven."],
["Zweimal „sein“","ser steht für das, was jemand ist: Es simpático. estar steht für den Zustand und den Ort: Está cansado, está en casa."]],
"lessons":[
{"id":"es3l1","title":"Meine Familie",
 "w":[["madre","Mutter"],["padre","Vater"],["hermano","Bruder"],["hermana","Schwester"],["hijo","Sohn"],["hija","Tochter"],["abuela","Oma"],["abuelo","Opa"],["familia","Familie"]],
 "s":[
  ["Esta es mi madre.","Das ist meine Mutter."],
  ["Este es mi padre.","Das ist mein Vater."],
  ["Mi hermano vive en Madrid.","Mein Bruder wohnt in Madrid."],
  ["Mi hermana se llama Marta.","Meine Schwester heißt Marta."],
  ["Esta es mi familia.","Das ist meine Familie."]],
 "g":[
  ["___ es mi madre.","Esta",["Este","Estos"],"Das ist meine Mutter."],
  ["___ es mi hermano.","Este",["Esta","Estos"],"Das ist mein Bruder."],
  ["Mi hija se ___ Lucía.","llama",["llamo","llamas"],"Meine Tochter heißt Lucía."]]},
{"id":"es3l2","title":"Haben und nicht haben",
 "w":[["tengo","ich habe"],["no tengo","ich habe nicht, ich habe kein"],["tienes","du hast"],["niños","Kinder"],["amigo","Freund"],["amiga","Freundin"],["marido","Ehemann"],["perro","Hund"],["gato","Katze"]],
 "s":[
  ["Tengo un hermano y una hermana.","Ich habe einen Bruder und eine Schwester.",{"es":["Tengo una hermana y un hermano"],"de":["Ich habe eine Schwester und einen Bruder"]}],
  ["¿Tienes un perro?","Hast du einen Hund?"],
  ["No tengo gato.","Ich habe keine Katze.",{"es":["No tengo un gato"]}],
  ["Mi amiga tiene dos niños.","Meine Freundin hat zwei Kinder."],
  ["Mi marido habla español.","Mein Mann spricht Spanisch."]],
 "g":[
  ["___ un gato.","Tengo",["Tienes","Tiene"],"Ich habe eine Katze."],
  ["¿___ niños?","Tienes",["Tengo","Tienen"],"Hast du Kinder?"],
  ["Mi amiga ___ un perro.","tiene",["tengo","tienes"],"Meine Freundin hat einen Hund."]]},
{"id":"es3l3","title":"Groß, klein, schön",
 "w":[["grande","groß"],["pequeño","klein"],["viejo","alt"],["joven","jung"],["bonito","schön"],["nuevo","neu"],["simpático","nett"],["casa","Haus"],["ciudad","Stadt"]],
 "s":[
  ["La ciudad es muy bonita.","Die Stadt ist sehr schön."],
  ["Mi abuela es simpática.","Meine Oma ist nett."],
  ["Mi perro es pequeño.","Mein Hund ist klein."],
  ["La casa es nueva.","Das Haus ist neu."],
  ["Mi hermano es joven.","Mein Bruder ist jung."]],
 "g":[
  ["La casa es ___.","pequeña",["pequeño","pequeños"],"Das Haus ist klein."],
  ["Mi padre es ___.","simpático",["simpática","simpáticos"],"Mein Vater ist nett."],
  ["Las casas son ___.","bonitas",["bonita","bonitos"],"Die Häuser sind schön."]]},
{"id":"es3l4","title":"Wie fühlst du dich?",
 "w":[["cansado","müde"],["contento","zufrieden"],["enfermo","krank"],["triste","traurig"],["aquí","hier"],["ahora","jetzt"],["hoy","heute"],["siempre","immer"],["mucho","viel"]],
 "s":[
  ["Hoy estoy cansada.","Heute bin ich müde.",{"es":["Estoy cansada hoy"],"de":["Ich bin heute müde"]}],
  ["Mi hija está enferma.","Meine Tochter ist krank."],
  ["Pablo está muy contento.","Pablo ist sehr zufrieden."],
  ["Mi madre está en casa.","Meine Mutter ist zu Hause."],
  ["¿Dónde está tu hermano ahora?","Wo ist dein Bruder jetzt?",{"es":["Dónde está ahora tu hermano","Ahora dónde está tu hermano"],"de":["Wo ist jetzt dein Bruder"]}]],
 "g":[
  ["Mi hijo ___ enfermo.","está",["es","estoy"],"Mein Sohn ist krank."],
  ["Lucía está ___.","cansada",["cansado","cansadas"],"Lucía ist müde."],
  ["Mi padre ___ simpático.","es",["eres","soy"],"Mein Vater ist nett."]]}],
"d":{"id":"es3d","title":"Das Familienfoto","lines":[
  ["Pablo","¿Quién es esta?","Wer ist das?"],
  ["Lucía","Es mi hermana Ana. Vive en Madrid.","Das ist meine Schwester Ana. Sie wohnt in Madrid."],
  ["Pablo","¿Tiene niños?","Hat sie Kinder?"],
  ["Lucía","Sí, tiene un hijo y dos hijas.","Ja, sie hat einen Sohn und zwei Töchter."],
  ["Pablo","¿Y el perro?","Und der Hund?"],
  ["Lucía","Es de mi abuelo. Es viejo, pero muy simpático.","Er gehört meinem Opa. Er ist alt, aber sehr nett."]],"q":[
  ["Wer ist auf dem Foto?","Lucías Schwester",["Lucías Mutter","Lucías Freundin"]],
  ["Wie viele Töchter hat Ana?","Zwei",["Eine","Drei"]],
  ["Wem gehört der Hund?","Dem Opa",["Ana","Lucía"]]]}},
{"id":"es4","city":"Toledo","title":"Unterwegs","tips":[
["es gibt","hay heißt „es gibt“ und ändert sich nie: Hay una farmacia. Weißt du schon, was du suchst, fragst du mit está: ¿Dónde está la farmacia?"],
["nach und mit","Nach einem Ort steht a: Voy a Madrid. Das Verkehrsmittel steht mit en: en tren, en coche."],
["Aus zwei wird eins","a und el werden zu al, de und el zu del: al lado del hotel."],
["Uhrzeit","Es la una, aber son las dos. Halb drei heißt „zwei und halb“: las dos y media."]],
"lessons":[
{"id":"es4l1","title":"Wo ist ...?",
 "w":[["dónde","wo"],["hay","es gibt"],["estación","Bahnhof"],["hotel","Hotel"],["playa","Strand"],["calle","Straße"],["farmacia","Apotheke"],["baño","Toilette, Bad"],["cerca","in der Nähe"],["lejos","weit weg"]],
 "s":[
  ["¿Dónde está el baño?","Wo ist die Toilette?"],
  ["¿Dónde está la estación?","Wo ist der Bahnhof?"],
  ["La playa está cerca.","Der Strand ist in der Nähe."],
  ["El hotel está muy lejos.","Das Hotel ist sehr weit weg."],
  ["Aquí hay una farmacia.","Hier gibt es eine Apotheke.",{"es":["Hay una farmacia aquí","Hay aquí una farmacia"],"de":["Es gibt hier eine Apotheke"]}]],
 "g":[
  ["¿Dónde ___ la playa?","está",["es","hay"],"Wo ist der Strand?"],
  ["¿___ una farmacia aquí?","Hay",["Está","Es"],"Gibt es hier eine Apotheke?"],
  ["¿Dónde está ___ estación?","la",["el","los"],"Wo ist der Bahnhof?"]]},
{"id":"es4l2","title":"Nach dem Weg fragen",
 "w":[["a la derecha","rechts"],["a la izquierda","links"],["todo recto","geradeaus"],["primera","erste"],["segunda","zweite"],["al lado de","neben"],["plaza","Platz"],["mapa","Landkarte"]],
 "s":[
  ["La estación está a la derecha.","Der Bahnhof ist rechts.",{"es":["A la derecha está la estación","Está a la derecha la estación"],"de":["Rechts ist der Bahnhof"]}],
  ["El hotel está a la izquierda.","Das Hotel ist links.",{"es":["A la izquierda está el hotel","Está a la izquierda el hotel"],"de":["Links ist das Hotel"]}],
  ["Todo recto y a la derecha.","Geradeaus und rechts."],
  ["Es la segunda calle a la izquierda.","Es ist die zweite Straße links."],
  ["La farmacia está al lado del hotel.","Die Apotheke ist neben dem Hotel.",{"es":["Al lado del hotel está la farmacia"],"de":["Neben dem Hotel ist die Apotheke"]}]],
 "g":[
  ["Está a la ___.","izquierda",["derecha","recto"],"Es ist links."],
  ["La plaza está al lado ___ hotel.","del",["de","el"],"Der Platz ist neben dem Hotel."],
  ["Es la ___ calle.","primera",["primero","segundo"],"Es ist die erste Straße."]]},
{"id":"es4l3","title":"Bus und Zug",
 "w":[["tren","Zug"],["autobús","Bus"],["coche","Auto"],["avión","Flugzeug"],["billete","Fahrkarte"],["sale","fährt ab"],["llega","kommt an"],["voy","ich gehe, ich fahre"],["mañana","morgen"]],
 "s":[
  ["Un billete a Toledo, por favor.","Eine Fahrkarte nach Toledo, bitte.",{"es":["Por favor, un billete a Toledo"],"de":["Bitte eine Fahrkarte nach Toledo"]}],
  ["El tren sale a las ocho.","Der Zug fährt um acht ab.",{"es":["A las ocho sale el tren"],"de":["Um acht fährt der Zug ab"]}],
  ["Voy a Madrid en tren.","Ich fahre mit dem Zug nach Madrid.",{"es":["Voy en tren a Madrid"],"de":["Ich fahre nach Madrid mit dem Zug"]}],
  ["¿A qué hora llega el autobús?","Um wie viel Uhr kommt der Bus an?",{"es":["El autobús a qué hora llega"]}],
  ["Mañana voy a la playa.","Morgen gehe ich zum Strand.",{"es":["Voy a la playa mañana","Voy mañana a la playa"],"de":["Ich gehe morgen zum Strand"]}]],
 "g":[
  ["Voy ___ Madrid.","a",["en","de"],"Ich fahre nach Madrid."],
  ["Voy ___ coche.","en",["a","con"],"Ich fahre mit dem Auto."],
  ["El tren ___ a las nueve.","sale",["salgo","sales"],"Der Zug fährt um neun ab."]]},
{"id":"es4l4","title":"Uhrzeit und Wochentage",
 "w":[["qué hora es","wie spät ist es"],["semana","Woche"],["lunes","Montag"],["martes","Dienstag"],["miércoles","Mittwoch"],["jueves","Donnerstag"],["viernes","Freitag"],["sábado","Samstag"],["domingo","Sonntag"]],
 "s":[
  ["¿Qué hora es?","Wie spät ist es?"],
  ["Son las tres.","Es ist drei Uhr."],
  ["Son las dos y media.","Es ist halb drei."],
  ["El sábado voy a Valencia.","Am Samstag fahre ich nach Valencia.",{"es":["Voy a Valencia el sábado","Voy el sábado a Valencia"],"de":["Ich fahre am Samstag nach Valencia"]}],
  ["El lunes voy a la ciudad.","Am Montag fahre ich in die Stadt.",{"es":["Voy a la ciudad el lunes","Voy el lunes a la ciudad"],"de":["Ich fahre am Montag in die Stadt"]}]],
 "g":[
  ["___ las cuatro.","Son",["Es","Está"],"Es ist vier Uhr."],
  ["___ la una.","Es",["Son","Está"],"Es ist ein Uhr."],
  ["___ domingo voy a la playa.","El",["La","En"],"Am Sonntag gehe ich zum Strand."]]}],
"d":{"id":"es4d","title":"Am Bahnhof","lines":[
  ["Marta","Perdón, ¿dónde está la estación?","Entschuldigung, wo ist der Bahnhof?"],
  ["Pablo","Todo recto y a la izquierda. Está cerca.","Geradeaus und links. Er ist in der Nähe."],
  ["Marta","Gracias. ¿Hay un tren a Toledo?","Danke. Gibt es einen Zug nach Toledo?"],
  ["Pablo","Sí, sale a las diez y media.","Ja, er fährt um halb elf ab."],
  ["Marta","¿Y qué hora es ahora?","Und wie spät ist es jetzt?"],
  ["Pablo","Son las diez.","Es ist zehn Uhr."]],"q":[
  ["Wo ist der Bahnhof?","In der Nähe",["Weit weg","Neben dem Hotel"]],
  ["Wohin möchte Marta fahren?","Nach Toledo",["Nach Madrid","An den Strand"]],
  ["Wann fährt der Zug?","Um halb elf",["Um zehn","Um halb zehn"]]]}},
{"id":"es5","city":"Granada","title":"Einkaufen und Alltag","tips":[
["Farben","Farben stehen hinter dem Wort und passen sich an: una camisa roja, zapatos negros. azul und verde haben für männlich und weiblich dieselbe Form."],
["Regelmäßige Verben","trabajar: trabajo, trabajas, trabaja. comer: como, comes, come. vivir: vivo, vives, vive. An der Endung hört man, wer gemeint ist."],
["aufstehen","levantarse braucht ein kleines Wort davor: me levanto, te levantas, se levanta."],
["Wetter","Das Wetter „macht“ man: hace calor, hace frío, hace sol."]],
"lessons":[
{"id":"es5l1","title":"Auf dem Markt",
 "w":[["cuánto cuesta","wie viel kostet"],["caro","teuer"],["barato","billig"],["tienda","Laden"],["mercado","Markt"],["dinero","Geld"],["tarjeta","Karte zum Bezahlen"],["comprar","kaufen"],["bolsa","Tüte"]],
 "s":[
  ["¿Cuánto cuesta esto?","Wie viel kostet das?",{"es":["Esto cuánto cuesta"]}],
  ["Es muy caro.","Das ist sehr teuer.",{"de":["Es ist sehr teuer"]}],
  ["¿Puedo pagar con tarjeta?","Kann ich mit Karte bezahlen?"],
  ["Quiero comprar fruta en el mercado.","Ich möchte auf dem Markt Obst kaufen.",{"es":["Quiero comprar en el mercado fruta","En el mercado quiero comprar fruta"],"de":["Ich möchte Obst auf dem Markt kaufen","Auf dem Markt möchte ich Obst kaufen"]}],
  ["No tengo dinero.","Ich habe kein Geld."]],
 "g":[
  ["¿Cuánto ___ el pan?","cuesta",["cuestan","cuestas"],"Wie viel kostet das Brot?"],
  ["¿Cuánto ___ las patatas?","cuestan",["cuesta","cuestas"],"Wie viel kosten die Kartoffeln?"],
  ["La carne es ___.","cara",["caro","caros"],"Das Fleisch ist teuer."]]},
{"id":"es5l2","title":"Kleidung und Farben",
 "w":[["camisa","Hemd"],["pantalón","Hose"],["vestido","Kleid"],["zapatos","Schuhe"],["rojo","rot"],["azul","blau"],["verde","grün"],["negro","schwarz"],["blanco","weiß"]],
 "s":[
  ["El vestido rojo es bonito.","Das rote Kleid ist schön."],
  ["Busco zapatos negros.","Ich suche schwarze Schuhe."],
  ["La camisa blanca cuesta diez euros.","Das weiße Hemd kostet zehn Euro."],
  ["¿Tiene este pantalón en azul?","Haben Sie diese Hose in Blau?"],
  ["Me gusta el color verde.","Ich mag die Farbe Grün.",{"es":["El color verde me gusta"]}]],
 "g":[
  ["Quiero una camisa ___.","roja",["rojo","rojos"],"Ich möchte ein rotes Hemd."],
  ["Los zapatos son ___.","negros",["negro","negras"],"Die Schuhe sind schwarz."],
  ["Me ___ estos zapatos.","gustan",["gusta","gusto"],"Ich mag diese Schuhe."]]},
{"id":"es5l3","title":"Mein Tag",
 "w":[["me levanto","ich stehe auf"],["desayuno","ich frühstücke"],["trabajo","ich arbeite, Arbeit"],["como","ich esse"],["ceno","ich esse zu Abend"],["cocino","ich koche"],["duermo","ich schlafe"],["temprano","früh"],["tarde","spät"]],
 "s":[
  ["Me levanto a las siete.","Ich stehe um sieben auf.",{"es":["A las siete me levanto"],"de":["Um sieben stehe ich auf"]}],
  ["Por la mañana desayuno fruta.","Morgens frühstücke ich Obst.",{"es":["Desayuno fruta por la mañana","Desayuno por la mañana fruta"],"de":["Ich frühstücke morgens Obst"]}],
  ["Hoy trabajo en casa.","Heute arbeite ich zu Hause.",{"es":["Trabajo en casa hoy","Trabajo hoy en casa"],"de":["Ich arbeite heute zu Hause"]}],
  ["Cocino para mi familia.","Ich koche für meine Familie.",{"es":["Para mi familia cocino"],"de":["Für meine Familie koche ich"]}],
  ["Siempre ceno muy tarde.","Ich esse immer sehr spät zu Abend.",{"es":["Ceno siempre muy tarde","Ceno muy tarde siempre"]}]],
 "g":[
  ["___ levanto a las ocho.","Me",["Te","Se"],"Ich stehe um acht auf."],
  ["Yo ___ mucho.","trabajo",["trabajas","trabaja"],"Ich arbeite viel."],
  ["¿Dónde ___ hoy?","comes",["como","come"],"Wo isst du heute?"]]},
{"id":"es5l4","title":"Wetter und Freizeit",
 "w":[["hace calor","es ist heiß"],["hace frío","es ist kalt"],["sol","Sonne"],["lluvia","Regen"],["mar","Meer"],["montaña","Berg"],["música","Musik"],["libro","Buch"],["nadar","schwimmen"],["bailar","tanzen"]],
 "s":[
  ["Hoy hace mucho calor.","Heute ist es sehr heiß.",{"es":["Hace mucho calor hoy","Hace hoy mucho calor"],"de":["Es ist heute sehr heiß"]}],
  ["Me gusta nadar en el mar.","Ich schwimme gern im Meer.",{"es":["Nadar en el mar me gusta"],"de":["Im Meer schwimme ich gern"]}],
  ["¿Te gusta bailar?","Tanzt du gern?"],
  ["Mañana hace sol.","Morgen scheint die Sonne.",{"es":["Hace sol mañana"],"de":["Die Sonne scheint morgen"]}],
  ["No me gusta la lluvia.","Ich mag den Regen nicht.",{"es":["La lluvia no me gusta"]}]],
 "g":[
  ["Hoy ___ frío.","hace",["es","está"],"Heute ist es kalt."],
  ["Me ___ bailar.","gusta",["gustan","gusto"],"Ich tanze gern."],
  ["¿Te gusta ___?","nadar",["nado","nadas"],"Schwimmst du gern?"]]}],
"d":{"id":"es5d","title":"Das rote Kleid","lines":[
  ["Marta","Buenos días. ¿Cuánto cuesta este vestido?","Guten Morgen. Wie viel kostet dieses Kleid?"],
  ["Pablo","¿El rojo? Cuesta cuarenta euros.","Das rote? Es kostet vierzig Euro."],
  ["Marta","Es muy caro. ¿Y el azul?","Das ist sehr teuer. Und das blaue?"],
  ["Pablo","El azul es más barato. Cuesta veinte.","Das blaue ist billiger. Es kostet zwanzig."],
  ["Marta","Muy bien, quiero el azul. ¿Puedo pagar con tarjeta?","Sehr gut, ich möchte das blaue. Kann ich mit Karte bezahlen?"],
  ["Pablo","Sí, claro.","Ja, natürlich."]],"q":[
  ["Was möchte Marta kaufen?","Ein Kleid",["Eine Hose","Schuhe"]],
  ["Welches nimmt sie?","Das blaue",["Das rote","Das schwarze"]],
  ["Wie bezahlt sie?","Mit Karte",["Gar nicht","Mit Bargeld"]]]}},
{"id":"es6","city":"Sevilla","title":"Mitreden und Pläne machen","tips":[
["warum und weil","por qué (zwei Wörter, mit Akzent) fragt „warum“, porque (ein Wort) antwortet „weil“."],
["können und müssen","puedo und tengo que stehen vor der Grundform: Puedo venir. Tengo que trabajar."],
["Zukunft leicht gemacht","voy, vas, va, vamos, vais, van mit a und der Grundform: Voy a viajar heißt „Ich werde reisen“."],
["Gestern","Bei -ar endet „ich“ in der Vergangenheit auf -é (hablé, compré), bei -er und -ir auf -í (comí). fui heißt „ich war“ und „ich ging“."]],
"lessons":[
{"id":"es6l1","title":"Nachfragen, wenn es zu schnell geht",
 "w":[["perdón","Entschuldigung"],["no entiendo","ich verstehe nicht"],["más despacio","langsamer"],["otra vez","noch einmal"],["qué","was"],["por qué","warum"],["porque","weil"],["qué significa","was bedeutet"],["quizás","vielleicht"]],
 "s":[
  ["Perdón, no entiendo.","Entschuldigung, ich verstehe nicht.",{"es":["No entiendo, perdón"],"de":["Ich verstehe nicht, Entschuldigung"]}],
  ["Más despacio, por favor.","Langsamer, bitte.",{"es":["Por favor, más despacio"],"de":["Bitte langsamer"]}],
  ["¿Qué significa esta palabra?","Was bedeutet dieses Wort?",{"es":["Esta palabra qué significa"]}],
  ["¿Puede hablar más despacio?","Können Sie langsamer sprechen?"],
  ["Otra vez, por favor.","Noch einmal, bitte.",{"es":["Por favor, otra vez"],"de":["Bitte noch einmal"]}]],
 "g":[
  ["No ___.","entiendo",["entiendes","entiende"],"Ich verstehe nicht."],
  ["¿___ no vienes?","Por qué",["Porque","Quién"],"Warum kommst du nicht?"],
  ["No voy ___ estoy cansada.","porque",["por qué","quién"],"Ich gehe nicht, weil ich müde bin."]]},
{"id":"es6l2","title":"Können und müssen",
 "w":[["puedo","ich kann"],["puedes","du kannst"],["tengo que","ich muss"],["necesito","ich brauche"],["ayudar","helfen"],["venir","kommen"],["hacer","machen"],["ir","gehen, fahren"],["médico","Arzt"]],
 "s":[
  ["¿Me puedes ayudar?","Kannst du mir helfen?"],
  ["Tengo que ir al trabajo.","Ich muss zur Arbeit gehen."],
  ["Hoy no puedo venir.","Heute kann ich nicht kommen.",{"es":["No puedo venir hoy"],"de":["Ich kann heute nicht kommen"]}],
  ["Necesito un médico.","Ich brauche einen Arzt."],
  ["¿Qué quieres hacer mañana?","Was möchtest du morgen machen?",{"es":["Mañana qué quieres hacer"]}]],
 "g":[
  ["___ que trabajar.","Tengo",["Puedo","Necesito"],"Ich muss arbeiten."],
  ["¿___ venir mañana?","Puedes",["Puedo","Pueden"],"Kannst du morgen kommen?"],
  ["No ___ dormir.","puedo",["tengo","soy"],"Ich kann nicht schlafen."]]},
{"id":"es6l3","title":"Pläne machen",
 "w":[["vamos","gehen wir, los geht's"],["viajar","reisen"],["vacaciones","Urlaub, Ferien"],["verano","Sommer"],["invierno","Winter"],["fiesta","Party"],["cumpleaños","Geburtstag"],["juntos","zusammen"],["el año que viene","nächstes Jahr"]],
 "s":[
  ["Mañana vamos a la playa.","Morgen gehen wir zum Strand.",{"es":["Vamos a la playa mañana","Vamos mañana a la playa"],"de":["Wir gehen morgen zum Strand"]}],
  ["En verano voy a viajar a España.","Im Sommer werde ich nach Spanien reisen.",{"es":["Voy a viajar a España en verano","Voy a viajar en verano a España"],"de":["Ich werde im Sommer nach Spanien reisen"]}],
  ["¿Vamos juntos al mercado?","Gehen wir zusammen auf den Markt?",{"es":["Vamos al mercado juntos"]}],
  ["La fiesta es el viernes.","Die Party ist am Freitag.",{"es":["El viernes es la fiesta"],"de":["Am Freitag ist die Party"]}],
  ["Hoy es mi cumpleaños.","Heute ist mein Geburtstag.",{"es":["Es mi cumpleaños hoy","Mi cumpleaños es hoy"],"de":["Mein Geburtstag ist heute"]}]],
 "g":[
  ["Mañana voy a ___.","cocinar",["cocino","cocina"],"Morgen werde ich kochen."],
  ["___ a viajar juntos.","Vamos",["Voy","Vas"],"Wir werden zusammen reisen."],
  ["En ___ hace calor.","verano",["invierno","lunes"],"Im Sommer ist es heiß."]]},
{"id":"es6l4","title":"Was war gestern?",
 "w":[["ayer","gestern"],["anoche","gestern Abend"],["fui","ich war, ich ging"],["comí","ich habe gegessen"],["vi","ich habe gesehen"],["compré","ich habe gekauft"],["hablé","ich habe gesprochen"],["película","Film"],["interesante","interessant"]],
 "s":[
  ["Ayer fui a la playa.","Gestern war ich am Strand.",{"es":["Fui a la playa ayer","Fui ayer a la playa"],"de":["Ich war gestern am Strand"]}],
  ["Compré un vestido nuevo.","Ich habe ein neues Kleid gekauft.",{"es":["Compré un nuevo vestido"]}],
  ["Ayer comí con mi hermana.","Gestern habe ich mit meiner Schwester gegessen.",{"es":["Comí con mi hermana ayer","Comí ayer con mi hermana"],"de":["Ich habe gestern mit meiner Schwester gegessen"]}],
  ["Anoche vi una película.","Gestern Abend habe ich einen Film gesehen.",{"es":["Vi una película anoche","Vi anoche una película"],"de":["Ich habe gestern Abend einen Film gesehen"]}],
  ["La película fue muy interesante.","Der Film war sehr interessant."]],
 "g":[
  ["Ayer ___ a Sevilla.","fui",["voy","va"],"Gestern bin ich nach Sevilla gefahren."],
  ["Anoche ___ una película.","vi",["veo","ver"],"Gestern Abend habe ich einen Film gesehen."],
  ["Ayer ___ con Pablo.","hablé",["hablo","hablar"],"Gestern habe ich mit Pablo gesprochen."]]}],
"d":{"id":"es6d","title":"Pläne für den Sommer","lines":[
  ["Pablo","Marta, ¿qué vas a hacer en verano?","Marta, was wirst du im Sommer machen?"],
  ["Marta","Voy a viajar a Sevilla con mi familia.","Ich werde mit meiner Familie nach Sevilla reisen."],
  ["Pablo","¡Qué bien! Yo fui a Sevilla en mayo.","Wie schön! Ich war im Mai in Sevilla."],
  ["Marta","¿Te gustó?","Hat es dir gefallen?"],
  ["Pablo","Sí, mucho, pero en verano hace mucho calor.","Ja, sehr, aber im Sommer ist es sehr heiß."],
  ["Marta","No importa. ¡Me gusta el sol!","Das macht nichts. Ich mag die Sonne!"]],"q":[
  ["Mit wem reist Marta?","Mit ihrer Familie",["Mit Pablo","Allein"]],
  ["Wann war Pablo in Sevilla?","Im Mai",["Im Winter","Gestern"]],
  ["Was sagt Pablo über den Sommer?","Es ist sehr heiß",["Es regnet viel","Es ist zu voll"]]]}}
];
