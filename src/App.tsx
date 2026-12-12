import React, { useEffect, useRef, useState } from 'react';
import { Code2, FileAudio, Loader2, Lock, MessageSquareText, Shield } from 'lucide-react';
import type { AnalyzeApiResponse, InputMode, ScanHistoryItem, TamengAnalysisResult } from './types';
import { generatePresetImage, type SamplePreset } from './utils/samplePresets';
import { createThumbnailDataUrl } from './utils/media';
import { clearScanHistory, deleteScanFromHistory, loadScanHistory, saveScanToHistory } from './utils/history';
import { InputPanel, type ScanRequestPayload } from './components/InputPanel';
import { InteractiveImageOverlay } from './components/InteractiveImageOverlay';
import { RiskHeroCard } from './components/RiskHeroCard';
import { VoiceWarningCard } from './components/VoiceWarningCard';
import { RedFlagsList } from './components/RedFlagsList';
import { WaReplyBox } from './components/WaReplyBox';
import { IascReportAndContacts } from './components/IascReportAndContacts';
import { EmergencyRescueModal } from './components/EmergencyRescueModal';
import { HowAiWorksModal } from './components/HowAiWorksModal';
import { HistorySection } from './components/HistorySection';

interface ActiveScanView {
  id: string;
  mode: InputMode;
  label: string;
  previewImageUrl?: string;
  previewText?: string;
  audioObjectUrl?: string;
  result: TamengAnalysisResult | null;
  model: string | null;
  analyzedAt: string | null;
}

