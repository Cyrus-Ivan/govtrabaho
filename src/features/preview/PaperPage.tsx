import { forwardRef, type HTMLAttributes } from 'react';
import type { Layout } from '@/forms/layouts/types';
import type { RenderPage } from '@/forms/render/model';
import type { Placement } from '@/forms/render/placement';
import { FormPage } from './FormPage';

interface PaperPageProps extends HTMLAttributes<HTMLDivElement> {
  layout: Layout;
  index: number;
  render: RenderPage | undefined;
  assetUrls: Record<string, string>;
  placement: Placement;
  /** CSS px per layout point. */
  scale: number;
}

/** One form page placed on a sheet of paper (white, at the paper's aspect ratio). */
export const PaperPage = forwardRef<HTMLDivElement, PaperPageProps>(function PaperPage(
  { layout, index, render, assetUrls, placement, scale, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      {...rest}
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: placement.paperWidth * scale,
        height: placement.paperHeight * scale,
        background: '#fff',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: placement.x * scale,
          top: placement.y * scale,
          transform: `scale(${placement.scale * scale})`,
          transformOrigin: '0 0',
        }}
      >
        <FormPage layout={layout} index={index} render={render} assetUrls={assetUrls} />
      </div>
    </div>
  );
});
