// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  csvOnly:"Only .csv files are supported. Export your data as a comma-separated .csv file and choose it here, or paste CSV below.",
  person:"Name (optional)",reply:"Reply email (optional)",note:"Message",retain:"Messages and contact details stay in the owner’s inbox until deleted. Use made-up examples, not actual CSV records.",sendNote:"Send message",sending:"Sending message…",sentNote:"Message received.",sendFailed:"Message not saved. Please try again later.",rateNote:"Too many messages. Wait ten minutes and try again.",emptyNote:"Enter a message",
  brand:"CSV Checker",skip:"Skip to content",menu:"Menu",credit:"Built with ShipSite",choose:"Choose CSV",drop:"Drop a CSV here",paste:"Paste CSV",local:"Checked in your browser. No file upload.",settings:"Import settings",header:"First record is a header",scan:"Check CSV",missing:"Add a CSV to check",working:"Checking CSV…",clear:"Clear",sampleCredit:"Fictional shipment records by CSV Checker (CC0 1.0)",sample:"Try sample CSV",example:"Sample shipment CSV",undo:"Restore my input",download:"Download import checklist (.txt)",copy:"Copy checklist",copied:"Checklist copied",failed:"Select and copy the checklist below.",saveError:"Download failed. Try again or copy the checklist.",saved:"Download requested",leading:"Leading zero",long:"16+ digits",record:"Record",column:"Column",matches:"matching cells",match:"matching cell",none:"No matching cells",text:"Import as Text",rows:"data records",cols:"columns",value:"Original value",reason:"Reason",first:"First",last:"Last",prev:"Previous",next:"Next",page:"Page",of:"of",guide:"In Excel, use Data > From Text/CSV. Choose Transform Data, remove any automatic Changed Type step, then set these columns to Text before loading.",wide:"Use 100 columns or fewer.",many:"Split the CSV into files of at most 10,000 records including the header.",retry:"Try again",blank:"Blank record. The scan stopped without results. Choose a comma-separated CSV, or remove the blank line and export the CSV again.",uneven:"Check the number of fields against the first record.",large:"Choose a CSV no larger than 1 MiB.",utf:"Save the CSV as UTF-8 without null characters.",newline:"Use LF or CRLF line endings.",quotes:"Check the double quotes around fields. Double any quotes inside a field.",delimiter:"Check the delimiter. Save with commas instead of semicolons or tabs.",empty:"Choose a CSV or paste its contents.",onlyHeader:"Only a header found. Add data or turn off the header setting.",unreadable:"Could not read this CSV. Choose it again.",loader:"The CSV checker could not load. Check your connection and retry.",multiple:"Choose just one CSV file.",back:"Check another CSV",
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
