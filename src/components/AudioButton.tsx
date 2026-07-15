import { Volume2, VolumeX } from 'lucide-react';
import { useSpeech } from '../hooks/useSpeech';

interface AudioButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const AudioButton = ({ text, size = 'md', className = '' }: AudioButtonProps) => {
  const { speak, isSpeaking } = useSpeech();

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
  };

  return (
    <button
      onClick={() => speak(text)}
      disabled={isSpeaking}
      className={`${sizeClasses[size]} rounded-full bg-[#1e3a5f]/10 hover:bg-[#1e3a5f]/20 text-[#1e3a5f] flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      title="播放发音"
    >
      {isSpeaking ? (
        <VolumeX className={`${iconSizes[size]} animate-pulse`} />
      ) : (
        <Volume2 className={iconSizes[size]} />
      )}
    </button>
  );
};

export default AudioButton;
