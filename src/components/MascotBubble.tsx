import React, { useState } from 'react';
import { CONFIG_GURU } from '../config/curriculumConfig';
import { Lightbulb } from 'lucide-react';

interface MascotBubbleProps {
  message: string;
  hint1?: string;
  hint2?: string;
}

export const MascotBubble: React.FC<MascotBubbleProps> = ({ message, hint1, hint2 }) => {
  const [imgError, setImgError] = useState(false);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);

  return (
    <div className="bg-white border border-[#D6E2D9] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-4 shadow-sm">
      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-emerald-600/30 bg-emerald-50 shrink-0">
        {!imgError ? (
          <img
            src={CONFIG_GURU.maskot.fotoUrl}
            alt={CONFIG_GURU.maskot.nama}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-emerald-100 text-emerald-900 font-display font-bold text-lg">
            JRH
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mb-1">
          <span className="font-bold text-emerald-800 text-sm">{CONFIG_GURU.maskot.nama}</span>
          <span aria-hidden="true">·</span>
          <span>{CONFIG_GURU.sekolah}</span>
        </div>
        <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">{message}</p>

        {(hint1 || hint2) && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {hint1 && hintLevel < 1 && (
                <button
                  type="button"
                  onClick={() => setHintLevel(1)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Buka Petunjuk 1
                </button>
              )}
              {hint2 && hintLevel === 1 && (
                <button
                  type="button"
                  onClick={() => setHintLevel(2)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Buka Petunjuk 2
                </button>
              )}
            </div>

            {hintLevel >= 1 && hint1 && (
              <div className="text-xs sm:text-sm text-amber-950 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                <strong>Petunjuk 1:</strong> {hint1}
              </div>
            )}
            {hintLevel >= 2 && hint2 && (
              <div className="text-xs sm:text-sm text-emerald-950 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                <strong>Petunjuk 2:</strong> {hint2}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
