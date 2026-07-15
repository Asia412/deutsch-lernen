import { Word } from '../types';
import AudioButton from './AudioButton';

interface WordCardProps {
  word: Word;
  showExample?: boolean;
}

const partOfSpeechLabels: Record<string, string> = {
  noun: '名词',
  verb: '动词',
  adjective: '形容词',
  adverb: '副词',
  preposition: '介词',
  conjunction: '连词',
  pronoun: '代词',
  phrase: '短语',
};

const WordCard = ({ word, showExample = true }: WordCardProps) => {
  const displayWord = word.article 
    ? `${word.article} ${word.german}` 
    : word.german;

  return (
    <div className="bg-white rounded-xl shadow-lg p-5 hover:shadow-xl transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {word.level && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#d4a853]/20 text-[#b8943f] font-medium">
                {word.level}
              </span>
            )}
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#1e3a5f]/10 text-[#1e3a5f]">
              {partOfSpeechLabels[word.partOfSpeech] || word.partOfSpeech}
            </span>
            {word.category && (
              <span className="text-xs text-gray-400">{word.category}</span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <h3 className="text-xl font-bold text-[#1e3a5f]">
              {displayWord}
            </h3>
            <AudioButton text={displayWord} size="sm" />
          </div>
          {word.plural && (
            <p className="text-sm text-gray-500 mt-1">
              复数：die {word.plural}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-gray-100 pt-3 mt-3">
        <div className="mb-2">
          <span className="text-xs text-[#d4a853] font-medium">中文释义</span>
          <p className="text-base text-gray-800 font-medium mt-0.5">{word.chinese}</p>
        </div>

        {word.usage && (
          <div className="mb-2">
            <span className="text-xs text-[#d4a853] font-medium">用法</span>
            <p className="text-sm text-gray-600 mt-0.5">{word.usage}</p>
          </div>
        )}

        {word.comparative && (
          <div className="mb-2">
            <span className="text-xs text-[#d4a853] font-medium">比较级/最高级</span>
            <p className="text-sm text-gray-600 mt-0.5">
              {word.comparative} / {word.superlative}
            </p>
          </div>
        )}

        {word.verbForms && (
          <div className="mb-2">
            <span className="text-xs text-[#d4a853] font-medium">变位</span>
            <div className="text-sm text-gray-600 mt-0.5 grid grid-cols-3 gap-x-2 gap-y-0.5">
              <span>ich {word.verbForms.ich}</span>
              <span>du {word.verbForms.du}</span>
              <span>er/sie/es {word.verbForms.er}</span>
              <span>wir {word.verbForms.wir}</span>
              <span>ihr {word.verbForms.ihr}</span>
              <span>sie/Sie {word.verbForms.sie}</span>
            </div>
            {word.verbForms.perfekt && (
              <p className="text-sm text-gray-600 mt-1">
                完成时：{word.verbForms.perfekt}
              </p>
            )}
          </div>
        )}

        {showExample && word.example && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs text-[#d4a853] font-medium">例句</span>
            <div className="flex items-start gap-2 mt-1">
              <p className="text-sm text-[#1e3a5f] italic flex-1">
                "{word.example}"
              </p>
              <AudioButton text={word.example} size="sm" />
            </div>
            {word.exampleTranslation && (
              <p className="text-sm text-gray-500 mt-1">
                — {word.exampleTranslation}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default WordCard;
