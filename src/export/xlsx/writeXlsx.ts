import JSZip from 'jszip';
import type { Layout, LayoutPage } from '@/forms/layouts/types';
import { continuationSpecs, TITLE_ROW, type ContinuationCode } from '@/forms/render/continuation';
import { ATTACHED_TITLE, attachmentHeading } from '@/forms/render/attached';
import { roomFor } from '@/forms/render/fit';
import type { RenderImage, RenderModel, RenderPage } from '@/forms/render/model';
import type { PdsVersionId } from '@/forms/versions';
import { textWidth, wrapText } from '@/lib/textWidth';
import { nearestExcelPaperSize, type PaperSettings } from '@/model/paper';
import { columnIndex, escapeXml, SheetXml, splitRef } from './sheetXml';
import { StyleBook } from './styles';

export interface XlsxImage {
  bytes: Uint8Array;
  type: 'png' | 'jpeg';
  /** Pixel size, for keeping the proportions. */
  width: number;
  height: number;
}

export interface XlsxInput {
  /** The official workbook of the form version. */
  template: Uint8Array;
  version: PdsVersionId;
  /** The official pages plus any continuation sheets (`expandLayout`). */
  layout: Layout;
  model: RenderModel;
  paper: PaperSettings;
  /** Photo and e-signature, keyed by asset id. */
  images?: Record<string, XlsxImage>;
  /** Dual citizenship country, selected in the template's dropdown control. */
  country?: string;
  /** Name and date for the attached sheet, when an answer needs one. */
  applicant?: string;
  date?: string;
}

const EMU_PER_PT = 12700;
const NS_SHEET = 'application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml';
const NS_DRAWING = 'application/vnd.openxmlformats-officedocument.drawing+xml';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

const dirOf = (path: string) => path.slice(0, path.lastIndexOf('/'));
const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);
const relsPath = (path: string) => `${dirOf(path)}/_rels/${nameOf(path)}.rels`;

/** Resolve a relationship target against the folder of the part that declares it. */
function resolveTarget(from: string, target: string): string {
  if (target.startsWith('/')) return target.slice(1);
  const parts = dirOf(from).split('/');
  for (const seg of target.split('/')) {
    if (seg === '..') parts.pop();
    else if (seg !== '.') parts.push(seg);
  }
  return parts.join('/');
}

class Package {
  constructor(readonly zip: JSZip) {}

  async read(path: string): Promise<string | null> {
    return (await this.zip.file(path)?.async('string')) ?? null;
  }

  async must(path: string): Promise<string> {
    const text = await this.read(path);
    if (text === null) throw new Error(`The template has no ${path}`);
    return text;
  }

  write(path: string, content: string | Uint8Array) {
    this.zip.file(path, content);
  }

  /** Relationships of a part, by id. */
  async rels(part: string): Promise<Map<string, { type: string; target: string }>> {
    const xml = await this.read(relsPath(part));
    const out = new Map<string, { type: string; target: string }>();
    for (const m of (xml ?? '').matchAll(/<Relationship\b[^>]*>/g)) {
      const tag = m[0];
      const get = (name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] ?? '';
      out.set(get('Id'), { type: get('Type'), target: get('Target') });
    }
    return out;
  }

  /** Add a relationship and return its new id. */
  async addRel(part: string, type: string, target: string): Promise<string> {
    const path = relsPath(part);
    const existing =
      (await this.read(path)) ??
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
    let n = 1;
    while (existing.includes(`Id="gt${n}"`)) n++;
    const id = `gt${n}`;
    this.write(
      path,
      existing.replace(
        '</Relationships>',
        `<Relationship Id="${id}" Type="${type}" Target="${target}"/></Relationships>`,
      ),
    );
    return id;
  }
}

/** Drawing-layer pictures need a position from a cell, not from the page's top-left. */
function anchorOf(page: LayoutPage, x: number, y: number) {
  const column = [...page.columns].reverse().find((c) => c.x <= x + 1e-6) ?? page.columns[0]!;
  const row = [...page.rows].reverse().find((r) => r.y <= y + 1e-6) ?? page.rows[0]!;
  return {
    col: columnIndex(column.name) - 1,
    colOff: Math.round((x - column.x) * EMU_PER_PT),
    row: Math.max(0, row.n - 1),
    rowOff: Math.round((y - row.y) * EMU_PER_PT),
  };
}

