import React from "react";
import { SavedHistory } from "../types";
import { Plus, History, Trash2, GraduationCap, BookOpen } from "lucide-react";

interface HistorySidebarProps {
  historyList: SavedHistory[];
  activeId: string | null;
  onSelectHistory: (id: string) => void;
  onDeleteHistory: (id: string, e: React.MouseEvent) => void;
  onNewEvaluation: () => void;
}

export default function HistorySidebar({
  historyList,
  activeId,
  onSelectHistory,
  onDeleteHistory,
  onNewEvaluation,
}: HistorySidebarProps) {
  return (
    <div className="w-full h-full flex flex-col bg-[#1A1A1A] text-[#F4F1EE] border-r border-[#1A1A1A] select-none">
      {/* Branding Header matching 'Bold Typography' Design */}
      <div className="p-6 md:p-8 border-b border-[#2A2A2A]">
        <div className="mb-6">
          <div className="text-[10px] uppercase tracking-[0.2em] opacity-60 mb-1 font-mono">
            Graduate Assistant
          </div>
          <h1 className="text-3xl font-serif italic leading-tight font-black text-[#F4F1EE]">
            CRITICAL<br />PARTNER
          </h1>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed font-serif">
          교수님의 매서운 시선으로 과제의 맹점을 무자비하게 발굴하고, 더 견고하게 다스립니다.
        </p>
      </div>

      {/* Button to Assessment Form */}
      <div className="p-4 md:p-5">
        <button
          onClick={onNewEvaluation}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#F4F1EE] text-[#1A1A1A] hover:bg-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer group"
        >
          <Plus className="w-4 h-4 text-[#1A1A1A] group-hover:rotate-90 transition-transform" />
          <span>새 기획 진단 요청</span>
        </button>
      </div>

      {/* Evaluation Log List Section */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
        <div className="flex items-center gap-1.5 px-2 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
          <History className="w-3.5 h-3.5 text-slate-500" />
          <span>최근 평가 프로젝트 모음 ({historyList.length})</span>
        </div>

        {historyList.length === 0 ? (
          <div className="text-center py-10 px-4 border border-dashed border-[#2A2A2A] rounded-xl space-y-2.5">
            <BookOpen className="w-6 h-6 text-[#F4F1EE]/30 mx-auto" />
            <p className="text-xs text-slate-400 font-serif leading-normal leading-relaxed">
              진단 대기 중입니다.<br />새로운 평가를 시작해보세요.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {historyList.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectHistory(item.id)}
                  className={`w-full group text-left p-4 rounded-xl border transition-all flex flex-col justify-between relative overflow-hidden cursor-pointer ${
                    isActive
                      ? "bg-[#2A2A2A] border-amber-500 text-white"
                      : "bg-[#1F1F1F] border-transparent hover:bg-[#252525] text-slate-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-1 w-full">
                    <span className="text-xs font-serif font-bold text-[#F4F1EE] leading-tight group-hover:text-amber-400 line-clamp-1">
                      {item.title}
                    </span>
                    <button
                      onClick={(e) => onDeleteHistory(item.id, e)}
                      className="text-slate-500 hover:text-red-400 p-0.5 rounded opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity shrink-0"
                      title="진단 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 whitespace-pre-wrap leading-relaxed font-serif italic">
                    &ldquo;{item.userIdea}&rdquo;
                  </p>

                  <div className="flex items-center justify-between gap-2 mt-2.5 w-full text-[9px] font-mono border-t border-[#3A3A3A] pt-1.5">
                    {item.category ? (
                      <span className="bg-[#1A1A1A] text-amber-400 px-1.5 py-0.5 rounded text-[8px] line-clamp-1">
                        {item.category}
                      </span>
                    ) : (
                      <span className="text-slate-500">일반분석</span>
                    )}
                    <span className="text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString("ko-KR", {
                        month: "numeric",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Office Stamp Footer */}
      <div className="p-4 bg-black/40 border-t border-[#2A2A2A] text-center text-[10px] text-slate-500 font-mono tracking-widest uppercase">
        © TA OFFICE / EST. 2026
      </div>
    </div>
  );
}
