import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, MapPin, Phone, Mail, Send, CheckCircle2, ExternalLink } from "lucide-react";
import { Button, Field, PageHeader, SectionTitle } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { faqs, site } from "../data/hotel";
import { validate, validators } from "../lib/utils";

const topics = ["General question", "Existing booking", "Weddings & events", "Groups (5+ rooms)", "Feedback", "Careers"];

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-deep/10 border-y border-deep/10">
      {faqs.map((f, n) => (
        <div key={f.q}>
          <button type="button" onClick={() => setOpen(open === n ? -1 : n)} aria-expanded={open === n} className="flex w-full items-center justify-between gap-6 py-5 text-left">
            <span className="font-display text-2xl font-semibold">{f.q}</span>
            <ChevronDown className={`shrink-0 transition ${open === n ? "rotate-180 text-sea" : ""}`} />
          </button>
          <AnimatePresence initial={false}>
            {open === n && (
              <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-5 pr-10 text-mist">
                {f.a}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

export default function Contact() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [form, setForm] = useState({ name: state.profile.name || "", email: state.profile.email || "", topic: topics[0], message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = validate(form, {
      name: validators.name,
      email: validators.email,
      message: (v) => (String(v).trim().length >= 10 ? "" : "Tell us a little more (10+ characters)."),
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    dispatch({ type: "message/send", message: { id: newRef(), ...form, at: Date.now(), read: false } });
    setSent(true);
    toast("Message sent");
  };

  return (
    <>
      <PageHeader eyebrow="Contact" title="Talk to us" intro="Questions about a stay, weddings, groups or anything else. Our team replies within a few hours, every day." image="./images/concierge.webp" />

      <section className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          {[
            { icon: MapPin, label: "Find us", value: site.address, href: site.mapLink, ext: true },
            { icon: Phone, label: "Call", value: site.phone, href: site.phoneHref },
            { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
          ].map((c) => (
            <a key={c.label} href={c.href} target={c.ext ? "_blank" : undefined} rel={c.ext ? "noreferrer" : undefined} className="card flex items-center gap-5 p-6 transition hover:shadow-lift">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sea/10 text-sea"><c.icon size={20} /></span>
              <span className="flex-1">
                <span className="block text-xs font-bold uppercase tracking-widest text-mist">{c.label}</span>
                <span className="font-semibold">{c.value}</span>
              </span>
              {c.ext && <ExternalLink size={16} className="text-mist" />}
            </a>
          ))}
          <div className="overflow-hidden rounded-3xl shadow-card">
            <iframe title="Map" src={site.mapEmbed} className="h-72 w-full border-0" loading="lazy" />
          </div>
        </div>

        <div className="card p-6 sm:p-10">
          {sent ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto text-palm" size={52} />
              <h2 className="mt-4 font-display text-4xl font-semibold">Thank you, {form.name.split(" ")[0]}</h2>
              <p className="mt-2 text-mist">We've got your message and will reply to {form.email} soon.</p>
              <Button className="mt-8" variant="outline" onClick={() => { setSent(false); setForm((f) => ({ ...f, message: "" })); }}>Send another</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h2 className="font-display text-4xl font-semibold">Send a message</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field label="Name" value={form.name} onChange={set("name")} error={errors.name} />
                <Field label="Email" type="email" value={form.email} onChange={set("email")} error={errors.email} />
                <Field as="select" label="Topic" value={form.topic} onChange={set("topic")} className="sm:col-span-2">
                  {topics.map((t) => <option key={t}>{t}</option>)}
                </Field>
                <Field as="textarea" label="Message" value={form.message} onChange={set("message")} error={errors.message} className="sm:col-span-2" maxLength={1000} />
              </div>
              <div className="mt-6 flex items-center justify-between gap-4">
                <span className="text-sm text-mist">{form.message.length}/1000</span>
                <Button type="submit"><Send size={16} /> Send message</Button>
              </div>
            </form>
          )}
        </div>
      </section>

      <section className="bg-sand py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <SectionTitle eyebrow="FAQ" title="Before you travel" intro="The questions we hear most. Anything else, just ask." />
          <Faq />
        </div>
      </section>
    </>
  );
}
