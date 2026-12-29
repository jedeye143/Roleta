/**
 * GIFT FEST! — Safe Printable Report Generator
 */

import { escapeHtml } from './dom.js';

function printHtml(htmlContent) {
  const area = document.getElementById('print-area');
  if (!area) return;
  area.innerHTML = htmlContent;
  window.print();
}

export function printSecretSanta(assignments) {
  const rows = assignments
    .map(
      (a, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(a.giverName)}</strong></td>
        <td>${escapeHtml(a.receiverName)}</td>
      </tr>`,
    )
    .join('');

  printHtml(`
    <h1>GIFT FEST! — Secret Gifter Assignments</h1>
    <div class="print-meta">Generated on ${escapeHtml(new Date().toLocaleString())} &bull; Total Pairs: ${assignments.length} (CONFIDENTIAL — HOST COPY)</div>
    <table>
      <thead>
        <tr><th style="width:60px">#</th><th>Giver</th><th>Gives Gift To</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `);
}

export function printGiftOrder(orderList) {
  const rows = orderList
    .map(
      (p, idx) => `
      <tr>
        <td><strong>#${idx + 1}</strong></td>
        <td>${escapeHtml(p.name)}</td>
      </tr>`,
    )
    .join('');

  printHtml(`
    <h1>GIFT FEST! — Official Gift Exchange Order</h1>
    <div class="print-meta">Generated on ${escapeHtml(new Date().toLocaleString())} &bull; Total Participants: ${orderList.length}</div>
    <table>
      <thead>
        <tr><th style="width:80px">Order</th><th>Participant</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `);
}
