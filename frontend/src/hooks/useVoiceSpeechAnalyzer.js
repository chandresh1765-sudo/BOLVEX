import { useEffect, useRef, useState } from 'react';
import { mergeTranscript } from '../utils/sentenceMatch';

const FILLER_REGEX =
  /\b(um+|uh+|er+|ah+|like|basically|actually|literally|you know|matlab|arre|yaar|toh)\b/gi;

function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function getSpeechLang(language) {
  if (language === 'Hindi') return 'hi-IN';
  if (language === 'Hinglish') return 'en-IN';
  return 'en-IN';
}

/**
 * Real-time client-side voice & speech analysis.
 * Uses Web Audio API (RMS level + speech/pause activity) and optional Web Speech API
 * (live transcript, WPM, filler word count). Audio is never recorded or uploaded.
 */
export function useVoiceSpeechAnalyzer({
  enabled,
  stream,
  micEnabled,
  active, // session running (not paused / not ended)
  language,
  sentenceKey = 0, // resets the current-sentence transcript when it changes
}) {
  const [metrics, setMetrics] = useState({
    level: 0, // 0..100
    isSpeaking: false,
    speakingSeconds: 0,
    pauseCount: 0,
    wordCount: 0,
    wpm: 0,
    fillerCount: 0,
    transcriptSnippet: '',
    liveTranscript: '',
    speechApiSupported: Boolean(getSpeechRecognitionConstructor()),
    statusLabel: 'Waiting for mic',
  });

  const speakingMsRef = useRef(0);
  const pauseCountRef = useRef(0);
  const wasSpeakingRef = useRef(false);
  const silenceStartRef = useRef(null);
  const lastSampleRef = useRef(Date.now());
  const finalWordsRef = useRef(0);
  const finalFillersRef = useRef(0);
  const lastTranscriptRef = useRef('');
  const sentenceFinalRef = useRef('');
  const sentenceInterimRef = useRef('');

  // Reset counters when a brand-new session starts (stream transitions from null)
  useEffect(() => {
    if (!stream) {
      speakingMsRef.current = 0;
      pauseCountRef.current = 0;
      wasSpeakingRef.current = false;
      silenceStartRef.current = null;
      finalWordsRef.current = 0;
      finalFillersRef.current = 0;
      lastTranscriptRef.current = '';
      sentenceFinalRef.current = '';
      sentenceInterimRef.current = '';
      setMetrics({
        level: 0,
        isSpeaking: false,
        speakingSeconds: 0,
        pauseCount: 0,
        wordCount: 0,
        wpm: 0,
        fillerCount: 0,
        transcriptSnippet: '',
        liveTranscript: '',
        speechApiSupported: Boolean(getSpeechRecognitionConstructor()),
        statusLabel: 'Waiting for mic',
      });
    }
  }, [stream]);

  // Clear the transcript buffer whenever the displayed sentence changes
  useEffect(() => {
    sentenceFinalRef.current = '';
    sentenceInterimRef.current = '';
    setMetrics((prev) => (prev.liveTranscript ? { ...prev, liveTranscript: '' } : prev));
  }, [sentenceKey]);

  // Web Audio API RMS volume & speaking/pause detection
  useEffect(() => {
    if (!enabled || !stream || !micEnabled || !active) {
      setMetrics((prev) => ({
        ...prev,
        level: 0,
        isSpeaking: false,
        statusLabel: !enabled
          ? 'Disabled'
          : !stream
            ? 'Waiting for mic'
            : !micEnabled
              ? 'Microphone muted'
              : 'Paused',
      }));
      return undefined;
    }

    const audioTracks = stream.getAudioTracks();
    if (audioTracks.length === 0) {
      setMetrics((prev) => ({
        ...prev,
        level: 0,
        isSpeaking: false,
        statusLabel: 'No microphone',
      }));
      return undefined;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return undefined;

    const audioCtx = new AudioCtx();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.6;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    lastSampleRef.current = Date.now();

    const interval = setInterval(() => {
      analyser.getByteTimeDomainData(dataArray);
      let sumSquares = 0;
      for (let i = 0; i < dataArray.length; i += 1) {
        const normalized = (dataArray[i] - 128) / 128;
        sumSquares += normalized * normalized;
      }
      const rms = Math.sqrt(sumSquares / dataArray.length);
      const level = Math.min(100, Math.round(rms * 340));
      const speaking = level >= 12;

      const now = Date.now();
      const deltaMs = Math.min(250, now - lastSampleRef.current);
      lastSampleRef.current = now;

      if (speaking) {
        speakingMsRef.current += deltaMs;
        if (!wasSpeakingRef.current && silenceStartRef.current) {
          const silenceDuration = now - silenceStartRef.current;
          if (silenceDuration >= 1100) {
            pauseCountRef.current += 1;
          }
        }
        silenceStartRef.current = null;
        wasSpeakingRef.current = true;
      } else {
        if (wasSpeakingRef.current) {
          silenceStartRef.current = now;
        }
        wasSpeakingRef.current = false;
      }

      const speakingSeconds = speakingMsRef.current / 1000;
      const words = finalWordsRef.current;
      const wpm =
        speakingSeconds >= 4 ? Math.round((words / speakingSeconds) * 60) : 0;

      let statusLabel = 'Listening...';
      if (speaking) {
        if (wpm >= 170) statusLabel = 'Speaking quickly';
        else if (wpm > 0 && wpm < 95) statusLabel = 'Slow pace';
        else statusLabel = 'Clear speech detected';
      } else if (
        silenceStartRef.current &&
        now - silenceStartRef.current > 2400
      ) {
        statusLabel = 'Long pause detected';
      }

      setMetrics((prev) => ({
        ...prev,
        level,
        isSpeaking: speaking,
        speakingSeconds: Math.round(speakingSeconds),
        pauseCount: pauseCountRef.current,
        wordCount: words,
        wpm,
        fillerCount: finalFillersRef.current,
        transcriptSnippet: lastTranscriptRef.current,
        statusLabel,
      }));
    }, 120);

    return () => {
      clearInterval(interval);
      try {
        source.disconnect();
        audioCtx.close().catch(() => {});
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [enabled, stream, micEnabled, active]);

  // Optional Web Speech API (Chrome / Edge / Safari) for live WPM & filler words
  useEffect(() => {
    const Recognition = getSpeechRecognitionConstructor();
    if (!enabled || !stream || !micEnabled || !active || !Recognition) {
      return undefined;
    }

    let stoppedByCleanup = false;
    let recognition = null;

    try {
      recognition = new Recognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = getSpeechLang(language);

      recognition.onresult = (event) => {
        let interimText = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript || '';
          if (result.isFinal) {
            const words = text.trim().split(/\s+/).filter(Boolean);
            finalWordsRef.current += words.length;
            const fillers = text.match(FILLER_REGEX);
            if (fillers) {
              finalFillersRef.current += fillers.length;
            }
            lastTranscriptRef.current = text.trim().slice(-90);
            sentenceFinalRef.current = mergeTranscript(sentenceFinalRef.current, text);
            sentenceInterimRef.current = '';
          } else {
            interimText += ` ${text}`;
          }
        }
        const interim = interimText.trim();
        if (interim) {
          lastTranscriptRef.current = interim.slice(-90);
          sentenceInterimRef.current = mergeTranscript(sentenceFinalRef.current, interim);
        } else {
          sentenceInterimRef.current = '';
        }
        setMetrics((prev) => ({
          ...prev,
          liveTranscript: sentenceInterimRef.current || sentenceFinalRef.current,
        }));
      };

      recognition.onerror = () => {
        // Fail silently; Web Audio RMS analysis remains active
      };

      recognition.onend = () => {
        if (!stoppedByCleanup) {
          try {
            recognition.start();
          } catch {
            // Browser may block rapid restarts
          }
        }
      };

      recognition.start();
    } catch {
      // Unsupported runtime or permission state
    }

    return () => {
      stoppedByCleanup = true;
      if (recognition) {
        try {
          recognition.stop();
        } catch {
          // Ignore stop errors
        }
      }
    };
  }, [enabled, stream, micEnabled, active, language]);

  return metrics;
}