/** A picture anchored in the sheet's drawing. `cover` is cropped to fill its box, `contain` fits. */
function pictureXml(
  page: LayoutPage,
  img: RenderImage,
  source: XlsxImage,
  rId: string,
  id: number,
) {
  const ratio = source.width / source.height;
  const boxRatio = img.w / img.h;
  let { x, y, w, h } = img;
  let crop = '';
  if (img.fit === 'contain') {
    if (ratio > boxRatio) {
      h = w / ratio;
      y += (img.h - h) / 2;
    } else {
      w = h * ratio;
      x += (img.w - w) / 2;
    }
  } else if (ratio > boxRatio) {
    const cut = Math.round(((1 - boxRatio / ratio) / 2) * 100000);
    crop = `<a:srcRect l="${cut}" r="${cut}"/>`;
  } else {
    const cut = Math.round(((1 - ratio / boxRatio) / 2) * 100000);
    crop = `<a:srcRect t="${cut}" b="${cut}"/>`;
  }
  const at = anchorOf(page, x, y);
  const cx = Math.round(w * EMU_PER_PT);
  const cy = Math.round(h * EMU_PER_PT);
  return (
    `<xdr:oneCellAnchor><xdr:from><xdr:col>${at.col}</xdr:col><xdr:colOff>${at.colOff}</xdr:colOff>` +
    `<xdr:row>${at.row}</xdr:row><xdr:rowOff>${at.rowOff}</xdr:rowOff></xdr:from>` +
    `<xdr:ext cx="${cx}" cy="${cy}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${id}" name="GovTrabaho picture ${id}"/>` +
    `<xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill>` +
    `<a:blip xmlns:r="${REL}" r:embed="${rId}"/>${crop}<a:stretch><a:fillRect/></a:stretch></xdr:blipFill>` +
    `<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>` +
    `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`
  );
}

const EMPTY_DRAWING =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
  '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"></xdr:wsDr>';

