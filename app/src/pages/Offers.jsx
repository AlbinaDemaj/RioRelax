import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { Button, PageHeader, Reveal } from "../components/ui";
import { useToast } from "../store/store";
import { offers } from "../data/hotel";

export default function Offers() {
  const toast = useToast();
  const [copied, setCopied] = useState("");
  const copy = async (codeText) => {
    try {
      await navigator.clipboard.writeText(codeText);
    } catch {
      /* clipboard may be blocked; the code is visible anyway */
    }
    setCopied(codeText);
    toast(`Code ${codeText} copied`);
    setTimeout(() => setCopied(""), 1800);
  };

  return (
    <>
      <PageHeader eyebrow="Book direct" title="Special offers" intro="The best rates are always here. Automatic offers apply at checkout; codes go in the promo box." image="./images/hero-sea-dining.webp" />
      <div className="container-x space-y-8 py-14">
        {offers.map((o, n) => {
          const codeText = o.badge.startsWith("Code ") ? o.badge.slice(5) : null;
          return (
            <Reveal key={o.id}>
              <article className={`card grid overflow-hidden md:grid-cols-2 ${n % 2 ? "md:[direction:rtl]" : ""}`}>
                <img src={o.image} alt="" className="h-full min-h-[260px] w-full object-cover" loading="lazy" />
                <div className="flex flex-col justify-center p-8 sm:p-12 md:[direction:ltr]">
                  <span className="w-fit rounded-full bg-gold/25 px-3 py-1 text-xs font-bold text-deep">{o.badge}</span>
                  <h2 className="mt-4 font-display text-4xl sm:text-5xl">{o.title}</h2>
                  <p className="mt-3 text-lg text-mist">{o.text}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Button to="/rooms">Find a room</Button>
                    {codeText && (
                      <Button variant="outline" onClick={() => copy(codeText)}>
                        {copied === codeText ? <Check size={16} /> : <Copy size={16} />} {codeText}
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
        <p className="text-center text-sm text-mist">Offers can be combined; total discounts are capped at 35%. Subject to availability.</p>
      </div>
    </>
  );
}