export default function App() {
  const [activeScan, setActiveScan] = useState<ActiveScanView | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Bidirectional highlight state between SVG bounding boxes & numbered Red Flag cards
  const [selectedFlagId, setSelectedFlagId] = useState<string | null>(null);
  const [hoveredFlagId, setHoveredFlagId] = useState<string | null>(null);
  const [flagScrollTrigger, setFlagScrollTrigger] = useState(0);
  const [showBoxes, setShowBoxes] = useState(true);

  // Modals & rescue checklist state
  const [isRescueOpen, setIsRescueOpen] = useState(false);
  const [isHowAiOpen, setIsHowAiOpen] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  // Local scan history
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);

  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const inputSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHistory(loadScanHistory());
  }, []);

  const activeFlagId = hoveredFlagId || selectedFlagId;

  const executeAnalysis = async (payload: ScanRequestPayload) => {
    const scanId = `scan-${Date.now()}`;
    setErrorMessage(null);
    setIsAnalyzing(true);
    setSelectedFlagId(null);
    setHoveredFlagId(null);
    setShowBoxes(true);
    setCheckedSteps({});

    // Immediately show preview in workspace while Gemini runs
    setActiveScan({
      id: scanId,
      mode: payload.mode,
      label: payload.label,
      previewImageUrl: payload.previewImageUrl,
      previewText: payload.text,
      audioObjectUrl: payload.audioObjectUrl,
      result: null,
      model: null,
      analyzedAt: null,
    });

    // Smooth scroll to workspace on mobile & desktop so user sees preview + live scan progress
    window.setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: payload.mode,
          mimeType: payload.mimeType,
          dataBase64: payload.dataBase64,
          text: payload.text,
          contextHint: payload.contextHint,
        }),
      });

      const data = (await response.json()) as AnalyzeApiResponse & { error?: string };
      if (!response.ok || !data.result) {
        throw new Error(data.error || 'Pemeriksaan gagal diproses oleh server. Silakan coba lagi.');
      }

      setActiveScan({
        id: scanId,
        mode: payload.mode,
        label: payload.label,
        previewImageUrl: payload.previewImageUrl,
        previewText: payload.text,
        audioObjectUrl: payload.audioObjectUrl,
        result: data.result,
        model: data.model,
        analyzedAt: data.analyzedAt,
      });

      if (data.result.redFlags.length > 0) {
        setSelectedFlagId(data.result.redFlags[0].id);
      }

      // Save compact entry to localStorage history
      const thumb = payload.previewImageUrl
        ? await createThumbnailDataUrl(payload.previewImageUrl, 480)
        : undefined;

      const historyItem: ScanHistoryItem = {
        id: scanId,
        createdAt: data.analyzedAt || new Date().toISOString(),
        mode: payload.mode,
        label: payload.label,
        previewImage: thumb,
        previewText: payload.text ? payload.text.slice(0, 600) : undefined,
        audioDurationSec: payload.audioDurationSec,
        result: data.result,
        model: data.model,
      };
      setHistory(saveScanToHistory(historyItem));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal terhubung ke layanan pemeriksaan. Coba beberapa saat lagi.';
      setErrorMessage(message);
      setActiveScan(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunPreset = (preset: SamplePreset) => {
    const generated = generatePresetImage(preset.id);
    void executeAnalysis({
      mode: 'image',
      label: preset.title,
      mimeType: generated.mimeType,
      dataBase64: generated.base64,
      previewImageUrl: generated.dataUrl,
      contextHint: preset.contextHint,
    });
  };

  const handleSelectHistory = (item: ScanHistoryItem) => {
    setErrorMessage(null);
    setIsAnalyzing(false);
    setCheckedSteps({});
    setShowBoxes(true);
    setActiveScan({
      id: item.id,
      mode: item.mode,
      label: item.label,
      previewImageUrl: item.previewImage,
      previewText: item.previewText,
      result: item.result,
      model: item.model,
      analyzedAt: item.createdAt,
    });
    setSelectedFlagId(item.result.redFlags[0]?.id || null);
    window.setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleDeleteHistory = (id: string) => {
    const next = deleteScanFromHistory(id);
    setHistory(next);
    if (activeScan?.id === id) {
      setActiveScan(null);
    }
  };

  const handleClearHistory = () => {
    clearScanHistory();
    setHistory([]);
  };

  const handleNewScan = () => {
    inputSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleToggleChecklistStep = (stepId: string) => {
    setCheckedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 overflow-x-hidden">
      {/* Top Privacy Strip (Non-sticky to preserve mobile viewport space) */}
      <div className="bg-amber-50 border-b border-amber-200/90 text-amber-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-center">
          <Lock className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
          <span>Jangan unggah OTP, PIN, atau foto KTP asli.</span>
        </div>
      </div>

      {/* 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#periksa"
            className="text-lg sm:text-xl font-extrabold tracking-tight text-teal-800 whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <Shield className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
            <span>TamengWA</span>
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#periksa" className="hover:text-teal-800 transition-colors whitespace-nowrap shrink-0">
              Periksa
            </a>
            <a href="#riwayat" className="hover:text-teal-800 transition-colors whitespace-nowrap shrink-0">
              Riwayat
            </a>
            <a href="#kontak-resmi" className="hover:text-teal-800 transition-colors whitespace-nowrap shrink-0">
              Kontak Resmi
            </a>
            <button
              type="button"
              onClick={() => setIsHowAiOpen(true)}
              className="hover:text-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cara Kerja AI
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsRescueOpen(true)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Bantuan Darurat
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-8">
        {/* Compact Civic-Safety Hero Header */}
        <section id="periksa" ref={inputSectionRef} className="space-y-6">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold text-teal-800">
              Perisai Grup WA Keluarga &amp; RT/RW · Gratis Tanpa Login
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Cek cepat pesan, file .APK, stiker QRIS, dan voice note mencurigakan sebelum orang tua terlanjur klik.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Unggah tangkapan layar WhatsApp, foto papan QRIS, poster bansos, rekaman suara, atau tempel teks pesan. Dapatkan penanda bahaya visual, ringkasan suara ramah lansia, dan balasan grup WA yang santun.
            </p>
          </div>

          <InputPanel
            isAnalyzing={isAnalyzing}
            onRunPreset={handleRunPreset}
            onSubmitScan={(payload) => void executeAnalysis(payload)}
            errorMessage={errorMessage}
            onDismissError={() => setErrorMessage(null)}
          />
        </section>

        {/* Interactive Output Workspace */}
        {activeScan && (
          <section
            ref={workspaceRef}
            aria-label="Hasil pemeriksaan TamengWA"
            className="pt-2 scroll-mt-20 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Hasil Pemeriksaan: {activeScan.label}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isAnalyzing
                    ? 'Menganalisis pola penipuan, manipulasi psikologis, dan area visual mencurigakan...'
                    : `Selesai diperiksa · Mode ${
                        activeScan.mode === 'image'
                          ? 'Gambar / Screenshot'
                          : activeScan.mode === 'audio'
                          ? 'Audio / Voice Note'
                          : 'Teks Pesan WA'
                      }`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsHowAiOpen(true)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Code2 className="w-4 h-4 text-teal-700" />
                <span>Cara Kerja AI (JSON)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT COLUMN: Scanned Media + Interactive SVG box_2d Overlay */}
              <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
                {activeScan.mode === 'image' && activeScan.previewImageUrl && (
                  <InteractiveImageOverlay
                    imageUrl={activeScan.previewImageUrl}
                    altText={`Pratinjau pemeriksaan ${activeScan.label}`}
                    redFlags={activeScan.result?.redFlags || []}
                    activeFlagId={activeFlagId}
                    onSelectFlag={(id) => {
                      setSelectedFlagId(id);
                      setFlagScrollTrigger((n) => n + 1);
                    }}
                    onHoverFlag={(id) => setHoveredFlagId(id)}
                    showBoxes={showBoxes}
                    onToggleBoxes={() => setShowBoxes((prev) => !prev)}
                  />
                )}

                {activeScan.mode === 'audio' && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-700/10 text-teal-800 flex items-center justify-center shrink-0">
                        <FileAudio className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 truncate">{activeScan.label}</h3>
                        <p className="text-xs text-slate-500">Rekaman Voice Note yang Diperiksa</p>
                      </div>
                    </div>

                    {activeScan.audioObjectUrl && (
                      <audio controls src={activeScan.audioObjectUrl} className="w-full h-10" />
                    )}

                    {activeScan.result?.audioTranscript && (
                      <div className="pt-3 border-t border-slate-100">
                        <p className="text-xs font-bold text-slate-700 mb-1.5">Transkrip Ringkas Suara:</p>
                        <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
                          “{activeScan.result.audioTranscript}”
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeScan.mode === 'text' && activeScan.previewText && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-teal-700/10 text-teal-800 flex items-center justify-center shrink-0">
                        <MessageSquareText className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Teks Pesan WhatsApp</h3>
                        <p className="text-xs text-slate-500">Salinan pesan yang diperiksa</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-4 whitespace-pre-wrap leading-relaxed">
                      {activeScan.previewText}
                    </p>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN: Analysis Results & Interactive Action Cards */}
              <div className="lg:col-span-7 space-y-5">
                {isAnalyzing || !activeScan.result ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
                    <div className="flex items-center gap-3.5">
                      <Loader2 className="w-6 h-6 text-teal-700 animate-spin shrink-0" />
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          TamengWA sedang memeriksa konten ini...
                        </h3>
                        <p className="text-sm text-slate-600 mt-0.5">
                          Mendeteksi indikasi file .apk, QRIS palsu, tautan phishing, tekanan waktu, dan menyusun balasan santun untuk grup WA.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="h-24 rounded-xl bg-slate-100 animate-pulse" />
                      <div className="h-20 rounded-xl bg-slate-100 animate-pulse" />
                      <div className="h-32 rounded-xl bg-slate-100 animate-pulse" />
                    </div>
                  </div>
                ) : (
                  <>
                    <RiskHeroCard
                      result={activeScan.result}
                      onOpenEmergency={() => setIsRescueOpen(true)}
                      onNewScan={handleNewScan}
                    />

                    <VoiceWarningCard summaryText={activeScan.result.summaryForElderly} />

                    <RedFlagsList
                      redFlags={activeScan.result.redFlags}
                      activeFlagId={activeFlagId}
                      scrollTrigger={flagScrollTrigger}
                      onSelectFlag={(id) => setSelectedFlagId(id)}
                      onHoverFlag={(id) => setHoveredFlagId(id)}
                      hasImageOverlay={
                        activeScan.mode === 'image' &&
                        activeScan.result.redFlags.some((f) => Boolean(f.box_2d))
                      }
                    />

                    <WaReplyBox replies={activeScan.result.waReplies} />

                    <IascReportAndContacts
                      iascReportDraft={activeScan.result.iascReportDraft}
                      disclaimer={activeScan.result.disclaimer}
                    />
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Show Verified Contacts Directory directly when no active scan is open */}
        {!activeScan && <IascReportAndContacts />}

        {/* Local Scan History Section */}
        <HistorySection
          items={history}
          activeHistoryId={activeScan?.id || null}
          onSelectItem={handleSelectHistory}
          onDeleteItem={handleDeleteHistory}
          onClearAll={handleClearHistory}
        />
      </main>

      {/* Clean Civic Footer */}
      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p className="leading-relaxed">
            <strong className="font-semibold text-slate-800">TamengWA</strong> — Bantu lindungi keluarga &amp; lansia dari penipuan digital. Hasil AI bersifat pendampingan awal, bukan jaminan mutlak 100%.
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setIsHowAiOpen(true)}
              className="font-semibold text-teal-800 hover:underline cursor-pointer whitespace-nowrap"
            >
              Cara Kerja AI
            </button>
            <button
              type="button"
              onClick={() => setIsRescueOpen(true)}
              className="font-semibold text-red-700 hover:underline cursor-pointer whitespace-nowrap"
            >
              Panduan Darurat
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Checkable Rescue Checklist Modal */}
      <EmergencyRescueModal
        isOpen={isRescueOpen}
        onClose={() => setIsRescueOpen(false)}
        steps={activeScan?.result?.emergencyChecklist || []}
        checkedIds={checkedSteps}
        onToggleStep={handleToggleChecklistStep}
        onResetChecks={() => setCheckedSteps({})}
      />

      {/* Live Structured JSON Transparency Modal */}
      <HowAiWorksModal
        isOpen={isHowAiOpen}
        onClose={() => setIsHowAiOpen(false)}
        liveResult={activeScan?.result || null}
        modelName={activeScan?.model || null}
        analyzedAt={activeScan?.analyzedAt || null}
      />
    </div>
  );
}
