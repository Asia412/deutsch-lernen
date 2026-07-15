import { useState, useCallback, useEffect, useRef } from 'react';

export const useSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [germanVoice, setGermanVoice] = useState<SpeechSynthesisVoice | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      const deVoice = voices.find(v => v.lang.startsWith('de')) || null;
      setGermanVoice(deVoice);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speakBaiduTTS = useCallback((text: string): Promise<boolean> => {
    return new Promise((resolve) => {
      try {
        const encodedText = encodeURIComponent(text);
        const audioUrl = `https://fanyi.baidu.com/gettts?lan=de&text=${encodedText}&spd=3&source=web`;
        
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        
        audio.onplay = () => setIsSpeaking(true);
        audio.onended = () => {
          setIsSpeaking(false);
          resolve(true);
        };
        audio.onerror = () => {
          setIsSpeaking(false);
          resolve(false);
        };
        
        audio.play().catch(() => {
          setIsSpeaking(false);
          resolve(false);
        });
      } catch {
        resolve(false);
      }
    });
  }, []);

  const speakBrowserTTS = useCallback((text: string, rate: number = 0.9) => {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    utterance.rate = rate;
    utterance.pitch = 1;
    
    if (germanVoice) {
      utterance.voice = germanVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [germanVoice]);

  const speak = useCallback(async (text: string, rate: number = 0.9) => {
    stop();
    
    const baiduSuccess = await speakBaiduTTS(text);
    
    if (!baiduSuccess) {
      speakBrowserTTS(text, rate);
    }
  }, [speakBaiduTTS, speakBrowserTTS]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  return { speak, stop, isSpeaking };
};