/** The template's paper and scale replaced with the user's, on the sheet's own page setup. */
function applyPaper(xml: string, paper: PaperSettings): string {
  const fit = paper.scaling === 'fit';
  // A sheet also has page setups inside its custom views; the sheet's own one comes last.
  const at = xml.lastIndexOf('<pageSetup');
  if (at < 0) return xml;
  const end = xml.indexOf('/>', at) + 2;
  const template = xml.slice(at, end);
  const scale = /\bscale="(\d+)"/.exec(template)?.[1];
  const pageSetup =
    `<pageSetup paperSize="${nearestExcelPaperSize(paper.size)}"` +
    (fit ? ' fitToWidth="1" fitToHeight="1"' : scale ? ` scale="${scale}"` : '') +
    ' orientation="portrait"/>';
  let out = xml.slice(0, at) + pageSetup + xml.slice(end);
  const value = fit ? '1' : '0';
  if (/<pageSetUpPr\b[^>]*fitToPage=/.test(out))
    out = out.replace(/(<pageSetUpPr\b[^>]*fitToPage=")[^"]*"/, `$1${value}"`);
  else if (/<sheetPr\b[^>]*\/>/.test(out))
    out = out.replace(
      /<sheetPr\b([^>]*)\/>/,
      `<sheetPr$1><pageSetUpPr fitToPage="${value}"/></sheetPr>`,
    );
  else if (/<sheetPr\b/.test(out))
    out = out.replace('</sheetPr>', `<pageSetUpPr fitToPage="${value}"/></sheetPr>`);
  else
    out = out.replace(
      /(<worksheet\b[^>]*>)/,
      `$1<sheetPr><pageSetUpPr fitToPage="${value}"/></sheetPr>`,
    );
  return out;
}

/** A copy of an official sheet with no controls, drawings, links or ids that must stay unique. */
function cloneSheetXml(xml: string): string {
  return xml
    .replace(/<mc:AlternateContent\b[\s\S]*<\/mc:AlternateContent>(?=\s*<\/worksheet>)/, '')
    .replace(/<customSheetViews>[\s\S]*?<\/customSheetViews>/, '')
    .replace(/<hyperlinks>[\s\S]*?<\/hyperlinks>/, '')
    .replace(/<drawing\b[^>]*\/>/, '')
    .replace(/<legacyDrawing\b[^>]*\/>/, '')
    .replace(/(<sheetPr\b[^>]*?)\s+codeName="[^"]*"/, '$1')
    .replace(/\s+xr:uid="[^"]*"/, '')
    .replace(/\s+tabSelected="[^"]*"/, '')
    .replace(/<pageSetup\b([^>]*?)\s+r:id="[^"]*"/g, '<pageSetup$1');
}

/** The merges that start left of `column` in a row range go with the cells being removed. */
function dropMergesLeftOf(xml: string, column: string, fromRow: number, toRow: number): string {
  const limit = columnIndex(column);
  const kept: string[] = [];
  for (const m of xml.matchAll(/<mergeCell ref="([A-Z]+)(\d+)(?::[A-Z]+\d+)?"\s*\/>/g)) {
    const row = Number(m[2]);
    if (row >= fromRow && row <= toRow && columnIndex(m[1]!) < limit) continue;
    kept.push(m[0]);
  }
  return xml.replace(
    /<mergeCells\b[^>]*>[\s\S]*?<\/mergeCells>/,
    `<mergeCells count="${kept.length}">${kept.join('')}</mergeCells>`,
  );
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function boxOf(range: string): Box {
  const [a, b = a] = range.split(':') as [string, string?];
  const p = splitRef(a);
  const q = splitRef(b!);
  return {
    left: columnIndex(p.column),
    right: columnIndex(q.column),
    top: p.row,
    bottom: q.row,
  };
}

const overlap = (a: Box, b: Box) =>
  a.left <= b.right && b.left <= a.right && a.top <= b.bottom && b.top <= a.bottom;

/**
 * Some answer ranges are not merged on every row of the templates (L&D titles, for one), and text
 * would wrap inside the first narrow column. Those get the merge their neighbouring rows have, unless
 * it would swallow other text or cut across an existing merge.
 */
function mergeAnswerRanges(xml: string, page: LayoutPage, render: RenderPage): string {
  const existing = [...xml.matchAll(/<mergeCell ref="([^"]+)"\s*\/>/g)].map((m) => boxOf(m[1]!));
  const added: string[] = [];
  for (const { ref } of render.values) {
    if (!/^[A-Z]+\d+:[A-Z]+\d+$/.test(ref)) continue;
    const box = boxOf(ref);
    if (box.left === box.right && box.top === box.bottom) continue;
    if (box.top === TITLE_ROW || existing.some((b) => overlap(b, box))) continue;
    const otherText = page.cells.some(
      (c) => c.text?.trim() && c.ref !== ref.split(':')[0] && overlap(boxOf(c.ref), box),
    );
    if (otherText) continue;
    existing.push(box);
    added.push(`<mergeCell ref="${ref}"/>`);
  }
  if (added.length === 0) return xml;
  return xml.replace(
    /<mergeCells\b[^>]*>([\s\S]*?)<\/mergeCells>/,
    (_, inner: string) =>
      `<mergeCells count="${existing.length}">${inner}${added.join('')}</mergeCells>`,
  );
}

/** The template's answer fonts go up to this size; a longer answer needs the fitted style. */
const TEMPLATE_FONT_SIZE = 10;

/** Characters across the attached sheet's one column, and its width in points at 11 pt Calibri. */
const ATTACHED_COLUMN = { chars: 95, points: 500 };

/** A plain sheet with the full text of cut answers, one row per line so nothing depends on wrapping. */
function attachedSheetXml(model: RenderModel, name: string, date: string, paper: PaperSettings) {
  const lines = [ATTACHED_TITLE, name, ''];
  for (const a of model.attachments)
    lines.push(attachmentHeading(a), ...wrapText(a.text, 11, ATTACHED_COLUMN.points - 20), '');
  lines.push('', 'Signature: ______________________________', `Date: ${date}`.trim());
  const rows = lines.map((text, i) =>
    text
      ? `<row r="${i + 1}"><c r="A${i + 1}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(text)}</t></is></c></row>`
      : `<row r="${i + 1}"/>`,
  );
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
    `<cols><col min="1" max="1" width="${ATTACHED_COLUMN.chars}" customWidth="1"/></cols>` +
    `<sheetData>${rows.join('')}</sheetData>` +
    `<pageSetup paperSize="${nearestExcelPaperSize(paper.size)}" fitToWidth="1" fitToHeight="0" orientation="portrait"/>` +
    '</worksheet>'
  );
}

