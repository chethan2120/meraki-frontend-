/** Builds a spreadsheet file (CSV) that Excel and Google Sheets open with a double click, ₹ and Hindi included. */
export function toCsv(head: string[], rows: (string | null | undefined)[][]): string {
  const cell = (v: string | null | undefined) => {
    const s = (v ?? "").replace(/\r\n?/g, "\n").trim();
    // a customer's text that starts like a formula must stay text when the sheet is opened
    const safe = /^[=+\-@\t]/.test(s) ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  // the mark at the start tells Excel the file is UTF-8
  return "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

export function download(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
