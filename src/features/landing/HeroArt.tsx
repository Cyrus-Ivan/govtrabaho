import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';
import editorEn from './images/editor-en.webp';
import editorFil from './images/editor-fil.webp';
import form from './images/form.webp';

/** Shown where the artwork is not, so small screens do not download it. */
const NOTHING = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

/** The ready-made page has already faded the artwork in: do not repeat it when the app takes over. */
const readyMade =
  typeof document !== 'undefined' && !!document.getElementById('root')?.hasChildNodes();

function Picture({ src, width, height }: { src: string; width: number; height: number }) {
  return (
    <picture>
      <source media="(min-width: 64rem)" srcSet={src} width={width} height={height} />
      <img src={NOTHING} alt="" className="block h-auto w-full" />
    </picture>
  );
}

/**
 * A filled-out PDS (a fictional person's) with the editor in front of it, beside the hero's text.
 * Decoration only, on screens from 1024px (wider when the reader enlarges text).
 */
export function HeroArt() {
  const { i18n } = useTranslation();
  return (
    <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden>
      <div className="container-page relative h-full">
        <div
          className={cn(
            'absolute top-[13%] right-6 w-[clamp(24rem,34vw,36rem)] min-[100rem]:-right-32',
            !readyMade && 'hero-art-in',
          )}
        >
          <div className="shadow-floating absolute inset-0 rotate-[7deg] rounded-sm bg-white/70" />
          <div className="shadow-floating relative rotate-3 overflow-hidden rounded-sm bg-white">
            <Picture src={form} width={1040} height={1590} />
          </div>
          <div className="shadow-floating absolute top-[34%] -left-[8%] w-[46%] -rotate-2 overflow-hidden rounded-xl bg-white">
            <Picture
              src={i18n.language === 'fil' ? editorFil : editorEn}
              width={560}
              height={919}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
