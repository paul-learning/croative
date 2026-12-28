// Eigene Lernerfolge für die Lernübersicht: Woche, Tagesziel und je Sprache Lektionen und Wörter.
// COURSES: die Kurse aus app.js, jeder mit { name, units, known, entry, WORDS }
const createOwnReport = (COURSES, { esc, time } = {}) => {
  const SOLID = 4; // ab dieser Stufe des Wiederholungsplans gilt ein Wort als sicher

  function summary(S, today) {
    const week = [0, 1, 2, 3, 4, 5, 6].map(n => S.days[Logic.plusDays(today, -n)]?.xp || 0);
    const courses = Object.entries(COURSES).map(([id, c]) => {
      const known = c.known(S),
        lessons = c.units.flatMap(u => u.lessons);
      return {
        id,
        name: c.name,
        lessons: [lessons.filter(l => S.done[l.id]).length, lessons.length],
        units: [c.units.filter(u => Logic.unitDone(S, u)).length, c.units.length],
        words: [known.length, Object.keys(c.WORDS).length],
        solid: known.filter(w => c.entry(S, w)[0] >= SOLID).length,
        // mehrmals gefragt und trotzdem noch ganz unten: Da gab es Fehler
        weak: known.filter(w => c.entry(S, w)[0] < 2 && c.entry(S, w)[2] > 2)
      };
    });
    const mine = Logic.courses(S);
    return {
      days: week.filter(x => x > 0).length,
      goal: week.filter(x => x >= S.opts.goal).length,
      xp: week.reduce((a, x) => a + x, 0),
      today: { sec: S.days[today]?.sec || 0, xp: week[0] },
      total: Logic.totalXp(S),
      streak: Logic.streak(S, today),
      courses: courses.filter(c => mine.includes(c.id) || c.words[0])
    };
  }

  const line = (title, [have, all]) =>
    `<div class="quest"><span>${title}<b>${have} von ${all}</b></span><span class="bar"><i style="width:${(have / all) * 100}%"></i></span></div>`;
  function view(S, today) {
    const r = summary(S, today);
    return `<dl class="r-sum"><div><dt>Heute</dt><dd>${time(r.today.sec)}</dd><dd>${r.today.xp} XP</dd></div><div><dt>Letzte 7 Tage</dt><dd>${r.days} von 7 Tagen</dd><dd>${r.xp} XP</dd></div><div><dt>Insgesamt</dt><dd>${r.total} XP</dd><dd>${r.streak === 1 ? '1 Tag' : `${r.streak} Tage`} in Folge</dd></div></dl>${line('Tagesziel geschafft', [r.goal, 7])}<p class="note">Dein Ziel sind ${S.opts.goal} XP am Tag. Ändern kannst du es unter „Lernen“.</p>${r.courses
      .map(
        c =>
          `<h2>${c.name}</h2>${line('Lektionen', c.lessons)}${line('Etappen geschafft', c.units)}${line('Wörter kennengelernt', c.words)}${c.words[0] ? `<p>${c.solid} davon ${c.solid === 1 ? 'sitzt' : 'sitzen'} schon sicher.</p>` : ''}${
            c.weak.length
              ? `<h3>Noch üben</h3><ul>${c.weak
                  .slice(0, 10)
                  .map(w => `<li><b lang="${c.id}">${esc(w)}</b> ${esc(COURSES[c.id].WORDS[w].de)}</li>`)
                  .join('')}</ul>`
              : ''
          }`
      )
      .join('')}`;
  }
  return { summary, view };
};
