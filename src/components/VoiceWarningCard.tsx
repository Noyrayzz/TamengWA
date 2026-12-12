import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';

interface VoiceWarningCardProps {
  summaryText: string;
}

const TTS_TIMEOUT_MS = 6500;

export const VoiceWarningCard: React.FC<VoiceWarningCardProps> = ({ summaryText }) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [engineLabel, setEngineLabel] = useState<string>('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cachedAudioRef = useRef<{ text: string; dataUrl: string } | null>(null);

  // Pre-warm browser Web Speech API voices so id-ID voice is ready when needed
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.getVoices();
    const onVoices = () => {
      window.speechSynthesis.getVoices();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoices);
    };
  }, []);

  const stopPlayback = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
  };

  useEffect(() => {
    stopPlayback();
    setEngineLabel('');
    return () => {
      stopPlayback();
    };
  }, [summaryText]);

  const speakWithWebSpeechFallback = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setEngineLabel('Browser ini tidak mendukung pemutar suara otomatis.');
      setStatus('idle');
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(summaryText);
      utterance.lang = 'id-ID';
      utterance.rate = 0.9;
      utterance.pitch = 1;

      const voices = window.speechSynthesis.getVoices();
      const idVoice =
        voices.find((v) => v.lang.toLowerCase() === 'id-id') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('id'));
      if (idVoice) {
        utterance.voice = idVoice;
      }

      utterance.onstart = () => setStatus('playing');
      utterance.onend = () => setStatus('idle');
      utterance.onerror = () => setStatus('idle');

      setEngineLabel('Diputar dengan Suara Perangkat (id-ID · kecepatan 0.9x)');
      setStatus('playing');
      window.speechSynthesis.speak(utterance);
    } catch {
      setEngineLabel('Gagal memutar suara di perangkat ini.');
      setStatus('idle');
    }
  };

  const playWavDataUrl = (dataUrl: string) => {
    try {
      const audio = new Audio(dataUrl);
      audioRef.current = audio;
      audio.onended = () => setStatus('idle');
      audio.onerror = () => {
        audioRef.current = null;
        speakWithWebSpeechFallback();
      };
      setEngineLabel('Diputar dengan Suara Gemini (Bahasa Indonesia)');
      setStatus('playing');
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          audioRef.current = null;
          speakWithWebSpeechFallback();
        });
      }
    } catch {
      speakWithWebSpeechFallback();
    }
  };

  const handlePlayToggle = async () => {
    if (status === 'playing' || status === 'loading') {
      stopPlayback();
      return;
    }

    if (cachedAudioRef.current && cachedAudioRef.current.text === summaryText) {
      playWavDataUrl(cachedAudioRef.current.dataUrl);
      return;
    }

    setStatus('loading');
    setEngineLabel('Menyiapkan suara ramah lansia...');

    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), TTS_TIMEOUT_MS);

    try {
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: summaryText }),
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);
      abortRef.current = null;

      if (!resp.ok) {
        throw new Error('TTS unavailable');
      }

      const data = (await resp.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) {
        throw new Error('Empty audio payload');
      }

      const dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      cachedAudioRef.current = { text: summaryText, dataUrl };
      playWavDataUrl(dataUrl);
    } catch {
      window.clearTimeout(timeoutId);
      abortRef.current = null;
      speakWithWebSpeechFallback();
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900">Peringatan Suara untuk Orang Tua (15 dtk)</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Huruf besar &amp; suara pelan agar Bapak/Ibu langsung paham intinya
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handlePlayToggle()}
          className={`min-h-[46px] w-full sm:w-auto px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            status === 'playing'
              ? 'bg-slate-900 text-white hover:bg-slate-800'
              : 'bg-teal-700 text-white hover:bg-teal-800'
          }`}
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Menyiapkan Suara...</span>
            </>
          ) : status === 'playing' ? (
            <>
              <Square className="w-4 h-4 fill-current shrink-0" />
              <span>Hentikan Suara</span>
            </>
          ) : (
            <>
              <Volume2 className="w-5 h-5 shrink-0" />
              <span>Putar Peringatan Suara (15 dtk)</span>
            </>
          )}
        </button>
      </div>

      <p className="text-lg sm:text-xl leading-relaxed font-medium text-slate-900 bg-slate-50 border border-slate-200/80 rounded-xl p-4 sm:p-5 break-words">
        “{summaryText}”
      </p>

      {engineLabel && <p className="mt-2.5 text-xs text-slate-500">{engineLabel}</p>}
    </div>
  );
};