/** VML shapes of a sheet with their ids and anchors. */
function vmlShapes(vml: string) {
  return [...vml.matchAll(/<v:shape\b[\s\S]*?<\/v:shape>/g)].map((m) => {
    const xml = m[0];
    const id = /(?:\bid|o:spid)="_x0000_(s\d+)"/.exec(xml)?.[1] ?? '';
    const anchor =
      /<x:Anchor>\s*([^<]+)/
        .exec(xml)?.[1]
        ?.split(',')
        .map((n) => Number(n)) ?? [];
    return { id, xml, col: anchor[0], row: anchor[2] };
  });
}

/** The form controls in a sheet, with the anchor's cell and the relationship to their properties. */
function sheetControls(xml: string) {
  return [
    ...xml.matchAll(
      /<control\b[^>]*\br:id="([^"]+)"[^>]*>[\s\S]*?<from><xdr:col>(\d+)<\/xdr:col>[\s\S]*?<xdr:row>(\d+)<\/xdr:row>/g,
    ),
  ].map((m) => ({ rId: m[1]!, col: Number(m[2]), row: Number(m[3]) }));
}

/** Tick boxes and the dropdown are separate parts (ctrlProps) plus their VML shape. */
async function applyControls(
  pkg: Package,
  sheetPath: string,
  sheetXml: string,
  checked: ReadonlySet<string>,
  dropdown: { id: string; index: number } | null,
) {
  if (checked.size === 0 && !dropdown) return;
  const rels = await pkg.rels(sheetPath);
  const legacy = /<legacyDrawing r:id="([^"]+)"/.exec(sheetXml)?.[1];
  const vmlRel = legacy ? rels.get(legacy) : undefined;
  if (!vmlRel) return;
  const vmlPath = resolveTarget(sheetPath, vmlRel.target);
  let vml = await pkg.must(vmlPath);
  const controls = sheetControls(sheetXml);
  const used = new Set<string>();

  for (const shape of vmlShapes(vml)) {
    const control = controls.find(
      (c) => c.col === shape.col && c.row === shape.row && !used.has(c.rId),
    );
    if (control) used.add(control.rId);
    const isDrop = dropdown?.id === shape.id;
    if (!checked.has(shape.id) && !isDrop) continue;

    const props = control && rels.get(control.rId);
    const propsPath = props && resolveTarget(sheetPath, props.target);
    const propsXml = propsPath ? await pkg.read(propsPath) : null;
    let next = shape.xml;
    if (isDrop) {
      const sel = dropdown.index;
      next = /<x:Sel>/.test(next)
        ? next.replace(/<x:Sel>[^<]*<\/x:Sel>/, `<x:Sel>${sel}</x:Sel>`)
        : next.replace('</x:ClientData>', `<x:Sel>${sel}</x:Sel></x:ClientData>`);
      if (propsPath && propsXml)
        pkg.write(
          propsPath,
          /\bsel="/.test(propsXml)
            ? propsXml.replace(/\bsel="[^"]*"/, `sel="${sel}"`)
            : propsXml.replace('<formControlPr ', `<formControlPr sel="${sel}" `),
        );
    } else {
      next = next
        .replace(/<x:Checked>[^<]*<\/x:Checked>/, '')
        .replace('</x:ClientData>', '<x:Checked>1</x:Checked></x:ClientData>');
      if (propsPath && propsXml)
        pkg.write(
          propsPath,
          propsXml
            .replace(/\s+checked="[^"]*"/, '')
            .replace('<formControlPr ', '<formControlPr checked="Checked" '),
        );
    }
    vml = vml.replace(shape.xml, () => next);
  }
  pkg.write(vmlPath, vml);
}

