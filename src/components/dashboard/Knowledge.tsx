"use client";

import { useId, useState } from "react";
import { Plus } from "@/components/ui/Icons";
import { searchKnowledge } from "@/lib/search";
import { defaultKnowledge } from "@/lib/store-data";
import { knowledgeStore } from "@/lib/stores";
import type { KnowledgeEntry } from "@/lib/types";
import { Modal } from "./Modal";
import { Empty, input, PageHeader, panel, primaryButton, quietButton, Segments, Tag } from "./ui";

const CATEGORIES = [["shipping", "Shipping"], ["returns", "Returns"], ["sizing", "Sizing"], ["orders", "Orders"], ["products", "Products"]] as const;
const label = (category: string) => CATEGORIES.find(([value]) => value === category)?.[1] ?? category;
/** Limits match the checks in /api/chat. */
const MAX_ENTRIES = 60;
const MAX_ANSWER = 1000;

const blank = (): KnowledgeEntry => ({ id: "", type: "faq", title: "", category: "shipping", content: "" });

export function Knowledge() {
  const saved = knowledgeStore.useStore();
  const entries = saved ?? defaultKnowledge;
  const [category, setCategory] = useState("all");
  const [editing, setEditing] = useState<KnowledgeEntry | null>(null);
  const [deleting, setDeleting] = useState<KnowledgeEntry | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [message, setMessage] = useState("");
  const list = entries.filter((e) => category === "all" || e.category === category);

  function save(entry: KnowledgeEntry) {
    if (entry.id) knowledgeStore.set(entries.map((e) => (e.id === entry.id ? entry : e)));
    else knowledgeStore.set([{ ...entry, id: `custom-${crypto.randomUUID()}` }, ...entries]);
    setMessage(`Saved "${entry.title}". The bot uses it from the next message.`);
    setCategory((c) => (c === "all" ? c : entry.category));
    setEditing(null);
  }

  return (
    <>
      <PageHeader
        title="Knowledge"
        actions={<button type="button" className={primaryButton} disabled={entries.length >= MAX_ENTRIES} onClick={() => setEditing(blank())}><Plus />Add entry</button>}
      >The policies and answers your bot replies with. Change one, then ask the chat about it. Edits are saved in this browser.</PageHeader>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:items-start">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Segments label="Category" value={category} onChange={setCategory} options={[{ value: "all", label: "All" }, ...CATEGORIES.map(([value, name]) => ({ value: value as string, label: name }))]} />
          </div>
          <p role="status" className={message ? "mb-4 rounded-2xl bg-raised px-5 py-3.5" : "sr-only"}>{message}</p>
          <div className={panel}>
            <ul className="divide-y divide-line">
              {list.map((e) => (
                <li key={e.id} className="p-5 sm:px-6">
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <h2 className="min-w-0 flex-1 basis-56 break-words text-lg font-bold leading-snug tracking-tight">{e.title}</h2>
                    <div className="flex gap-2"><Tag>{e.type === "policy" ? "Policy" : "FAQ"}</Tag><Tag>{label(e.category)}</Tag></div>
                  </div>
                  <p className="mt-1.5 max-w-[68ch] whitespace-pre-wrap break-words text-muted">{e.content}</p>
                  <div className="mt-2 flex gap-5">
                    <button type="button" onClick={() => setEditing(e)} aria-label={`Edit ${e.title}`} className="min-h-10 font-semibold underline decoration-fg/30 underline-offset-4">Edit</button>
                    <button type="button" onClick={() => setDeleting(e)} aria-label={`Delete ${e.title}`} className="min-h-10 font-semibold text-[var(--danger)] underline decoration-current/40 underline-offset-4">Delete</button>
                  </div>
                </li>
              ))}
            </ul>
            {!list.length && <Empty>Nothing here yet. Add an entry and the bot will start using it.</Empty>}
          </div>
          {saved && <button type="button" onClick={() => setRestoring(true)} className={`${quietButton} mt-4`}>Restore the original entries</button>}
        </div>
        <Tester entries={entries} />
      </div>

      {editing && <Editor entry={editing} onSave={save} onClose={() => setEditing(null)} />}
      {deleting && (
        <Modal title={`Delete "${deleting.title}"?`} onClose={() => setDeleting(null)}>
          <p className="text-muted">The bot will stop using this answer.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className={primaryButton} onClick={() => { knowledgeStore.set(entries.filter((e) => e.id !== deleting.id)); setMessage(`Deleted "${deleting.title}".`); setDeleting(null); }}>Delete entry</button>
            <button type="button" className={quietButton} onClick={() => setDeleting(null)}>Keep it</button>
          </div>
        </Modal>
      )}
      {restoring && (
        <Modal title="Restore the original entries?" onClose={() => setRestoring(false)}>
          <p className="text-muted">This removes the entries you added and undoes your edits.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className={primaryButton} onClick={() => { knowledgeStore.set(null); setMessage("The original entries are back."); setRestoring(false); }}>Restore entries</button>
            <button type="button" className={quietButton} onClick={() => setRestoring(false)}>Keep my edits</button>
          </div>
        </Modal>
      )}
    </>
  );
}

