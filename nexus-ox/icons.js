// Masaüstü simgeleri 32 birimlik bir piksel ızgarasına çizilir.
const icons = {
  chat:`<path d="M16 23v-5q0-6 7-6t7 6v6l-7 2z" fill="#378cbc"/><circle cx="23" cy="8" r="5" fill="#79c6fc"/><path d="M3 28v-6q0-7 9-7t9 7v6l-9 2z" fill="#5bb82f"/><circle cx="12" cy="10" r="6" fill="#8be24f"/><path stroke="white" stroke-width="2" d="M8 10l2-3h3M6 24v-3l3-3M21 8l2-2"/>`,
  modem:`<path fill="#bdc3c4" d="M2 18l5-9h20l3 9v8H2z"/><path fill="#55575f" d="M2 18h28v8H2z"/><path stroke="white" d="M3 17h26M7 10h19"/><path stroke="#66ff47" stroke-width="3" d="M5 22h3m2 0h3m2 0h3"/><path stroke="#ffad45" stroke-width="3" d="M22 22h4"/><path d="M13 9V4h10V1" stroke-width="2"/>`,
  games:`<path d="M15 14V8h9V3h-3" stroke-width="2"/><path d="M5 11h22l4 15-3 3-7-6H11l-7 6-3-3z" fill="#afafb8"/><path d="M3 21l3-9h20l1 2H7l-3 7" stroke="white"/><path stroke="#202030" stroke-width="3" d="M6 18h10m-5-5v10"/><circle cx="21" cy="19" r="2.5" fill="#ff283b"/><circle cx="26" cy="16" r="2.5" fill="#ffd219"/>`,
  web:`<circle cx="16" cy="16" r="13.5" fill="#1688ee"/>
    <path fill="#5fe454" stroke="#096829" stroke-width=".7" d="M5 10h3V7h4V5h4v4h-3v4h-3v3h3v2h4v4h-3v5h-3v-8H8v-4H5zM20 5h3v3h3v3h-5v2h-3V9h2zM17 15h10v4h-3v4h-3v-4h-4z"/>
    <path stroke="#b1efff" d="M6 9l4-4 4-1M5 12v3"/>
    <path stroke-width="2" stroke="#ffdb24" d="M3 19Q-4 30 17 20T28 10"/>
    <path fill="#ffef2e" stroke="#7d4214" stroke-width=".7" d="m25 1 1 4h5l-3 3 1 4-4-3-4 3 1-4-3-3h5z"/>`,
  pc: `<path fill="#8e91a2" d="M2 23h28v6H2zM4 2h24v19H4zM9 21h14v2H9z"/>
    <path fill="#e6e5dc" d="M2 23h26v5H2zM4 2h22v18H4z"/>
    <path fill="#171932" d="M7 5h16v12H7z"/>
    <path fill="#116bca" stroke="none" d="M8 6h14v10H8z"/>
    <path fill="#34dcff" stroke="none" d="M8 6h14v2h-3v2h-4v1h-2v2H8z"/>
    <path stroke="#fff" d="M5 18V3h20M3 27v-3h24M9 7h4m-4 1h2"/>
    <path stroke="#737780" d="M5 25h6m-6 1h6m6-1h8M24 5v13H7"/>
    <path stroke="#18db60" d="M24 27h2M23 19h2"/>`,
  files: `<path fill="#f7a624" d="M2 7h2V5h10v2h3v2h12v18H2z"/>
    <path fill="#fff" d="M5 10h5V8h14v12H5z"/>
    <path fill="#ffd44e" d="M2 27V14h3v-2h26v3l-3 12z"/>
    <path stroke="#fff395" stroke-width="2" d="M4 25V15h2v-2h24"/>
    <path stroke="#d18811" d="M5 26h22l3-11M4 8h10"/>`,
  mail:`<path fill="#f7db89" d="M1 6h30v21H1z"/><path d="M2 26 14 15h4l12 11" fill="#fff2b3"/><path fill="#fff9dc" d="m1 6 15 13L31 6Z"/><path stroke="white" d="M2 7h27M2 8v16"/>`,
  guard:`<path fill="#c7c7c7" d="M4 4h24v16l-4 6-8 5-8-5-4-6z"/><path fill="#000482" d="M7 7h18v12l-3 5-6 4-6-4-3-5z"/><path fill="#28dc43" stroke="#005300" d="m8 15 3-3 4 5 8-12 3 3-11 15z"/><path stroke="white" d="M5 19V5h21"/>`,
  notes: `<path fill="#28a3ce" d="M6 4h22v23l-3 3H4V6z"/>
    <path fill="#d1f6ff" d="M4 4h22v22H4z"/>
    <path fill="#fff" d="M4 7h21v17H4z"/>
    <path stroke="#6287b8" d="M7 11h15M7 14h15M7 17h15M7 20h9"/>
    <path stroke="#212534" d="M7 2v4m4-4v4m4-4v4m4-4v4m4-4v4"/>
    <path stroke="white" d="M5 25h19M5 27h18"/>`,
  paint: `<path fill="#e8ac54" d="M5 13h3V9h4V7h8v2h4v4h-3v5h5v-2h4v7h-3v3h-4v2H12v-2H7v-2H4v-3H2v-6h3z"/>
    <path fill="#ffde90" stroke="none" d="M4 16h3v-3h3v-3h9v7h-3v5h-6v2H7v-3H4z"/>
    <path fill="#ec4032" d="M7 15h4v4H7z"/><path fill="#fff92a" d="M11 10h4v4h-4z"/>
    <path fill="#1683f8" d="M11 21h4v4h-4z"/><path fill="#26ce5a" d="M18 22h4v4h-4z"/>
    <path fill="#d45724" d="M16 16 27 2h3v3L18 18z"/><path fill="#313261" d="M19 18l-3 2h-4l2-4 3-1z"/>
    <path stroke="#fff" d="M20 13l4-5"/>`,
  trash: `<path fill="#d7dfea" d="M4 7h24l-3 22H7z"/>
    <path fill="#f8ffff" d="M4 5h6V3h12v2h6v4H4z"/>
    <path fill="#939bb0" stroke="none" d="M23 10h4l-3 18h-4z"/>
    <path stroke="white" d="M6 11l2 16m2 0h10M6 6h20"/>
    <path stroke="#007651" fill="none" stroke-width="2" d="m11 20 3-5 2 2m-1-4h3l3 5h-4m2 2-1 3h-6l1-3"/>
    <path stroke="#4bd348" d="M12 20l2-4m2-3 4 4m-3 5h-4"/>`,
  dos: `<path fill="#bbb" d="M2 4h28v24H2z"/><path fill="#10182c" d="M4 9h24v17H4z"/>
    <path stroke="blue" stroke-width="2" d="M4 6h24"/><path stroke="white" fill="none" stroke-width="2" d="m7 14 4 4-4 4m6 0h7"/>`,
  trophy: `<path stroke-width="2" fill="#ffda35" d="M10 7H2v5l4 4h4m12-9h8v5l-4 4h-4M8 3h16v10l-3 5-3 2v4h4v3H10v-3h4v-4l-3-2-3-5z"/>
    <path stroke="#fffbab" stroke-width="2" d="M11 6v7l2 3"/><path fill="#9a4725" d="M8 26h16v4H8z"/><path stroke="#f5a000" stroke-width="3" d="M21 5v8l-3 4"/>`,
  play:`<path fill="#0ca448" d="M6 3v26l22-13z" stroke-width="2"/><path fill="#69ee57" stroke="none" d="M8 6v16l13-8z"/><path stroke="#e0ffb2" d="M9 8v10"/>`,
  sound:`<path fill="#ffcf30" stroke-width="1.5" d="M2 12h6l9-8v24l-9-8H2z"/><path stroke="#fff6a6" stroke-width="2" d="M4 14h5l6-6"/>
    <path fill="none" stroke-width="2" d="m21 11 3 3v4l-3 3m4-15 4 6v8l-4 6"/>`,
  mute:`<path fill="#e0bf4b" stroke-width="1.5" d="M2 12h6l9-8v24l-9-8H2z"/><path stroke="#d22" stroke-width="3" d="m20 11 9 10m-9 0 9-10"/>`,
  screen:`<path stroke="#152742" fill="none" stroke-width="3" d="M3 12V5h8m10 0h8v7m0 8v7h-8m-10 0H3v-7"/><path fill="#289de5" d="M9 11h14v10H9z"/>`,
  help:`<path fill="#2788d8" d="M4 8h3V5h4V3h12v2h3v3h2v13h-4v3h-6l-7 6v-6H7v-3H4z"/><path stroke="white" stroke-width="3" fill="none" d="M12 10V8h8v5h-4v3m0 1v3"/>`,
  power:`<path stroke-width="3" stroke="#821622" fill="#f85440" d="M4 4h24v24H4z"/><path stroke="white" stroke-width="3" fill="none" d="M16 6v10M11 10l-3 4v5l5 4h6l5-4v-5l-3-4"/>`
};

function ico(name) {
  return `<svg viewBox="0 0 32 32" class="icon ${name}" aria-hidden="true" shape-rendering="crispEdges" fill="none" stroke="#111731" stroke-width="1.4">${icons[name]}</svg>`;
}