/** Plain text of each shared string (rich text joined), to read the template's country list. */
function sharedStrings(xml: string | null): string[] {
  const unescape = (s: string) =>
    s
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&');
  return [...(xml ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    unescape([...m[1]!.matchAll(/<t\b[^>]*>([^<]*)<\/t>/g)].map((t) => t[1]).join('')),
  );
}

/** Which list row the dropdown's range holds the country in (1-based), or null if it is not there. */
async function dropdownIndex(
  pkg: Package,
  sheetPath: string,
  sheetXml: string,
  shapeId: string,
  country: string,
): Promise<number | null> {
  const rels = await pkg.rels(sheetPath);
  const legacy = /<legacyDrawing r:id="([^"]+)"/.exec(sheetXml)?.[1];
  const vmlRel = legacy ? rels.get(legacy) : undefined;
  if (!vmlRel) return null;
  const vml = await pkg.must(resolveTarget(sheetPath, vmlRel.target));
  const shape = vmlShapes(vml).find((s) => s.id === shapeId);
  const range = /<x:FmlaRange>\s*\$?([A-Z]+)\$?(\d+):\$?[A-Z]+\$?(\d+)/.exec(shape?.xml ?? '');
  if (!range) return null;
  const strings = sharedStrings(await pkg.read('xl/sharedStrings.xml'));
  const sheet = new SheetXml(sheetXml);
  const wanted = country.trim().toLowerCase();
  for (let row = Number(range[2]); row <= Number(range[3]); row++) {
    const i = sheet.sharedStringIndex(`${range[1]}${row}`);
    if (i !== null && strings[i]?.trim().toLowerCase() === wanted)
      return row - Number(range[2]) + 1;
  }
  return null;
}

/**
 * Fills in the official CSC workbook (plan §5.4): answers go in as inline strings in their cells,
 * which keep the template's styles; tick boxes and the country dropdown stay live controls; the photo
 * and e-signature become pictures. Continuation sheets are copies of the official sheet with the
 * other rows hidden, added after the official sheets.
 */
