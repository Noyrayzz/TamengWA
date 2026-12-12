import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  FileAudio,
  Image as ImageIcon,
  Loader2,
  MessageSquareText,
  Mic,
  Search,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import type { InputMode } from '../types';
import { generatePresetImage, SAMPLE_PRESETS, type SamplePreset } from '../utils/samplePresets';
import { blobToBase64, compressImageFile } from '../utils/media';

export interface ScanRequestPayload {
  mode: InputMode;
  label: string;
  mimeType?: string;
  dataBase64?: string;
  previewImageUrl?: string;
  text?: string;
  audioObjectUrl?: string;
  audioDurationSec?: number;
  contextHint?: string;
}

interface InputPanelProps {
  isAnalyzing: boolean;
  onRunPreset: (preset: SamplePreset) => void;
  onSubmitScan: (payload: ScanRequestPayload) => void;
  errorMessage: string | null;
  onDismissError: () => void;
}

const SAMPLE_TEXT_SCAM =
  'Selamat pagi Pak/Bu, saya dari kurir paket. Ada kiriman dokumen penting atas nama Bapak/Ibu yang gagal antar karena alamat kurang lengkap. Mohon cek foto resi pada file Cek_Resi_Paket_Resmi.apk atau klik bit.ly/resi-kurir-hari-ini dan masukkan kode verifikasi SMS agar paket tidak dikembalikan hari ini.';

