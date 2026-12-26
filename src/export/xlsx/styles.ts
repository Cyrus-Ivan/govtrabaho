/** Adds cell styles to a workbook's `xl/styles.xml`, leaving the official ones as they are. */
export class StyleBook {
  private readonly added = new Map<string, number>();
  private readonly xfs: string[];
  private fontCount: number;

  constructor(private xml: string) {
    const body = /<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(xml);
    if (!body) throw new Error('The template has no cell styles');
    this.xfs = body[1]!.match(/<xf\b[^>]*?\/>|<xf\b[^>]*>[\s\S]*?<\/xf>/g) ?? [];
    const fonts = /<fonts\b[^>]*>([\s\S]*?)<\/fonts>/.exec(xml)?.[1] ?? '';
    this.fontCount = (fonts.match(/<font\b/g) ?? []).length;
  }

  /**
   * A copy of a style that wraps, in the font and size an answer was fitted with. Excel's own
   * "shrink to fit" does nothing in cells that wrap, so the size is set outright.
   */
  fitted(base: number, size: number): number {
    const key = `${base}/${size}`;
    const known = this.added.get(key);
    if (known !== undefined) return known;

    const font = this.addFont(size);
    const xf = this.xfs[base] ?? '<xf numFmtId="0" fillId="0" borderId="0" xfId="0"/>';
    const horizontal = /<alignment\b[^>]*\bhorizontal="([^"]*)"/.exec(xf)?.[1] ?? 'left';
    const protection = /<protection\b[^>]*\/>/.exec(xf)?.[0] ?? '';
    const attrs = /^<xf\b([^>]*?)\/?>/
      .exec(xf)![1]!
      .replace(/\s(?:fontId|applyFont|applyAlignment)="[^"]*"/g, '');
    this.xfs.push(
      `<xf${attrs} fontId="${font}" applyFont="1" applyAlignment="1">` +
        `<alignment horizontal="${horizontal}" vertical="center" wrapText="1"/>${protection}</xf>`,
    );
    const index = this.xfs.length - 1;
    this.added.set(key, index);
    return index;
  }

  private readonly fonts = new Map<number, number>();

  private addFont(size: number): number {
    const known = this.fonts.get(size);
    if (known !== undefined) return known;
    this.xml = this.xml.replace(
      '</fonts>',
      `<font><b/><sz val="${size}"/><name val="Arial Narrow"/><family val="2"/></font></fonts>`,
    );
    const index = this.fontCount++;
    this.fonts.set(size, index);
    return index;
  }

  toString(): string {
    return this.xml
      .replace(/(<fonts\b[^>]*\bcount=")\d+"/, `$1${this.fontCount}"`)
      .replace(
        /<cellXfs\b[^>]*>[\s\S]*?<\/cellXfs>/,
        () => `<cellXfs count="${this.xfs.length}">${this.xfs.join('')}</cellXfs>`,
      );
  }
}
