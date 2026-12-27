import { memo, type CSSProperties, type ReactNode } from 'react';
import type { Layout, LayoutCell, LayoutFont, LayoutPage } from '@/forms/layouts/types';
import { INDENT_STEP, LINE_HEIGHT, NARROW, PAD } from '@/forms/render/fit';
import type { RenderPage, RenderValue } from '@/forms/render/model';

/**
 * Draws one form page from its compiled layout, in layout points (1 pt = 1 CSS px here; the caller
 * scales the whole page). Grid lines and fills are SVG; text is HTML so it wraps like Excel.
 */

function fontStyle(f: LayoutFont): CSSProperties {
  return {
    fontFamily: "'Arimo', Arial, sans-serif",
    fontSize: f.size,
    fontWeight: f.bold || f.family === 'Arial Black' ? 700 : 400,
    fontStyle: f.italic ? 'italic' : undefined,
    textDecoration: f.underline ? 'underline' : undefined,
    color: f.color ?? '#000',
  };
}

function TextBox({
  box,
  font,
  h,
  v,
  wrap,
  indent = 0,
  children,
}: {
  box: { x: number; y: number; w: number; h: number };
  font: LayoutFont;
  h: string;
  v: string;
  wrap: boolean;
  indent?: number;
  children: ReactNode;
}) {
  const squeeze = font.family === 'Arial Narrow' ? NARROW : 1;
  const inner = box.w - 2 * PAD - indent * INDENT_STEP;
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        display: 'flex',
        alignItems: v === 'top' ? 'flex-start' : v === 'center' ? 'center' : 'flex-end',
        justifyContent: h === 'right' ? 'flex-end' : h === 'center' ? 'center' : 'flex-start',
        paddingLeft: PAD + indent * INDENT_STEP,
        paddingRight: PAD,
        overflow: wrap ? 'hidden' : 'visible',
      }}
    >
      <div
        style={{
          ...fontStyle(font),
          flex: 'none',
          width: wrap || h !== 'left' ? inner / squeeze : undefined,
          transform: squeeze === 1 ? undefined : `scaleX(${squeeze})`,
          transformOrigin: h === 'right' ? 'right' : h === 'center' ? 'center' : 'left',
          textAlign: h as CSSProperties['textAlign'],
          whiteSpace: wrap ? 'pre-wrap' : 'pre',
          lineHeight: LINE_HEIGHT,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function CellText({ cell, fonts }: { cell: LayoutCell; fonts: Layout['fonts'] }) {
  if (!cell.text && !cell.runs) return null;
  const font = fonts[cell.font]!;
  return (
    <TextBox
      box={cell}
      font={font}
      h={cell.align?.h ?? 'left'}
      v={cell.align?.v ?? 'bottom'}
      wrap={!!cell.align?.wrap}
      indent={cell.align?.indent}
    >
      {cell.runs
        ? cell.runs.map((r, i) => (
            <span key={i} style={fontStyle(fonts[r.font]!)}>
              {r.text}
            </span>
          ))
        : cell.text}
    </TextBox>
  );
}

/** Fills, borders, labels, and empty tick boxes. Memoized: it only changes with the layout. */
const StaticLayer = memo(function StaticLayer({
  page,
  fonts,
}: {
  page: LayoutPage;
  fonts: Layout['fonts'];
}) {
  const lines: ReactNode[] = [];
  for (const c of page.cells) {
    const b = c.border;
    if (!b) continue;
    const seg = (
      key: string,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      side: keyof typeof b,
    ) => {
      const s = b[side];
      if (s)
        lines.push(
          <line
            key={`${c.ref}${key}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={s.color ?? '#000'}
            strokeWidth={s.width}
          />,
        );
    };
    seg('t', c.x, c.y, c.x + c.w, c.y, 'top');
    seg('b', c.x, c.y + c.h, c.x + c.w, c.y + c.h, 'bottom');
    seg('l', c.x, c.y, c.x, c.y + c.h, 'left');
    seg('r', c.x + c.w, c.y, c.x + c.w, c.y + c.h, 'right');
  }
  return (
    <>
      <svg
        width={page.width}
        height={page.height}
        viewBox={`0 0 ${page.width} ${page.height}`}
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
        aria-hidden
      >
        {page.cells
          .filter((c) => c.fill)
          .map((c) => (
            <rect key={c.ref} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.fill} />
          ))}
        {lines}
        {page.shapes.map((sh, i) =>
          !sh.stroke ? null : sh.kind === 'line' ? (
            <line
              key={`shape${i}`}
              x1={sh.x}
              y1={sh.y}
              x2={sh.x + sh.w}
              y2={sh.y + sh.h}
              stroke={sh.stroke.color ?? '#000'}
              strokeWidth={sh.stroke.width}
            />
          ) : (
            <rect
              key={`shape${i}`}
              x={sh.x}
              y={sh.y}
              width={sh.w}
              height={sh.h}
              fill="none"
              stroke={sh.stroke.color ?? '#000'}
              strokeWidth={sh.stroke.width}
            />
          ),
        )}
        {page.checkboxes.map((b) => {
          const size = Math.min(b.h - 4, 9);
          return (
            <rect
              key={b.id}
              x={b.x + 2}
              y={b.y + (b.h - size) / 2}
              width={size}
              height={size}
              fill="#fff"
              stroke="#000"
              strokeWidth={0.75}
            />
          );
        })}
      </svg>
      {page.cells.map((c) => (
        <CellText key={c.ref} cell={c} fonts={fonts} />
      ))}
      {page.shapes.map((sh, i) =>
        sh.paragraphs ? (
          <div
            key={`text${i}`}
            style={{
              position: 'absolute',
              left: sh.x,
              top: sh.y,
              width: sh.w,
              height: sh.h,
              padding: (sh.inset ?? [0, 0, 0, 0]).map((v) => `${v}px`).join(' '),
              display: 'flex',
              flexDirection: 'column',
              justifyContent:
                sh.anchor === 'center'
                  ? 'center'
                  : sh.anchor === 'bottom'
                    ? 'flex-end'
                    : 'flex-start',
              overflow: 'hidden',
              lineHeight: 1.15,
            }}
          >
            {sh.paragraphs.map((p, j) => (
              <div
                key={j}
                style={{
                  textAlign: p.align ?? 'left',
                  whiteSpace: 'pre-wrap',
                  fontSize: p.size,
                  minHeight: `${p.size * 1.15}px`,
                }}
              >
                {p.runs.map((r, k) => (
                  <span key={k} style={fontStyle(fonts[r.font]!)}>
                    {r.text}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ) : null,
      )}
      {page.checkboxes.map((b) => (
        <TextBox
          key={b.id}
          box={{ x: b.x + Math.min(b.h - 4, 9) + 4, y: b.y, w: b.w, h: b.h }}
          font={{ family: 'Arial', size: b.size }}
          h="left"
          v="center"
          wrap={false}
        >
          {b.label}
        </TextBox>
      ))}
    </>
  );
});

function Values({
  page,
  render,
  fonts,
  assetUrls,
}: {
  page: LayoutPage;
  render: RenderPage;
  fonts: Layout['fonts'];
  assetUrls: Record<string, string>;
}) {
  const checked = new Set(render.checked);
  return (
    <>
      <svg
        width={page.width}
        height={page.height}
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
        aria-hidden
      >
        {page.checkboxes
          .filter((b) => checked.has(b.id))
          .map((b) => {
            const size = Math.min(b.h - 4, 9);
            const x = b.x + 2;
            const y = b.y + (b.h - size) / 2;
            return (
              <path
                key={b.id}
                data-checked={b.label}
                d={`M${x + size * 0.18} ${y + size * 0.52} L${x + size * 0.42} ${y + size * 0.78} L${x + size * 0.85} ${y + size * 0.2}`}
                fill="none"
                stroke="#000"
                strokeWidth={1.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}
      </svg>
      {render.values.map((v: RenderValue) => (
        <TextBox
          key={v.ref}
          box={v}
          font={v.size ? { ...fonts[v.font]!, size: v.size } : fonts[v.font]!}
          h={v.h_align}
          v={v.v_align}
          wrap={v.wrap && !v.lines}
          indent={v.indent}
        >
          <span data-value={v.ref}>{v.lines?.join('\n') ?? v.text}</span>
        </TextBox>
      ))}
      {render.images.map((img) => {
        const url = assetUrls[img.assetId];
        return url ? (
          <img
            key={`${img.ref}-${img.assetId}`}
            src={url}
            alt=""
            data-image={img.ref}
            draggable={false}
            style={{
              position: 'absolute',
              left: img.x,
              top: img.y,
              width: img.w,
              height: img.h,
              objectFit: img.fit,
              maxWidth: 'none',
            }}
          />
        ) : null;
      })}
    </>
  );
}

const NO_ASSETS: Record<string, string> = {};

export function FormPage({
  layout,
  index,
  render,
  assetUrls = NO_ASSETS,
}: {
  layout: Layout;
  index: number;
  render: RenderPage | undefined;
  /** Object URLs of the profile's images (photo, e-signature), keyed by asset id. */
  assetUrls?: Record<string, string>;
}) {
  const page = layout.pages[index]!;
  return (
    <div
      style={{ position: 'relative', width: page.width, height: page.height, background: '#fff' }}
    >
      <StaticLayer page={page} fonts={layout.fonts} />
      {render && <Values page={page} render={render} fonts={layout.fonts} assetUrls={assetUrls} />}
    </div>
  );
}
