/**
 * GIFT FEST! — CSV / TXT / JSON Import & Export Utilities
 */

/**
 * Triggers a browser file download safely offline.
 * @param {string} filename
 * @param {string} content
 * @param {string} mimeType
 */
export function downloadFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Safely wraps a CSV cell to prevent broken commas or formula injection.
 * @param {string|number} val
 */
function csvCell(val) {
  let str = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Parses pasted lines or CSV/TXT content into { name, group } objects.
 * Supports: "Name", "Name, Group", or CSV with a header row.
 * @param {string} text
 * @returns {Array<{ name: string, group: string }>}
 */
export function parseParticipantText(text) {
  const lines = String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const results = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    // Skip obvious CSV headers
    if (i === 0 && /^(name|participant|full\s*name)(\s*[,;\t]\s*group)?$/i.test(line)) {
      continue;
    }

    const parts = splitCsvLine(line);
    const name = (parts[0] || '').trim();
    const group = (parts[1] || '').trim();
    if (name) {
      results.push({ name, group });
    }
  }
  return results;
}

function splitCsvLine(line) {
  const delimiter = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
  const out = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

export function exportParticipantsCsv(participants) {
  const header = ['Name', 'Group'].map(csvCell).join(',');
  const rows = participants.map((p) => [p.name, p.group || ''].map(csvCell).join(','));
  downloadFile('gift-fest-participants.csv', [header, ...rows].join('\r\n'), 'text/csv;charset=utf-8');
}

export function exportHistoryCsv(history) {
  const header = ['Selection #', 'Participant', 'Game Mode', 'Status', 'Timestamp']
    .map(csvCell)
    .join(',');
  const rows = history.map((h) =>
    [h.selectionNumber, h.participantName, h.modeName, h.status, h.timestamp]
      .map(csvCell)
      .join(','),
  );
  downloadFile('gift-fest-history.csv', [header, ...rows].join('\r\n'), 'text/csv;charset=utf-8');
}

export function exportSecretSantaCsv(assignments) {
  const header = ['Giver', 'Gives Gift To'].map(csvCell).join(',');
  const rows = assignments.map((a) => [a.giverName, a.receiverName].map(csvCell).join(','));
  downloadFile('gift-fest-secret-gifter.csv', [header, ...rows].join('\r\n'), 'text/csv;charset=utf-8');
}

export function exportFullBackupJson(state) {
  const stamp = new Date().toISOString().slice(0, 10);
  downloadFile(
    `gift-fest-backup-${stamp}.json`,
    JSON.stringify(state, null, 2),
    'application/json;charset=utf-8',
  );
}
