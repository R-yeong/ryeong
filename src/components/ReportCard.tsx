import { motion } from "motion/react";
import { FeedbackReport } from "../types";
import { Sparkles, AlertTriangle, BookOpen, Search, Copy, Check, FileText } from "lucide-react";
import { useState } from "react";

interface ReportCardProps {
  report: FeedbackReport;
  onInitiateRefinement: () => void;
}

export default function ReportCard({ report, onInitiateRefinement }: ReportCardProps) {
  const [copiedQueryIndex, setCopiedQueryIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedQueryIndex(index);
    setTimeout(() => {
      setCopiedQueryIndex(null);
    }, 2000);
  };

  const copyAllSearchQueries = () => {
    const queries = report.cheatCodes.searchQueries.join(", ");
    navigator.clipboard.writeText(queries);
    setCopiedAll(true);
    setTimeout(() => {
      setCopiedAll(false);
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.5 }}
      className="w-full bg-[#F4F1EE] text-[#1A1A1A] border-2 border-[#1A1A1A] rounded-2xl overflow-hidden shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] font-sans"
      id={`feedback-report-${report.id}`}
    >
      {/* Editorial Academic Header */}
      <div className="h-20 border-b border-[#1A1A1A] bg-[#1A1A1A] text-[#F4F1EE] flex items-center justify-between px-6 md:px-10">
        <div className="text-xs font-bold tracking-[0.2em] uppercase font-mono truncate">
          EVALUATION REPORT : PROJECT ID {report.id.substring(0, 8).toUpperCase()}
        </div>
        <div className="flex gap-4 shrink-0">
          <span className="text-[10px] font-mono tracking-widest bg-[#2A2A2A] border border-[#3A3A3A] px-2 py-0.5 rounded text-emerald-400">
            CRITIQUED
          </span>
        </div>
      </div>

      {/* Main Title Section */}
      <div className="p-6 md:p-10 border-b border-[#1A1A1A] bg-white">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#1A1A1A]/60">
            ACADEMIC DEPT /
          </span>
          <span className="text-xs font-mono font-bold bg-[#1A1A1A] text-[#F4F1EE] px-2 py-0.5 rounded">
            {report.category || "General Research"}
          </span>
        </div>
        <h2 className="text-2xl md:text-4xl font-serif text-[#1A1A1A] tracking-tight leading-tight font-black">
          {report.title}
        </h2>
        <div className="mt-4 pt-4 border-t border-dashed border-slate-200 flex flex-wrap justify-between items-center text-xs text-slate-500 font-mono">
          <span>작성 시각: {new Date(report.createdAt).toLocaleString("ko-KR")}</span>
          <span>EVALUATED BY : ARTIFICIAL INTELLIGENCE TA</span>
        </div>
      </div>

      {/* Source Input Box (Drawn like editorial quote Block) */}
      <div className="p-6 md:p-8 bg-neutral-100 border-b border-[#1A1A1A]">
        <h3 className="text-xs font-bold tracking-[0.2em] text-[#1A1A1A]/70 uppercase mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          학생 원본 제출 내용 (Original Concept Prospectus)
        </h3>
        <p className="text-sm md:text-base leading-relaxed text-[#1A1A1A]/90 italic font-serif border-l-2 border-[#1A1A1A] pl-4 py-1">
          &ldquo;{report.userIdea}&rdquo;
        </p>

        {(report.targetAudience || report.constraints) && (
          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 pt-3 border-t border-[#1A1A1A]/10 text-xs font-mono text-[#1A1A1A]/70">
            {report.targetAudience && (
              <div>
                <span className="font-bold text-[#1A1A1A]">대상 타깃: </span>
                <span>{report.targetAudience}</span>
              </div>
            )}
            {report.constraints && (
              <div>
                <span className="font-bold text-[#1A1A1A]">과제 한계: </span>
                <span>{report.constraints}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SECTION 1: DESIGN CORE VALUE */}
      <div className="p-6 md:p-10 border-b border-[#1A1A1A] bg-white relative group">
        <span className="absolute top-6 right-8 text-7xl font-serif text-[#1A1A1A] opacity-5 font-black pointer-events-none select-none">
          01
        </span>
        <h2 className="text-xs font-bold tracking-[0.3em] uppercase mb-6 flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-green-500 rounded-full inline-block"></span>
          Core Value & Direction
        </h2>
        
        <p className="text-lg md:text-xl font-serif mb-6 leading-relaxed text-[#1A1A1A] font-semibold">
          &ldquo;{report.coreValue.summary}&rdquo;
        </p>
        
        <div className="p-5 bg-[#F4F1EE] rounded-xl border border-[#1A1A1A]/20 space-y-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500 block">
            조교 제언 (UPGRADED INTEGRATION VISION)
          </span>
          <p className="text-xs md:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap font-serif">
            {report.coreValue.suggestion}
          </p>
        </div>
      </div>

      {/* SECTION 2: FATAL FLAWS */}
      <div className="p-6 md:p-10 border-b border-[#1A1A1A] relative bg-[#FFF7F7]" id="editorial-section-flaws">
        <span className="absolute top-6 right-8 text-7xl font-serif text-red-600 opacity-5 font-black pointer-events-none select-none">
          02
        </span>
        <h2 className="text-xs font-bold tracking-[0.3em] uppercase mb-6 flex items-center gap-2 text-red-600">
          <span className="w-2.5 h-2.5 bg-red-600 rounded-full inline-block"></span>
          Professor&apos;s Review : Critical Flaws
        </h2>

        {/* Flaws responsive grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {report.flaws.map((flaw, idx) => (
            <div 
              key={idx} 
              className="bg-white border border-[#1A1A1A] rounded-xl p-5 shadow-[3px_3px_0px_0px_rgba(26,26,26,0.15)] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 border-b border-rose-100 pb-2">
                  <span className="text-xs font-mono font-bold bg-[#1A1A1A] text-white w-5 h-5 rounded-full flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <h4 className="font-bold text-sm text-[#1A1A1A] font-serif line-clamp-1">
                    {flaw.title}
                  </h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {flaw.description}
                </p>
              </div>

              {/* Aggressive Professor Question Frame */}
              <div className="bg-rose-50 rounded-lg p-3 border border-rose-200/50 space-y-1">
                <div className="text-[9px] font-bold text-rose-800 uppercase tracking-wider font-mono">
                  🚨 PROFESSOR&apos;S TARGET ATTACK:
                </div>
                <p className="text-xs font-serif italic text-rose-900 leading-snug">
                  &ldquo;{flaw.question}&rdquo;
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: CHEAT KEYS */}
      <div className="p-6 md:p-10 bg-white relative">
        <span className="absolute top-6 right-8 text-7xl font-serif text-[#1A1A1A] opacity-5 font-black pointer-events-none select-none">
          03
        </span>
        <h2 className="text-xs font-bold tracking-[0.3em] uppercase mb-6 flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-blue-600 rounded-full inline-block"></span>
          Academic Cheat Sheet & Queries
        </h2>

        {/* Theories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <h4 className="text-xs font-bold tracking-widest uppercase text-slate-500 font-mono">
              [ 1단계: 이론적 메카니즘 정합성 수급 ]
            </h4>
            <div className="space-y-4">
              {report.cheatCodes.theories.map((theory, idx) => (
                <div key={idx} className="p-4 bg-[#F4F1EE]/40 border border-[#1A1A1A]/10 rounded-xl">
                  <h5 className="font-bold text-xs text-[#1A1A1A] uppercase tracking-wider font-mono flex items-center gap-1.5 mb-1">
                    <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
                    #{theory.name.replace(/\s+/g, "_")}
                  </h5>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {theory.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Search terms box */}
          <div className="space-y-4 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold tracking-widest uppercase text-slate-500 font-mono mb-4">
                [ 2단계: 선행 논문 레퍼런스 확보 키워드 ]
              </h4>
              <div className="space-y-2">
                {report.cheatCodes.searchQueries.map((query, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center justify-between p-2.5 bg-[#F4F1EE]/40 border border-slate-200 rounded-lg text-xs font-mono"
                  >
                    <span className="text-[#1A1A1A] font-semibold truncate pr-2 select-all">
                      {query}
                    </span>
                    <button
                      onClick={() => copyToClipboard(query, idx)}
                      className="p-1 rounded text-slate-400 hover:text-[#1A1A1A] hover:bg-slate-200 transition-colors shrink-0"
                      title="키워드 조합 복사"
                    >
                      {copiedQueryIndex === idx ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick aggregate banner resembling theme blueprint */}
            <div className="bg-[#1A1A1A] text-[#F4F1EE] p-4 rounded-xl flex items-center justify-between mt-4">
              <div className="text-xs opacity-80 leading-normal max-w-[70%] font-mono">
                <span className="font-bold text-amber-400 block text-[10px] uppercase tracking-wider mb-0.5">SEARCH COPY MECHANIC :</span>
                포털에 그대로 붙여넣으면 치특키를 빠르게 획득할 수 있습니다.
              </div>
              <button 
                onClick={copyAllSearchQueries}
                className="bg-[#F4F1EE] text-[#1A1A1A] hover:bg-[#FFF] font-bold text-[10px] px-4 py-2 uppercase tracking-tighter cursor-pointer shrink-0 rounded transition-all"
              >
                {copiedAll ? "COPIED ALL!" : "COPY ALL"}
              </button>
            </div>
          </div>
        </div>

        {/* Action strip */}
        <div className="border-t border-[#1A1A1A] pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-8">
          <p className="text-xs text-slate-500 font-serif leading-relaxed sm:max-w-xl">
            * 본 진단결과는 사용자의 구상안을 보강하기 위한 지침입니다. 이 조교 진단을 기반으로 수정사항을 구상해 보았거나, 교수님의 무차별 공격을 효과적으로 방어하기 위해 좌측 우하단 <strong>&lsquo;REFINE DISCUSSION&rsquo;</strong>을 눌러 저와 대화를 시작하십시오.
          </p>
          <button
            onClick={onInitiateRefinement}
            className="px-6 py-2.5 bg-[#1A1A1A] text-[#F4F1EE] hover:bg-slate-800 font-bold text-xs uppercase tracking-wider rounded-lg transition-all shrink-0 cursor-pointer text-center"
          >
            대화로 과제 보완하기 →
          </button>
        </div>

      </div>
    </motion.div>
  );
}
