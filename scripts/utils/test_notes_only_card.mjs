import { JSDOM } from 'jsdom';
import { syncNotesOnlyCard } from 'file:///D:/MES/20260725_work0/src/components/DynamicForms/sections/notesOnlyCard.js';

const html = `<div id="c"><input id="processValue" value="검사포장">
<div id="downtimeCard" style="display:none"><textarea id="notesInput"></textarea></div>
<div id="notesOnlyCard" style="display:none"><div id="notesOnlyHost"></div></div></div>`;
const dom = new JSDOM(html);
const c = dom.window.document.getElementById('c');
const n = c.querySelector('#notesInput');

syncNotesOnlyCard(c, '메모A');
console.log('hidden-downtime  =>', c.querySelector('#notesOnlyCard').style.display, n.parentNode.id, JSON.stringify(n.value));

c.querySelector('#downtimeCard').style.display = 'block';
syncNotesOnlyCard(c, n.value);
console.log('visible-downtime =>', c.querySelector('#notesOnlyCard').style.display, n.parentNode.id, JSON.stringify(n.value));

c.querySelector('#downtimeCard').style.display = 'none';
c.querySelector('#processValue').value = '';
syncNotesOnlyCard(c, '');
console.log('no-process       =>', c.querySelector('#notesOnlyCard').style.display, n.parentNode.id);
