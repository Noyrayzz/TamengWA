import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, ExternalLink, Phone } from 'lucide-react';
import { VERIFIED_OFFICIAL_CONTACTS } from '../types';

interface IascReportAndContactsProps {
  iascReportDraft?: string;
  disclaimer?: string;
}

export const IascReportAndContacts: React.FC<IascReportAndContactsProps> = ({
  iascReportDraft,
  disclaimer,
}) => {
  const [isDraftOpen, setIsDraftOpen] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const handleCopyDraft = async () => {
    if (!iascReportDraft) return;
    try {
      await navigator.clipboard.writeText(iascReportDraft);
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 2200);
    } catch {
      const el = document.createElement('textarea');
      el.value = iascReportDraft;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 2200);
    }
  };

  return (
    <div className="space-y-4">
      {/* Collapsible IASC OJK Report Draft (only when a scan result is active) */}
      {iascReportDraft && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setIsDraftOpen((prev) => !prev)}
            aria-expanded={isDraftOpen}
            className="w-full min-h-[56px] px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
          >
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Draf Laporan Resmi IASC OJK &amp; Komdigi
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Siap salin untuk pelaporan ke iasc.ojk.go.id, 157, atau aduankonten.id
              </p>
            </div>
            <span className="text-slate-500 shrink-0">
              {isDraftOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </span>
          </button>

          {isDraftOpen && (
            <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-3">
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-4 leading-relaxed">
                {iascReportDraft}
              </pre>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyDraft()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {copiedDraft ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedDraft ? 'Draf Tersalin!' : 'Salin Draf Laporan'}</span>
                </button>
                <a
                  href="https://iasc.ojk.go.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Buka iasc.ojk.go.id</span>
                </a>
                <a
                  href="https://aduankonten.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Buka aduankonten.id</span>
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Official Verified Contacts Directory */}
      <section
        id="kontak-resmi"
        aria-label="Kontak Resmi Terverifikasi Indonesia"
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-4">
          <h3 className="text-base font-bold text-slate-900">Kontak Resmi Terverifikasi Indonesia</h3>
          <p className="text-xs text-slate-500">
            Hanya hubungi kanal resmi ini — abaikan nomor lain yang tertera di pesan mencurigakan
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {VERIFIED_OFFICIAL_CONTACTS.map((contact) => {
            const href = contact.phone ? `tel:${contact.phone}` : contact.url || '#';
            const isExternal = !contact.phone && Boolean(contact.url);
            return (
              <a
                key={contact.id}
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                title={contact.description}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-600/50 text-slate-800 hover:text-teal-900 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                {contact.phone ? (
                  <Phone className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                ) : (
                  <ExternalLink className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                )}
                <span className="tabular-nums">{contact.shortLabel}</span>
              </a>
            );
          })}
        </div>

        {disclaimer && (
          <p className="mt-4 pt-3.5 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
            {disclaimer}
          </p>
        )}
      </section>
    </div>
  );
};
