import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  GraduationCap, 
  Send, 
  Sparkles, 
  FileText, 
  ChevronRight, 
  History, 
  CornerDownRight, 
  RefreshCw, 
  Undo2, 
  Search, 
  MessageSquare, 
  X,
  AlertTriangle,
  HelpCircle,
  Award,
  BookOpen
} from "lucide-react";
import { FeedbackReport, ChatMessage, SavedHistory } from "./types";
import ReportCard from "./components/ReportCard";
import HistorySidebar from "./components/HistorySidebar";

export default function App() {
  // Input fields
  const [idea, setIdea] = useState("");
  const [category, setCategory] = useState("경영/스타트업");
  const [targetAudience, setTargetAudience] = useState("");
  const [constraints, setConstraints] = useState("");

  const [activeReport, setActiveReport] = useState<FeedbackReport | null>(null);
  const [history, setHistory] = useState<SavedHistory[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

  // Chat refinement state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // App UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Ref for chat scrolling
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Predefined academic categories
  const categories = [
    "경영/스타트업",
    "IT/컴퓨터공학",
    "사회과학/행정",
    "디자인/예술",
    "인문학/어문",
    "교육학",
    "기타"
  ];

  // Predefined student target guides to help users
  const suggestions = [
    {
      title: "가성비 자취 식단 앱",
      idea: "대학생 1인 가구를 위한 가성비 식단 자동 추천 및 현지 소형 마트 실시간 할인 정보 연동 서비스 기획",
      category: "IT/컴퓨터공학",
      target: "대학 자취생 및 1인 가구",
      rule: "예산 부족, 마트 실시간 크롤링 필요"
    },
    {
      title: "노인 디지털 소외 극복",
      idea: "키오스크 및 모바일 뱅킹 조작 훈련을 위한 실시간 AI 시뮬레이터 교육 애플리케이션 개발",
      category: "교육학",
      target: "65세 이상 고령층 및 디지털 취약계층",
      rule: "직관적인 UI 강조, 정부 지원금 예산 활용"
    },
    {
      title: "대학가 전공서적 렌탈",
      idea: "학기 초 전공 책을 비싸게 구매하지 않고, 주차별 필요한 구간만 대여/스캔 전송해주는 중개 플랫폼",
      category: "경영/스타트업",
      target: "학기 학비를 절감하고 싶은 대학생",
      rule: "저작권법 준수 이슈 및 책 분실 리스크"
    }
  ];

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("critical_partner_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        setHistory(parsed);
        if (parsed.length > 0) {
          // Auto select first
          setActiveReport(parsed[0].report);
          setChatMessages(parsed[0].chatHistory || []);
          setActiveHistoryId(parsed[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to load history:", e);
    }
  }, []);

  // Sync scroll on chat messages
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  // Save history to localStorage helper
  const saveToLocalHistory = (updatedHistory: SavedHistory[]) => {
    setHistory(updatedHistory);
    localStorage.setItem("critical_partner_history", JSON.stringify(updatedHistory));
  };

  // Run initial critique evaluation
  const handleAnalyze = async (e?: React.FormEvent, customIdea?: string, customCategory?: string, customTarget?: string, customConstraints?: string) => {
    if (e) e.preventDefault();
    
    const targetIdea = customIdea ?? idea;
    const targetCat = customCategory ?? category;
    const targetAud = customTarget ?? targetAudience;
    const targetCon = customConstraints ?? constraints;

    if (!targetIdea.trim()) {
      setErrorMsg("과제 혹은 프로젝트 아이디어를 5자 이상 상세히 적어주셔야 냉철한 진단이 가능합니다.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");
    setIsChatOpen(false); // Close chat drawer on raw evaluation

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea: targetIdea,
          category: targetCat,
          targetAudience: targetAud,
          constraints: targetCon
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "과제 분석 과정에서 학술적 모듈 에러가 발생했습니다.");
      }

      const critiqueReport = await response.json();
      
      const newReport: FeedbackReport = {
        id: crypto.randomUUID(),
        title: critiqueReport.title || "지정되지 않은 보고서 타이틀",
        userIdea: targetIdea,
        category: targetCat,
        targetAudience: targetAud,
        constraints: targetCon,
        createdAt: new Date().toISOString(),
        coreValue: critiqueReport.coreValue,
        flaws: critiqueReport.flaws,
        cheatCodes: critiqueReport.cheatCodes,
        rawContent: critiqueReport.rawContent
      };

      // Create new history node
      const newHistoryNode: SavedHistory = {
        id: newReport.id,
        title: newReport.title,
        userIdea: targetIdea,
        category: targetCat,
        createdAt: newReport.createdAt,
        report: newReport,
        chatHistory: []
      };

      const updated = [newHistoryNode, ...history];
      saveToLocalHistory(updated);
      
      setActiveReport(newReport);
      setChatMessages([]);
      setActiveHistoryId(newReport.id);

      // Scroll to view report smoothly
      setTimeout(() => {
        const el = document.getElementById(`feedback-report-${newReport.id}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "연결 상태 혹은 API 세팅을 확인하십시오.");
    } finally {
      setIsLoading(false);
    }
  };

  // Run chat refinement
  const handleSendMessage = async (e?: React.FormEvent, presetMessage?: string) => {
    if (e) e.preventDefault();
    const finalMsg = presetMessage || chatInput;
    if (!finalMsg.trim() || !activeReport) return;

    const userMsgObj: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: finalMsg,
      createdAt: new Date().toISOString()
    };

    const newChatList = [...chatMessages, userMsgObj];
    setChatMessages(newChatList);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report: activeReport,
          history: chatMessages,
          userMessage: finalMsg
        })
      });

      if (!response.ok) {
        throw new Error("조교의 추가 실시간 브레인스토밍 도중 실패했습니다.");
      }

      const data = await response.json();
      
      const assistantMsgObj: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.content,
        createdAt: new Date().toISOString()
      };

      const finalChatList = [...newChatList, assistantMsgObj];
      setChatMessages(finalChatList);

      // Save user history node chat history as well
      if (activeHistoryId) {
        const nextHist = history.map(h => {
          if (h.id === activeHistoryId) {
            return { ...h, chatHistory: finalChatList };
          }
          return h;
        });
        saveToLocalHistory(nextHist);
      }
    } catch (err: any) {
      console.error(err);
      setChatMessages(prev => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `⚠️ 에러 발생: ${err.message || "서버 응답을 원활히 가져오지 못했습니다. 다시 한 번 메시지를 전송해 보시겠습니까?"}`,
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Handle active selection from sidebar
  const handleSelectHistory = (id: string) => {
    const found = history.find(item => item.id === id);
    if (found) {
      setActiveReport(found.report);
      setChatMessages(found.chatHistory || []);
      setActiveHistoryId(found.id);
      setIsChatOpen(false); // Close chat to review the clean report initially
      
      // Populate the values back into the form for easy modification
      setIdea(found.report.userIdea);
      setCategory(found.report.category);
      setTargetAudience(found.report.targetAudience || "");
      setConstraints(found.report.constraints || "");
    }
  };

  // Delete history node
  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = window.confirm("본 프로젝트의 진단 및 대화 이력을 완전히 삭제하시겠습니까?");
    if (!confirmed) return;

    const nextHist = history.filter(item => item.id !== id);
    saveToLocalHistory(nextHist);

    if (activeHistoryId === id) {
      if (nextHist.length > 0) {
        setActiveReport(nextHist[0].report);
        setChatMessages(nextHist[0].chatHistory || []);
        setActiveHistoryId(nextHist[0].id);
      } else {
        setActiveReport(null);
        setChatMessages([]);
        setActiveHistoryId(null);
        // Clear forms too on total reset
        setIdea("");
        setTargetAudience("");
        setConstraints("");
      }
    }
  };

  // Set up blank slate for a brand new evaluation
  const handleNewEvaluation = () => {
    setActiveReport(null);
    setChatMessages([]);
    setActiveHistoryId(null);
    setIdea("");
    setTargetAudience("");
    setConstraints("");
    setIsChatOpen(false);
  };

  // Pre-fill fields helper using suggestion templates
  const useSuggestionPreset = (preset: typeof suggestions[0]) => {
    setIdea(preset.idea);
    setCategory(preset.category);
    setTargetAudience(preset.target);
    setConstraints(preset.rule);
  };

  return (
    <div className="w-full min-h-screen bg-[#F4F1EE] text-[#1A1A1A] font-sans flex flex-col md:flex-row overflow-x-hidden antialiased">
      
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#1A1A1A] text-[#F4F1EE] border-b border-black shrink-0 relative z-10 w-full">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-amber-400" />
          <h1 className="text-sm font-bold tracking-widest font-mono uppercase">
            CRITICAL PARTNER
          </h1>
        </div>
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1 px-2.5 rounded border border-slate-700 hover:bg-slate-800 text-xs text-slate-300 font-mono"
        >
          {sidebarOpen ? "CLOSE LIST" : "SAVED LIST"}
        </button>
      </div>

      {/* Persistent Sidebar Section (Using the Stark and Inverted Theme) */}
      <div className={`
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0 md:w-0 md:opacity-0"} 
        transition-all duration-300 fixed md:static inset-y-0 left-0 z-20 w-72 shrink-0 md:h-screen shadow-2xl md:shadow-none
      `}>
        <div className="h-full relative flex flex-col">
          <HistorySidebar
            historyList={history}
            activeId={activeHistoryId}
            onSelectHistory={(id) => {
              handleSelectHistory(id);
              // Mobile close sidebar behavior helper
              if (window.innerWidth < 768) setSidebarOpen(false);
            }}
            onDeleteHistory={handleDeleteHistory}
            onNewEvaluation={() => {
              handleNewEvaluation();
              if (window.innerWidth < 768) setSidebarOpen(false);
            }}
          />

          {/* Persona Card on Sidebar Footer */}
          <div className="p-4 bg-[#1A1A1A] border-t border-[#2A2A2A] text-[#F4F1EE] text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-500/10 border border-[#F4F1EE]/30 flex items-center justify-center text-xs font-mono font-bold text-amber-400 shrink-0">
                TA
              </div>
              <div className="leading-tight">
                <div className="font-bold text-slate-100 font-serif">김진우 (Jin-woo Kim)</div>
                <div className="text-[10px] text-slate-400">석사과정 / 교육사회학 전공 조교</div>
              </div>
            </div>
            <p className="mt-3 text-[10px] text-slate-400 leading-normal italic">
              &ldquo;교수님은 겉치레식 마케팅 문구에 속지 않습니다. 학문적 정합성과 허술한 비즈니스 고리를 철저히 메꿉시다.&rdquo;
            </p>
          </div>

          {/* Quick toggle list button for desktop */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="hidden md:flex absolute top-1/2 -right-3 transform -translate-y-1/2 w-6 h-12 bg-[#1A1A1A] text-[#F4F1EE] border-y border-r border-[#2A2A2A] rounded-r-md items-center justify-center cursor-pointer hover:text-amber-400"
            title="Collapse Sidebar"
          >
            <ChevronRight className="w-3.5 h-3.5 transform rotate-180" />
          </button>
        </div>
      </div>

      {/* Main Container Area */}
      <div className="flex-1 min-h-screen flex flex-col relative">
        
        {/* Top Header Controls bar */}
        <header className="h-16 md:h-20 border-b border-[#1A1A1A] flex items-center justify-between px-6 md:px-10 shrink-0">
          <div className="flex items-center gap-2">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="hidden md:flex p-1.5 rounded border border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F4F1EE] cursor-pointer transition-colors mr-2 text-xs font-mono font-bold"
              >
                OPEN SAVED LIST
              </button>
            )}
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#1A1A1A] font-mono">
              EVALUATION WORKSPACE : {activeReport ? `REPORT ID #${activeReport.id.substring(0, 8).toUpperCase()}` : "NEW PROJECT FORM"}
            </span>
          </div>

          <div className="flex gap-4 items-center">
            {activeReport && (
              <>
                <button
                  onClick={() => setIsChatOpen(!isChatOpen)}
                  className={`text-xs font-bold font-mono tracking-wider border border-[#1A1A1A] px-3.5 py-1.5 rounded transition-all flex items-center gap-1.5 cursor-pointer hover:bg-[#1A1A1A] hover:text-[#F4F1EE] ${
                    isChatOpen ? "bg-[#1A1A1A] text-[#F4F1EE]" : "bg-transparent text-[#1A1A1A]"
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>REFINE DISCUSSION</span>
                </button>
                <button
                  onClick={handleNewEvaluation}
                  className="text-xs font-bold font-mono tracking-wider underline underline-offset-4 text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
                  title="새로운 과제 분석하기"
                >
                  <Undo2 className="w-3 h-3" />
                  <span>NEW FORM</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* Workspace Body Grid */}
        <div className="flex-1 w-full flex flex-col lg:flex-row overflow-x-hidden">
          
          {/* Form & Evaluation Page */}
          <div className="flex-1 p-4 md:p-8 overflow-y-auto max-w-4xl mx-auto w-full space-y-10">
            
            {/* Title Display */}
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase bg-amber-200/60 text-amber-900 border border-amber-300 px-2.5 py-1 rounded inline-block">
                Critical Partner
              </span>
              <h1 className="text-3xl md:text-5xl font-serif text-slate-900 leading-tight tracking-tight font-black">
                생각의 빈틈을 채우고,<br />학점과 가치 모두를 잡다.
              </h1>
              <p className="text-sm md:text-base text-slate-600 max-w-2xl leading-relaxed">
                조교처럼 끈요하고, 교수님처럼 서늘하게. 여러분의 학업 보고서, 창업 아이템, 공모전 발표자료 기획안의 맹점을 찾아내고 한 차원 발전시켜 극적인 피드백을 전달합니다.
              </p>
            </div>

            {/* Critique Input Section */}
            <section className="bg-white border-2 border-[#1A1A1A] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] rounded-2xl p-5 md:p-8 space-y-6">
              
              <div className="border-b border-[#1A1A1A] pb-4">
                <h2 className="text-xs font-bold tracking-[0.3em] uppercase flex items-center gap-1.5 text-slate-900">
                  <span className="w-2.5 h-2.5 bg-[#1a1a1a] rounded-full inline-block"></span>
                  Project Assessment input Form
                </h2>
              </div>

              {/* Suggestions quick presets */}
              <div>
                <p className="text-xs font-bold font-mono text-slate-500 mb-2">
                  💡 발상이 어렵다면 실제 합격/기피 대상 우수 아이디어 템플릿으로 시작해보세요
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {suggestions.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => useSuggestionPreset(p)}
                      className="text-left p-3 rounded-lg border border-slate-200 hover:border-[#1A1A1A] hover:bg-slate-50/50 transition-all text-xs space-y-1 group bg-slate-50/40"
                    >
                      <div className="font-bold text-[#1A1A1A] font-serif flex items-center gap-1 group-hover:text-amber-700">
                        <Award className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{p.title}</span>
                      </div>
                      <p className="text-slate-500 line-clamp-2 leading-relaxed text-[11px]">
                        {p.idea}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAnalyze} className="space-y-4">
                
                {/* 1. Raw Idea content */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold block text-slate-800" htmlFor="user-idea-input">
                    1. 과제 ㆍ 창업 프로젝트 아이디어 구상 (필수) <span className="text-red-500 font-bold">*</span>
                  </label>
                  <p className="text-[11px] text-slate-500">
                    대학생 대상 서비스, 공모전 발표용 자료, 과제 기재용 구상 등을 명료하게 기술해주십시오.
                  </p>
                  <textarea
                    id="user-idea-input"
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="대학생 1인 가구를 모아 공동구매를 시켜 저렴하게 배달 음식을 먹게 하는 기획..."
                    className="w-full h-36 p-4 border border-[#1A1A1A] rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/40 text-sm font-serif leading-relaxed text-slate-800"
                    required
                  />
                  <div className="text-right text-[11px] text-slate-400">
                    현재 한글 {idea.length}자 입력됨
                  </div>
                </div>

                {/* Grid Inputs for additional details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* Category select */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold block text-slate-800">
                      2. 이 수업 또는 학문 분야 (선택)
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full p-2.5 bg-white border border-[#1A1A1A] rounded-lg text-xs font-mono text-slate-700 outline-none"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Target Audience */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold block text-slate-800">
                      3. 핵심 타깃 / 엔드 유저 (선택)
                    </label>
                    <input
                      type="text"
                      value={targetAudience}
                      onChange={(e) => setTargetAudience(e.target.value)}
                      placeholder="예시) 기성세대, 자취 대학생, 벤처 투자자"
                      className="w-full p-2.5 border border-[#1A1A1A] rounded-lg text-xs text-slate-700 outline-none"
                    />
                  </div>

                  {/* Operational constraints or rules */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold block text-slate-800">
                      4. 과제 특이 및 제한 사항 (선택)
                    </label>
                    <input
                      type="text"
                      value={constraints}
                      onChange={(e) => setConstraints(e.target.value)}
                      placeholder="예시) 예산 0원, 특허 출원 전제, 발표 분량 5분"
                      className="w-full p-2.5 border border-[#1A1A1A] rounded-lg text-xs text-slate-700 outline-none"
                    />
                  </div>

                </div>

                {/* Error Banner */}
                {errorMsg && (
                  <div className="p-3 bg-red-100 text-red-800 text-xs rounded-lg border border-red-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Form Buttons */}
                <div className="pt-2 flex flex-col md:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 py-3.5 px-6 bg-[#1A1A1A] hover:bg-slate-800 disabled:bg-slate-400 text-[#F4F1EE] font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
                        <span>조교의 엄격한 분석 보고서 진단 중...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span>조교님, 제 아이디어 비판해주세요 (Critique & Upgrade)</span>
                      </>
                    )}
                  </button>

                  {idea && (
                    <button
                      type="button"
                      onClick={() => setIdea("")}
                      className="px-5 py-3.5 border border-slate-300 hover:border-slate-800 hover:bg-slate-100 font-bold text-xs rounded-xl"
                    >
                      비우기
                    </button>
                  )}
                </div>

              </form>
            </section>

            {/* Main Result Display Zone */}
            <div className="pt-4">
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="p-12 text-center bg-white border border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center space-y-4"
                  >
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full border-4 border-[#1A1A1A] border-t-amber-500 animate-spin"></div>
                      <GraduationCap className="w-6 h-6 text-slate-800 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                    </div>
                    <div className="space-y-1.5 max-w-sm">
                      <h3 className="text-base font-bold font-serif text-[#1A1A1A] tracking-wider uppercase">
                        CRITICAL ASSISTANT RUNNING
                      </h3>
                      <p className="text-xs text-slate-500 leading-normal">
                        사용자가 제출하신 기획을 학문적, 논리적, 수익성 관점에서 다각적으로 비판 해체하며, 교수님이 찌를 예상 지적을 구상하고 있습니다...
                      </p>
                    </div>
                  </motion.div>
                ) : activeReport ? (
                  <div className="space-y-4">
                    
                    {/* Vague notification handled inside App */}
                    {activeReport.isVague && (
                      <div className="bg-[#FFFDF4] border-2 border-amber-500/80 p-5 md:p-6 rounded-xl space-y-4 shadow-sm animate-pulse-once">
                        <div className="flex items-start gap-2.5">
                          <HelpCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <h3 className="text-sm font-bold text-amber-900 font-serif">
                              🚨 조교의 소견: 아이디어가 조금 모호한 상태에 있습니다.
                            </h3>
                            <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                              제시하신 내용만으로는 구체적인 논리 보완이나 학술 검증이 까다롭습니다. 보충해주시면 더 날카로운 피드백이 완성됩니다. 우선 저와 생각을 발전시켜 볼 3가지 화두를 드립니다.
                            </p>
                          </div>
                        </div>

                        {activeReport.vagueResponseQuestions && activeReport.vagueResponseQuestions.length > 0 && (
                          <div className="bg-white border border-amber-200 rounded-lg p-3.5 space-y-2">
                            <p className="text-[11px] font-bold text-amber-900 flex items-center gap-1">
                              💬 아래 질문에 클릭하거나 입력해 보충을 시작해보세요:
                            </p>
                            <div className="space-y-1.5">
                              {activeReport.vagueResponseQuestions.map((q, qidx) => (
                                <button
                                  key={qidx}
                                  onClick={() => {
                                    setIdea(prev => prev ? `${prev}\n\n질문 (${qidx+1}) 답변:\n` : `[${activeReport.title}]\n질문: ${q}\n답변: `);
                                    const inp = document.getElementById("user-idea-input");
                                    if (inp) inp.focus();
                                  }}
                                  className="w-full text-left p-2 bg-amber-50/50 hover:bg-amber-100/50 rounded text-xs text-slate-700 italic border border-amber-200/50 flex gap-2 items-center cursor-pointer transition-colors"
                                >
                                  <CornerDownRight className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                  <span className="truncate">{q}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Rich Report representation block */}
                    <ReportCard
                      report={activeReport}
                      onInitiateRefinement={() => {
                        setIsChatOpen(true);
                        // Delay focus chat
                        setTimeout(() => {
                          const inp = document.getElementById("chat-panel-input");
                          if (inp) inp.focus();
                        }, 200);
                      }}
                    />
                  </div>
                ) : (
                  <div className="p-12 text-center bg-white border-2 border-slate-200 rounded-2xl space-y-4">
                    <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
                    <div className="max-w-md mx-auto space-y-1.5">
                      <h4 className="text-sm font-bold font-serif text-slate-800">
                        진단 요청을 대기 중인 상태입니다.
                      </h4>
                      <p className="text-xs text-slate-500">
                        상단의 폼에 과제 아이디어를 입력하고 제출하셔서 대학원생 수준의 치밀한 분석 리포트를 생성받으십시오.
                      </p>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* Interactive Refinement Academic Chat Sidebar / Drawer */}
          <AnimatePresence>
            {isChatOpen && activeReport && (
              <motion.div
                initial={{ x: "100%", opacity: 0.9 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: "100%", opacity: 0.9 }}
                transition={{ type: "spring", damping: 25, stiffness: 180 }}
                className="w-full lg:w-96 border-l border-[#1A1A1A] bg-white h-full flex flex-col fixed lg:static right-0 top-0 bottom-0 z-30 shadow-2xl shrink-0"
                id="interactive-refine-chat"
              >
                {/* Chat header */}
                <div className="p-4 bg-[#1A1A1A] text-[#F4F1EE] flex items-center justify-between border-b border-black shrink-0 font-mono">
                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      REFINEMENT DISCUSS PANEL
                    </span>
                  </div>
                  <button
                    onClick={() => setIsChatOpen(false)}
                    className="p-1 text-slate-400 hover:text-white hover:bg-slate-850 rounded"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Selected evaluation context top strip */}
                <div className="p-3 bg-slate-100 text-[11px] text-slate-700 leading-normal border-b border-slate-200/50 shrink-0 font-serif">
                  <span className="font-bold font-mono uppercase text-[10px] bg-slate-200 text-slate-800 px-1 rounded mr-1">TUTOR CONTEXT</span>
                  {activeReport.title}
                </div>

                {/* Messages stream */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 focus:outline-none">
                  
                  {/* Assistant standard introduction message block */}
                  <div className="flex gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 text-[9px] text-white flex items-center justify-center font-mono font-bold shrink-0 mt-0.5">
                      TA
                    </div>
                    <div className="p-3 bg-slate-100 text-slate-800 text-xs rounded-xl rounded-tl-none font-serif leading-relaxed max-w-[85%] border border-slate-200">
                      <p>안녕하셨습니까. {activeReport.category ? `'${activeReport.category}' 분야` : ""} 아이디어를 살펴본 조교 김진우입니다.</p>
                      <p className="mt-2">앞서 치명적 약점들을 분석해 보았는데, 이를 어떻게 수정 보완하면 좋을까요? 혹은 해결하고 싶은 대목이나 교수님의 또 다른 공격 방향이 두려운 부분을 말씀해 주세요.</p>
                    </div>
                  </div>

                  {chatMessages.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : ''}`}
                    >
                      {msg.role !== 'user' && (
                        <div className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 text-[9px] text-white flex items-center justify-center font-mono font-bold shrink-0 mt-0.5">
                          TA
                        </div>
                      )}
                      
                      <div className={`p-3 text-xs rounded-xl leading-relaxed max-w-[85%] ${
                        msg.role === 'user'
                          ? 'bg-[#1A1A1A] text-[#F4F1EE] rounded-tr-none font-sans font-medium'
                          : 'bg-slate-100 text-slate-800 rounded-tl-none font-serif border border-slate-200 whitespace-pre-wrap'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}

                  {isChatLoading && (
                    <div className="flex gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 text-[9px] text-white flex items-center justify-center font-mono font-bold shrink-0 mt-0.5 animate-pulse">
                        TA
                      </div>
                      <div className="p-3 bg-slate-100 text-slate-500 text-xs rounded-xl rounded-tl-none font-serif flex items-center gap-2 border border-slate-200">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-400" />
                        <span>조교가 대안 설계 구도를 파헤치는 중...</span>
                      </div>
                    </div>
                  )}

                  <div ref={chatBottomRef} />
                </div>

                {/* Fast Preset Assistant Helper suggestion prompts */}
                <div className="p-2 bg-slate-50 border-t border-slate-150 shrink-0">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1.5 pb-1">
                    추천 후속 질문 프리셋 (Click)
                  </p>
                  <div className="flex flex-wrap gap-1">
                    <button
                      onClick={() => handleSendMessage(undefined, "지적받은 1번 허점을 보완하기 위한 현실적인 아이디어 수정안은 어떤 게 있을까요?")}
                      className="text-[10px] bg-white border border-slate-200 hover:border-[#1A1A1A] text-slate-700 py-1 px-1.5 rounded transition-all cursor-pointer truncate max-w-full"
                    >
                      💡 1번 허점을 보충하는 현실적 보완안 추천해줘
                    </button>
                    <button
                      onClick={() => handleSendMessage(undefined, "이 아이디어로 교수님이 발표 시간에 기습적으로 날리실 수 있는 꼬리 질문을 3가지 더 구체화해줄래?")}
                      className="text-[10px] bg-white border border-slate-200 hover:border-[#1A1A1A] text-slate-700 py-1 px-1.5 rounded transition-all cursor-pointer truncate max-w-full"
                    >
                      🎯 꼬리 질문 예상 공격대비 대비책
                    </button>
                    <button
                      onClick={() => handleSendMessage(undefined, "이 아이디어의 최종 발표 PPT에서 1장의 슬라이드를 완벽히 채울 요약본 학술 보고서 서론 문구를 1문단 작성해줘.")}
                      className="text-[10px] bg-white border border-slate-200 hover:border-[#1A1A1A] text-slate-700 py-1 px-1.5 rounded transition-all cursor-pointer truncate max-w-full"
                    >
                      ✍️ 최종 보고서에 이식할 서비컬 서론 1단락 작성
                    </button>
                  </div>
                </div>

                {/* Input text box */}
                <form 
                  onSubmit={handleSendMessage}
                  className="p-3 border-t border-[#1A1A1A] bg-white flex items-center gap-2 shrink-0"
                >
                  <input
                    id="chat-panel-input"
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="조교와 토론할 보완 대책을 물어보세요..."
                    className="flex-1 p-2 bg-slate-50 border border-[#1A1A1A] rounded-xl text-xs outline-none focus:bg-white focus:ring-1 focus:ring-amber-500/50 text-slate-800"
                    disabled={isChatLoading}
                  />
                  <button
                    type="submit"
                    disabled={isChatLoading || !chatInput.trim()}
                    className="p-2 bg-[#1A1A1A] hover:bg-slate-800 disabled:bg-slate-300 text-white rounded-xl transition-all shrink-0 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
