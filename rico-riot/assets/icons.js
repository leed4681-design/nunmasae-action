// Hand-built geometric module insignia; independent from external icon libraries.
const ICONS={
 burst:'M16 2l3 9 8-5-4 9 9 1-9 4 4 8-8-5-3 9-3-9-8 5 4-8-9-4 9-1-4-9 8 5z',
 twin:'M10 5a8 8 0 1 0 0 16 8 8 0 1 0 0-16m12 6a8 8 0 1 0 0 16 8 8 0 1 0 0-16',
 pierce:'M16 2 30 16 16 30 2 16z M9 23 23 9 M18 8h6v6',
 flux:'M19 2 6 18h11l-4 12 14-18H16z',
 long:'M4 25 16 4 28 25 16 20z M10 29 16 25 22 29',
 power:'M16 2 28 9 28 23 16 30 4 23 4 9z M10 13h12v6H10z',
 shield:'M16 2 27 7v10c0 7-11 13-11 13S5 24 5 17V7z M16 10v12 M10 16h12',
 combo:'M16 2 20 12 30 16 20 20 16 30 12 20 2 16 12 12z M16 11v10m-5-5h10',
 magnet:'M8 3v13a8 8 0 0 0 16 0V3 M8 8h7m2 0h7 M4 3h8m8 0h8',
 bank:'M4 27 12 19 6 13 22 5 M22 5l-1 7m1-7-7 1 M27 3v26',
 echo:'M4 8h17v18H4z M11 2h17v18 M12 13h9m-5-5v10',
 critical:'M16 2 31 29H1z M16 10v10 M16 24v1',
 salvage:'M9 5h13l5 7 M27 12l-6 1 M27 12l1-7 M27 21l-6 7H8 M8 28l1-6 M8 28l6 1 M4 21l-1-7 5-7',
 jackpot:'M16 2l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z',
 key:'M10 4a7 7 0 1 0 7 7l13 13-4 4-4-4-3 3-4-4 3-3-6-6',
 loop:'M16 16c-6-9-15-9-15 0s9 9 15 0 15-9 15 0-9 9-15 0',
 crown:'M3 9 10 16 16 4 22 16 29 9 25 25H7z M7 29h18',
 overpower:'M16 2 29 9 29 23 16 30 3 23 3 9z M16 8v16 M8 16h16',
 repairkit:'M4 7h24v20H4z M10 7V3h12v4 M16 12v10 M11 17h10',
 cash:'M3 5h26v22H3z M8 11h16 M8 21h16 M16 9v14 M12 16h8'
};
function moduleIcon(id){let d=ICONS[id];return d?'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>':'◈'}