export async function writeXlsx(input: XlsxInput): Promise<Uint8Array> {
  const { layout, model, paper, version, images = {} } = input;
  const zip = await JSZip.loadAsync(input.template);
  const pkg = new Package(zip);

  const workbookPath = 'xl/workbook.xml';
  let workbook = await pkg.must(workbookPath);
  const wbRels = await pkg.rels(workbookPath);
  const sheetPaths = new Map<string, string>();
  const originals = new Map<string, string>();
  for (const m of workbook.matchAll(
    /<sheet\b[^>]*\bname="([^"]+)"[^>]*\br:id="([^"]+)"[^>]*\/>/g,
  )) {
    const rel = wbRels.get(m[2]!);
    if (!rel) continue;
    const path = resolveTarget(workbookPath, rel.target);
    sheetPaths.set(m[1]!, path);
    originals.set(m[1]!, await pkg.must(path));
  }

  let contentTypes = await pkg.must('[Content_Types].xml');
  const addOverride = (part: string, type: string) => {
    contentTypes = contentTypes.replace(
      '</Types>',
      `<Override PartName="/${part}" ContentType="${type}"/></Types>`,
    );
  };

  const stylesPath = 'xl/styles.xml';
  const styles = new StyleBook(await pkg.must(stylesPath));

  // Continuation sheets first, so they are sheets like any other below.
  let nextSheetId =
    Math.max(...[...workbook.matchAll(/\bsheetId="(\d+)"/g)].map((m) => Number(m[1]))) + 1;
  let nextLocalId = [...workbook.matchAll(/<sheet\b/g)].length;
  const specs = continuationSpecs(version);
  const addedSheets: string[] = [];
  const addedNames: string[] = [];
  /** Register a new worksheet with the workbook. */
  const addSheet = async (path: string, name: string) => {
    addOverride(path, NS_SHEET);
    const rId = `gtSheet${nextSheetId}`;
    pkg.write(
      relsPath(workbookPath),
      (await pkg.must(relsPath(workbookPath))).replace(
        '</Relationships>',
        `<Relationship Id="${rId}" Type="${REL}/worksheet" Target="worksheets/${nameOf(path)}"/></Relationships>`,
      ),
    );
    addedSheets.push(`<sheet name="${name}" sheetId="${nextSheetId}" r:id="${rId}"/>`);
    nextSheetId++;
    nextLocalId++;
  };
  for (const page of layout.pages) {
    if (!page.continuationOf) continue;
    const source = originals.get(page.continuationOf);
    if (!source) throw new Error(`The template has no sheet ${page.continuationOf}`);
    const code = page.sheet.split('-')[0] as ContinuationCode;
    const spec = specs.find((s) => s.code === code)!;
    let xml = cloneSheetXml(source);
    if (spec.fromColumn)
      xml = dropMergesLeftOf(xml, spec.fromColumn, spec.headerFrom + 1, spec.dataTo);
    const sheet = new SheetXml(xml);
    if (spec.fromColumn) sheet.clearLeftOf(spec.fromColumn, spec.headerFrom + 1, spec.dataTo);
    const kept = page.rows.filter((r) => r.n !== TITLE_ROW).map((r) => r.n);
    const first = Math.min(...kept);
    const last = Math.max(...kept);
    sheet.showOnlyRows(new Set(kept), first, last);
    const path = `xl/worksheets/govtrabaho-${page.sheet.toLowerCase()}.xml`;
    pkg.write(path, sheet.toString());
    const lastColumn = page.columns[page.columns.length - 1]!.name;
    addedNames.push(
      `<definedName name="_xlnm.Print_Area" localSheetId="${nextLocalId}">'${page.sheet}'!$A$${first}:$${lastColumn}$${last}</definedName>`,
    );
    sheetPaths.set(page.sheet, path);
    await addSheet(path, page.sheet);
  }
  if (model.attachments.length > 0) {
    const path = 'xl/worksheets/govtrabaho-attached.xml';
    pkg.write(path, attachedSheetXml(model, input.applicant ?? '', input.date ?? '', paper));
    await addSheet(path, 'Attached');
  }
  workbook = workbook.replace('</sheets>', `${addedSheets.join('')}</sheets>`);
  if (addedNames.length > 0)
    workbook = workbook.replace('</definedNames>', `${addedNames.join('')}</definedNames>`);
  pkg.write(workbookPath, workbook);

  // Pictures share their media file across sheets.
  const media = new Map<string, string>();
  const imageTarget = (assetId: string): string | null => {
    const source = images[assetId];
    if (!source) return null;
    let file = media.get(assetId);
    if (!file) {
      file = `govtrabaho-image${media.size + 1}.${source.type === 'png' ? 'png' : 'jpeg'}`;
      pkg.write(`xl/media/${file}`, source.bytes);
      media.set(assetId, file);
    }
    return `../media/${file}`;
  };

  let drawingCount = 0;
  for (const [i, page] of layout.pages.entries()) {
    const render: RenderPage | undefined = model.pages[i];
    const path = sheetPaths.get(page.sheet);
    if (!path || !render) continue;
    let xml = await pkg.must(path);
    xml = mergeAnswerRanges(applyPaper(xml, paper), page, render);

    const sheet = new SheetXml(xml);
    const cellOf = (ref: string) => page.cells.find((c) => c.ref === ref);
    const merges = [...xml.matchAll(/<mergeCell ref="([^"]+)"\s*\/>/g)].map((m) => m[1]!);
    /** The labelled cell a merge stretches over this one: anything written here would be hidden. */
    const coveredBy = (ref: string) =>
      merges
        .filter((m) => m.split(':')[0] !== ref && overlap(boxOf(m), boxOf(ref)))
        .map((m) => cellOf(m.split(':')[0]!))
        .find((c) => c?.text?.trim());
    for (const value of render.values) {
      const first = value.ref.split(':')[0]!;
      if (!/^[A-Z]+\d+$/.test(first)) continue;
      const { row } = splitRef(first);
      if (row === TITLE_ROW) continue;
      const cover = coveredBy(first);
      if (cover) {
        // The answer replaces the blank line printed after the label.
        const text = `${cover.text!.replace(/[_\s]+$/, '')} ${value.text}`;
        sheet.setText(cover.ref, text);
        const room = roomFor({ ...value, w: cover.w }, true) * 0.94;
        const size = [10, 9, 8, 7].find((s) => textWidth(text, s, true) <= room) ?? 6;
        if (size < 10) sheet.setStyle(cover.ref, styles.fitted(sheet.styleOf(cover.ref), size));
        continue;
      }
      // Some answer cells also hold their printed label: the answer goes after it.
      const label = cellOf(first)?.text?.trim();
      sheet.setText(
        first,
        label ? `${label}  ${value.text}` : value.text,
        label ? undefined : value.styleFrom,
      );
      // The template's own font suits short answers. Longer ones get the size worked out for them.
      const long =
        value.size !== undefined ||
        value.lines !== undefined ||
        textWidth(value.text, TEMPLATE_FONT_SIZE, true) > roomFor(value, false);
      if (long && !label)
        sheet.setStyle(
          first,
          styles.fitted(sheet.styleOf(first), value.size ?? layout.fonts[value.font]!.size),
        );
    }

    // The "(wet signature/…)" hint under an e-signature, left out of the page's layout, goes here too.
    for (const img of render.images) {
      const ref = img.ref.split(':')[0]!;
      if (images[img.assetId] && /^[A-Z]+\d+$/.test(ref) && !cellOf(ref)?.text)
        sheet.setText(ref, '');
    }

    // A continuation sheet says which one it is, and whose, on its section title.
    if (page.continuationOf) {
      const title = page.cells
        .filter((c) => c.text?.trim() && splitRef(c.ref).row !== TITLE_ROW)
        .sort((a, b) => splitRef(a.ref).row - splitRef(b.ref).row)[0];
      const name = render.values.find((v) => splitRef(v.ref.split(':')[0]!).row === TITLE_ROW);
      if (title)
        sheet.setText(
          title.ref,
          [`${title.text!.trim()} (continuation sheet ${page.sheet})`, name?.text]
            .filter(Boolean)
            .join(' – '),
        );
    }
    xml = sheet.toString();

    // Tick boxes and the country.
    if (!page.continuationOf) {
      let dropdown: { id: string; index: number } | null = null;
      const control = page.dropdowns[0];
      if (page.sheet === 'C1' && input.country && control) {
        const index = await dropdownIndex(pkg, path, xml, control.id, input.country);
        if (index !== null) dropdown = { id: control.id, index };
        // Also in words beside "Pls. indicate country:": it may not be in the official list, and
        // not every spreadsheet app shows form controls.
        const editor = new SheetXml(xml);
        editor.setText('L15', `Pls. indicate country: ${input.country}`);
        xml = editor.toString();
      }
      await applyControls(pkg, path, xml, new Set(render.checked), dropdown);
    }

    // Photo and e-signature.
    const pictures = render.images.filter((img) => images[img.assetId]);
    if (pictures.length > 0) {
      const drawingRef = /<drawing r:id="([^"]+)"/.exec(xml)?.[1];
      const rels = await pkg.rels(path);
      let drawingPath: string;
      if (drawingRef && rels.get(drawingRef)) {
        drawingPath = resolveTarget(path, rels.get(drawingRef)!.target);
      } else {
        drawingCount++;
        drawingPath = `xl/drawings/govtrabaho-drawing${drawingCount}.xml`;
        pkg.write(drawingPath, EMPTY_DRAWING);
        addOverride(drawingPath, NS_DRAWING);
        const rId = await pkg.addRel(path, `${REL}/drawing`, `../drawings/${nameOf(drawingPath)}`);
        const tag = `<drawing r:id="${rId}"/>`;
        const before = /<legacyDrawing\b|<tableParts\b|<extLst\b|<\/worksheet>/.exec(xml)!;
        xml = xml.slice(0, before.index) + tag + xml.slice(before.index);
      }
      let drawing = await pkg.must(drawingPath);
      for (const [k, img] of pictures.entries()) {
        const target = imageTarget(img.assetId)!;
        const rId = await pkg.addRel(drawingPath, `${REL}/image`, target);
        drawing = drawing.replace(
          '</xdr:wsDr>',
          `${pictureXml(page, img, images[img.assetId]!, rId, 9000 + k)}</xdr:wsDr>`,
        );
      }
      pkg.write(drawingPath, drawing);
    }
    pkg.write(path, xml);
  }

  for (const [ext, type] of [
    ['png', 'image/png'],
    ['jpeg', 'image/jpeg'],
  ] as const) {
    const used = [...media.values()].some((f) => f.endsWith(`.${ext}`));
    if (used && !new RegExp(`Extension="${ext}"`).test(contentTypes))
      contentTypes = contentTypes.replace(
        '<Override',
        `<Default Extension="${ext}" ContentType="${type}"/><Override`,
      );
  }
  pkg.write('[Content_Types].xml', contentTypes);
  pkg.write(stylesPath, styles.toString());

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}
