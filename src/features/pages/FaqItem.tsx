import { ChevronDown } from 'lucide-react';

/** One question and answer that opens like a dropdown. */
export function FaqItem({ question, answer }: { question: string; answer: string }) {
  return (
    <details className="group px-5">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
        {question}
        <ChevronDown
          className="text-support size-5 shrink-0 transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <p className="text-support pb-4">{answer}</p>
    </details>
  );
}

export const faqList = 'border-line divide-line bg-surface divide-y rounded-xl border';