export const InputPanel: React.FC<InputPanelProps> = ({
  isAnalyzing,
  onRunPreset,
  onSubmitScan,
  errorMessage,
  onDismissError,
}) => {
  const [activeTab, setActiveTab] = useState<InputMode>('image');
  const [dragOver, setDragOver] = useState(false);

  // Image state
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [imageFileName, setImageFileName] = useState<string>('');
  const [imageMeta, setImageMeta] = useState<string>('');
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Audio state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioObjectUrl, setAudioObjectUrl] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [audioMime, setAudioMime] = useState<string>('audio/webm');
  const [audioLabel, setAudioLabel] = useState<string>('');
  const [audioError, setAudioError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  // Text state
  const [waText, setWaText] = useState('');

  // Client-side generated preset thumbnails (zero real PII)
  const [presetThumbs, setPresetThumbs] = useState<Record<string, string>>({});

  useEffect(() => {
    const thumbs: Record<string, string> = {};
    for (const preset of SAMPLE_PRESETS) {
      thumbs[preset.id] = generatePresetImage(preset.id).dataUrl;
    }
    setPresetThumbs(thumbs);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl);
    };
  }, [audioObjectUrl]);

  const handleImageFile = async (file: File) => {
    onDismissError();
    if (!file.type.startsWith('image/')) {
      setAudioError(null);
      return;
    }
    try {
      const processed = await compressImageFile(file);
      setImagePreview(processed.dataUrl);
      setImageBase64(processed.base64);
      setImageMime(processed.mimeType);
      setImageFileName(file.name);
      setImageMeta(`${processed.width} × ${processed.height} px · JPEG terkompresi`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleImageDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleImageFile(file);
  };

  const startRecording = async () => {
    setAudioError(null);
    onDismissError();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setAudioError('Browser Anda tidak mendukung perekaman mikrofon. Silakan unggah file audio.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const supportedType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const recorder = supportedType ? new MediaRecorder(stream, { mimeType: supportedType }) : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const mime = recorder.mimeType || 'audio/webm';
        const cleanMime = mime.split(';')[0] || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: cleanMime });
        if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl);
        const url = URL.createObjectURL(blob);
        const b64 = await blobToBase64(blob);
        setAudioObjectUrl(url);
        setAudioBase64(b64);
        setAudioMime(cleanMime);
        setAudioLabel(`Rekaman Voice Note (${recordingSeconds || 1} dtk)`);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      setAudioError('Izin mikrofon ditolak atau tidak tersedia. Anda tetap dapat mengunggah file audio.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleAudioFileUpload = async (file: File) => {
    setAudioError(null);
    onDismissError();
    if (!file.type.startsWith('audio/')) {
      setAudioError('Pilih file audio seperti MP3, WAV, M4A, OGG, atau WebM.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAudioError('Ukuran file audio maksimal 10 MB.');
      return;
    }
    if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl);
    const url = URL.createObjectURL(file);
    const b64 = await blobToBase64(file);
    setAudioObjectUrl(url);
    setAudioBase64(b64);
    setAudioMime(file.type || 'audio/mpeg');
    setAudioLabel(file.name);
  };

  const handleAnalyzeImage = () => {
    if (!imageBase64 || !imagePreview) return;
    onSubmitScan({
      mode: 'image',
      label: imageFileName || 'Screenshot WhatsApp',
      mimeType: imageMime,
      dataBase64: imageBase64,
      previewImageUrl: imagePreview,
    });
  };

  const handleAnalyzeAudio = () => {
    if (!audioBase64) return;
    onSubmitScan({
      mode: 'audio',
      label: audioLabel || 'Voice Note WhatsApp',
      mimeType: audioMime,
      dataBase64: audioBase64,
      audioObjectUrl: audioObjectUrl || undefined,
      audioDurationSec: recordingSeconds || undefined,
    });
  };

  const handleAnalyzeText = () => {
    const trimmed = waText.trim();
    if (!trimmed) return;
    onSubmitScan({
      mode: 'text',
      label: trimmed.slice(0, 52) + (trimmed.length > 52 ? '…' : ''),
      text: trimmed,
    });
  };

  return (
    <section aria-label="Pemeriksaan konten mencurigakan" className="space-y-6">
      {/* 1-Click Synthetic Sample Presets Bar right above Upload Zone */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-3.5">
          <h2 className="text-base font-bold text-slate-900">Coba Contoh Nyata (1-Klik)</h2>
          <p className="text-xs text-slate-500">
            Simulasi sintetis tanpa data pribadi asli · Langsung dianalisis Gemini
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {SAMPLE_PRESETS.map((preset, idx) => (
            <button
              key={preset.id}
              type="button"
              disabled={isAnalyzing}
              onClick={() => onRunPreset(preset)}
              className="group text-left min-h-[44px] p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-teal-50/60 hover:border-teal-600/50 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-teal-700 flex items-start gap-3 cursor-pointer"
            >
              {presetThumbs[preset.id] ? (
                <img
                  src={presetThumbs[preset.id]}
                  alt={`Pratinjau ${preset.title}`}
                  referrerPolicy="no-referrer"
                  className="w-14 h-[72px] rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                />
              ) : (
                <div className="w-14 h-[72px] rounded-lg border border-slate-200 bg-slate-100 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-[11px] font-semibold text-teal-800 truncate">
                    Contoh {idx + 1} · {preset.shortTag}
                  </span>
                  <span className="text-xs font-semibold text-teal-700 group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
                    Cek →
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900 mb-0.5 truncate">{preset.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{preset.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Multimodal Scanner Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6">
        {/* Segmented Mode Tabs */}
        <div
          role="tablist"
          aria-label="Pilih cara pemeriksaan"
          className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1.5 bg-slate-100 rounded-xl mb-5"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'image'}
            onClick={() => {
              setActiveTab('image');
              onDismissError();
            }}
            className={`min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'image'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ImageIcon className="w-4 h-4 shrink-0" />
            <span>Foto / Screenshot</span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'audio'}
            onClick={() => {
              setActiveTab('audio');
              onDismissError();
            }}
            className={`min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'audio'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Mic className="w-4 h-4 shrink-0" />
            <span>Audio / Voice Note</span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'text'}
            onClick={() => {
              setActiveTab('text');
              onDismissError();
            }}
            className={`min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'text'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquareText className="w-4 h-4 shrink-0" />
            <span>Tempel Teks WA</span>
          </button>
        </div>

        {/* Error Alert */}
        {(errorMessage || audioError) && (
          <div
            role="alert"
            className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm flex items-start justify-between gap-3"
          >
            <p className="leading-relaxed">{errorMessage || audioError}</p>
            <button
              type="button"
              onClick={() => {
                onDismissError();
                setAudioError(null);
              }}
              className="text-xs font-semibold text-red-800 hover:underline whitespace-nowrap shrink-0 px-2 py-1"
            >
              Tutup
            </button>
          </div>
        )}

        {/* TAB 1: IMAGE / SCREENSHOT */}
        {activeTab === 'image' && (
          <div className="space-y-4">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImageFile(file);
                e.target.value = '';
              }}
            />

            {!imagePreview ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleImageDrop}
                onClick={() => imageInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    imageInputRef.current?.click();
                  }
                }}
                className={`cursor-pointer rounded-xl border-2 border-dashed p-8 sm:p-10 text-center transition-colors ${
                  dragOver
                    ? 'border-teal-700 bg-teal-50/70'
                    : 'border-slate-300 bg-slate-50/60 hover:border-teal-700/60 hover:bg-slate-50'
                }`}
              >
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-teal-700/10 text-teal-800 flex items-center justify-center">
                  <Camera className="w-6 h-6" />
                </div>
                <p className="text-base font-bold text-slate-900 mb-1">
                  Unggah Screenshot WA, Foto QRIS, atau Poster
                </p>
                <p className="text-sm text-slate-600 max-w-md mx-auto mb-4">
                  Seret gambar ke sini atau tekan untuk memilih dari galeri. Gambar otomatis diperkecil di perangkat Anda (&lt;1280px) agar hemat kuota.
                </p>
                <span className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors">
                  <Upload className="w-4 h-4" />
                  Pilih Gambar dari Perangkat
                </span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 items-start bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <img
                    src={imagePreview}
                    alt="Pratinjau gambar yang akan diperiksa"
                    referrerPolicy="no-referrer"
                    className="w-full sm:w-44 h-44 object-contain bg-white rounded-lg border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-2">
                    <p className="text-sm font-bold text-slate-900 truncate">{imageFileName || 'Gambar siap diperiksa'}</p>
                    <p className="text-xs text-slate-500">{imageMeta}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Pastikan tidak ada foto KTP asli, kode OTP, atau PIN yang terlihat sebelum melanjutkan.
                    </p>
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      <button
                        type="button"
                        disabled={isAnalyzing}
                        onClick={handleAnalyzeImage}
                        className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 disabled:opacity-60 inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                      >
                        {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                        {isAnalyzing ? 'Sedang Memeriksa...' : 'Periksa Gambar Ini'}
                      </button>
                      <button
                        type="button"
                        disabled={isAnalyzing}
                        onClick={() => imageInputRef.current?.click()}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        Ganti Gambar
                      </button>
                      <button
                        type="button"
                        disabled={isAnalyzing}
                        onClick={() => {
                          setImagePreview(null);
                          setImageBase64(null);
                          setImageFileName('');
                        }}
                        aria-label="Hapus gambar"
                        className="min-h-[44px] px-3 py-2.5 rounded-xl text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors inline-flex items-center gap-1.5 text-sm font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AUDIO / VOICE NOTE */}
        {activeTab === 'audio' && (
          <div className="space-y-4">
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleAudioFileUpload(file);
                e.target.value = '';
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Record Live Voice Note */}
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">Rekam Langsung dari Mikrofon</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Putar voice note atau telepon mencurigakan dengan speaker ponsel lain, lalu rekam di sini untuk diperiksa.
                  </p>
                </div>

                {!isRecording ? (
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => void startRecording()}
                    className="min-h-[46px] w-full px-4 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Mic className="w-4 h-4" />
                    Mulai Rekam Suara
                  </button>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      <span>Sedang merekam...</span>
                      <span className="font-mono tabular-nums">
                        {String(Math.floor(recordingSeconds / 60)).padStart(2, '0')}:
                        {String(recordingSeconds % 60).padStart(2, '0')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="min-h-[46px] w-full px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Square className="w-4 h-4 fill-current" />
                      Selesai Merekam
                    </button>
                  </div>
                )}
              </div>

              {/* Upload Existing Audio File */}
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">Unggah File Voice Note</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Mendukung file audio WhatsApp (OGG/Opus, MP3, M4A, WAV, WebM) hingga ukuran 10 MB.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isAnalyzing || isRecording}
                  onClick={() => audioInputRef.current?.click()}
                  className="min-h-[46px] w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-100 disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <FileAudio className="w-4 h-4" />
                  Pilih File Audio
                </button>
              </div>
            </div>

            {audioObjectUrl && (
              <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900 truncate">{audioLabel}</p>
                  <button
                    type="button"
                    onClick={() => {
                      if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl);
                      setAudioObjectUrl(null);
                      setAudioBase64(null);
                      setAudioLabel('');
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-red-700 px-2 py-1"
                  >
                    Hapus
                  </button>
                </div>
                <audio controls src={audioObjectUrl} className="w-full h-10" />
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={handleAnalyzeAudio}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 disabled:opacity-60 inline-flex items-center gap-2 transition-colors"
                >
                  {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  {isAnalyzing ? 'Mendengarkan & Menganalisis...' : 'Periksa Voice Note Ini'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PASTE WA TEXT */}
        {activeTab === 'text' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="wa-message-input" className="text-sm font-bold text-slate-900">
                Tempel Pesan WhatsApp yang Mencurigakan
              </label>
              <button
                type="button"
                onClick={() => setWaText(SAMPLE_TEXT_SCAM)}
                className="text-xs font-semibold text-teal-700 hover:text-teal-900 hover:underline whitespace-nowrap shrink-0"
              >
                Isi contoh pesan kurir .apk
              </button>
            </div>
            <textarea
              id="wa-message-input"
              rows={5}
              value={waText}
              onChange={(e) => setWaText(e.target.value)}
              placeholder="Contoh: 'Halo Bu, saya petugas bank... segera klik tautan ini sebelum rekening terblokir hari ini jam 23.59...'"
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-4 text-base text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 outline-none resize-y leading-relaxed"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Hapus nama lengkap, nomor rekening pribadi, atau OTP sebelum menempel pesan.
              </p>
              <div className="flex items-center gap-2">
                {waText && (
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => setWaText('')}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
                  >
                    Bersihkan
                  </button>
                )}
                <button
                  type="button"
                  disabled={isAnalyzing || !waText.trim()}
                  onClick={handleAnalyzeText}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 disabled:opacity-50 inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  {isAnalyzing ? 'Sedang Memeriksa...' : 'Periksa Pesan Teks'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