/** Shows which entry the bot would find for a question. */
function Tester({ entries }: { entries: KnowledgeEntry[] }) {
  const id = useId();
  const [question, setQuestion] = useState("How long does shipping take?");
  const hit = searchKnowledge(question, entries, 1)[0]?.entry;
  return (
    <section className="rounded-3xl border border-line bg-tile-a p-5 sm:p-6 lg:sticky lg:top-6">
      <h2 className="text-xl font-bold tracking-tight">Test a question</h2>
      <label htmlFor={id} className="mb-1.5 mt-3 block text-[15px]">Type what a shopper might ask</label>
      <input id={id} value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={200} className="h-12 w-full rounded-xl border border-fg/45 bg-transparent px-3 text-base" />
      <div aria-live="polite" className="mt-5 border-t border-line pt-4">
        {hit ? <><p className="font-bold leading-snug">{hit.title}</p><p className="mt-1 break-words text-[15px]">{hit.content}</p></>
          : <p className="text-[15px]">{question.trim() ? "No entry matches. The bot would offer a person instead." : "The matching answer shows up here."}</p>}
      </div>
    </section>
  );
}

function Editor({ entry, onSave, onClose }: { entry: KnowledgeEntry; onSave: (e: KnowledgeEntry) => void; onClose: () => void }) {
  const id = useId();
  const [draft, setDraft] = useState(entry);
  const [keywords, setKeywords] = useState((entry.keywords ?? []).join(", "));
  const [tried, setTried] = useState(false);
  const missing = { title: !draft.title.trim(), content: !draft.content.trim() };
  const set = (change: Partial<KnowledgeEntry>) => setDraft((d) => ({ ...d, ...change }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (missing.title || missing.content) {
      setTried(true);
      document.getElementById(`${id}-${missing.title ? "title" : "content"}`)?.focus();
      return;
    }
    onSave({ ...draft, title: draft.title.trim(), content: draft.content.trim(), keywords: keywords.split(",").map((k) => k.trim().slice(0, 40)).filter(Boolean).slice(0, 30) });
  }

  return (
    <Modal title={entry.id ? "Edit entry" : "Add an entry"} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-type`} className="mb-1.5 block font-semibold">Type</label>
            <select id={`${id}-type`} value={draft.type} onChange={(e) => set({ type: e.target.value as KnowledgeEntry["type"] })} className={input}><option value="faq">FAQ</option><option value="policy">Policy</option></select>
          </div>
          <div>
            <label htmlFor={`${id}-category`} className="mb-1.5 block font-semibold">Category</label>
            <select id={`${id}-category`} value={draft.category} onChange={(e) => set({ category: e.target.value })} className={input}>{CATEGORIES.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-title`} className="mb-1.5 block font-semibold">Question or title</label>
          <input id={`${id}-title`} value={draft.title} maxLength={200} onChange={(e) => set({ title: e.target.value })} aria-invalid={tried && missing.title} aria-describedby={tried && missing.title ? `${id}-title-error` : undefined} className={input} />
          {tried && missing.title && <p id={`${id}-title-error`} className="mt-1.5 text-[15px] text-[var(--danger)]">Write the question shoppers ask.</p>}
        </div>
        <div>
          <label htmlFor={`${id}-content`} className="mb-1.5 block font-semibold">Answer</label>
          <textarea id={`${id}-content`} rows={5} value={draft.content} maxLength={MAX_ANSWER} onChange={(e) => set({ content: e.target.value })} aria-invalid={tried && missing.content} aria-describedby={tried && missing.content ? `${id}-content-error` : `${id}-count`} className={`${input} h-auto! py-2.5 leading-snug`} />
          {tried && missing.content ? <p id={`${id}-content-error`} className="mt-1.5 text-[15px] text-[var(--danger)]">Write the answer the bot should give.</p>
            : <p id={`${id}-count`} className="mt-1 text-sm text-muted">{draft.content.length} of {MAX_ANSWER} characters</p>}
        </div>
        <div>
          <label htmlFor={`${id}-keywords`} className="mb-1.5 block font-semibold">Other words shoppers use <span className="font-medium text-muted">(optional)</span></label>
          <input id={`${id}-keywords`} value={keywords} maxLength={600} placeholder="delivery, post, courier" onChange={(e) => setKeywords(e.target.value)} className={input} />
        </div>
        {draft.id === "policy-returns" && <p className="text-[15px] text-muted">The return form always checks a 30-day window in this demo, even if you change the number here.</p>}
        <div className="flex flex-wrap gap-3 pt-1"><button type="submit" className={primaryButton}>Save entry</button><button type="button" onClick={onClose} className={quietButton}>Cancel</button></div>
      </form>
    </Modal>
  );
}
