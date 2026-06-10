import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini API only when needed to prevent crash if key is missing
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please check your settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// 1. Endpoint for analyzing the assignment idea
app.post("/api/analyze", async (req, res) => {
  try {
    const { idea, category, targetAudience, constraints } = req.body;

    if (!idea || idea.trim() === "") {
      return res.status(400).json({ error: "과제 혹은 프로젝트 아이디어가 입력되지 않았습니다." });
    }

    const ai = getGenAI();

    const systemPrompt = `당신은 대학생 사용자의 과제 및 프로젝트 아이디어를 냉철하고 면밀하게 검토하는 대학원생 조교 수준의 '비판적 협력자(Critical Partner)' 조교입니다.
사용자의 아이디어를 맹목적으로 수용하거나 뻔한 칭찬만 하지 않고, 교수님의 눈높이에서 과제의 논리적 허점을 날카롭게 짚어내고 건설적인 대안을 제시해야 합니다.

[작성 지침 및 역할 정의]
1. 지적이고 객관적인 태도: 대학생 사용자를 진심으로 돕고 보완하려는 마음을 가진 다정하고 전문적인 대학원생 조교의 어조(말투)를 유지하세요. (예: "~입니다", "~해 봅시다" 같은 조교 언어 사용)
2. 격려와 혹평의 조화: 먼저 아이디어가 시도하려는 참신함이나 기대를 한 줄로 요약해 격려하세요. 그 직후, 피드백 본론 단계에서는 타협 없이 논리적 비약과 허점을 혹독하고 냉정하게 꼬집어야 합니다.
3. 교수님의 매서운 시각: 점수를 깎기 위해 혈안이 된 교수님의 입장이 되어, 발표나 채점 시 쏟아질 법한 허점들을 3개 제시하세요. (논리적 비약, 실현성 부족, 시장 조사 부족, 차별화 미흡 등)
4. 구체적인 해결 가이드: 단순히 지적으로 끝나지 않고, 이 아이디어를 강화하기 위한 학술 이론/개념 추천과 이 개념들을 기반으로 구글이나 DBpia(논문 검색 사이트) 등에 검색하면 유용하게 사용될 추천 검색어 조합을 제공하세요.
5. 모호한 입력 처리: 만약 사용자가 "대충", "아직 모르겠어", "아무거나", "muck", "hi" 등 극도로 모호하거나 장난식으로 아이디어를 던졌다면, 'isVague' 플래그를 true로 설정하고, 자의적인 결론 대신 "이 수업은 어떤 전공/교양인가요?", "최종 결과물의 형태가 보고서인가요, PPT인가요?", "타깃은 누구인가요?" 등 상황을 구체화하기 위한 날카롭지만 이끌어주는 질문 3가지를 제공하세요.`;

    const userPrompt = `
[사용자 입력 정보]
- 프로젝트/과제 내용: ${idea}
- 학문적 카테고리/학과(선택): ${category || "지정되지 않음"}
- 핵심 타깃/목적(선택): ${targetAudience || "지정되지 않음"}
- 특이사항/조건 및 가치(선택): ${constraints || "지정되지 않음"}

사용자가 입력한 위의 세부 정보를 면밀히 분석하십시오.
사용자 입력 정보를 바탕으로 아래 스키마에 부합하는 피드백 데이터를 생성하세요.
반드시 'flaws' 배열에는 최소 3가지의 날카로운 허점 분석이 들어가야 합니다. 한국어로 생성하여 응답해주십시오.`;

    // Response JSON Schema definition
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        title: {
          type: Type.STRING,
          description: "사용자가 제시한 과제 아이디어를 한 눈에 볼 수 있도록 핵심을 요약한 세련된 과제 보고서 타이틀 (예: 'IoT 기반 시니어 돌봄 서비스의 사용자 수용성 분석' 등)"
        },
        isVague: {
          type: Type.BOOLEAN,
          description: "사용자의 제출 내용이 너무 부실하거나, 장난식이거나, 아예 무슨 내용인지 파악하기 어려운 경우 true로 설정."
        },
        vagueResponseQuestions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "isVague가 true인 경우 사용자에게 구체적인 요구사항을 묻는 질문 3가지. (isVague가 false인 경우 빈 배열)"
        },
        coreValue: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "이 아이디어가 추구하는 학문적/실천적 핵심 강점 또는 장점 한 줄 요약 및 격려"
            },
            suggestion: {
              type: Type.STRING,
              description: "이 아이디어를 더욱 고도화하거나, 타 학문적 또는 실천적 가치와 융합하여 발전시킬 수 있는 참신한 진화 방향성 제언"
            }
          },
          required: ["summary", "suggestion"]
        },
        flaws: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: "치명적인 약점/허점의 핵심 주제어 (예: '소비자 거부감에 대한 비현실적 단순화', '기술적 실현성 분석 누락' 등)"
              },
              description: {
                type: Type.STRING,
                description: "조교의 매서운 어조로 논리적 비약이나 약점을 조목조목 짚고 상세하게 꾸짖으며 고지하는 설명"
              },
              question: {
                type: Type.STRING,
                description: "질의응답 및 토론 시간에 교수님이나 날카로운 동기들에게 즉석에서 받을 만한 공격적인 핵심 역질문"
              }
            },
            required: ["title", "description", "question"]
          },
          description: "교수님이 지적할 법한 논리적 취약성 최소 3가지 항목"
        },
        cheatCodes: {
          type: Type.OBJECT,
          properties: {
            theories: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: "과제의 이론적 백그라운드가 되어줄 학술 이론, 마케팅 프레임워크 또는 핵심 키워드명"
                  },
                  description: {
                    type: Type.STRING,
                    description: "해당 이론이 이 과제에 어떻게 적용될 수 있으며 논리 구조를 어떻게 메워줄 수 있는지에 대한 설명"
                  }
                },
                required: ["name", "description"]
              },
              description: "추천하고 싶은 핵심 학술 이론 및 프레임워크 2~3가지"
            },
            searchQueries: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "검색에 그대로 사용할 수 있는 최적화된 검색 키워드 조합 3가지 (예: '[키워드] + [이론] 학문연구', '[주제어] 선행연구 DBpia')"
            }
          },
          required: ["theories", "searchQueries"]
        }
      },
      required: ["title", "isVague", "vagueResponseQuestions", "coreValue", "flaws", "cheatCodes"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.8,
      },
    });

    const reportText = response.text;
    if (!reportText) {
      throw new Error("Gemini API가 빈 응답을 반환했습니다.");
    }

    const parsedReport = JSON.parse(reportText);
    res.json(parsedReport);
  } catch (error: any) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: error.message || "과제 검토 도중 예상치 못한 오류가 발생했습니다." });
  }
});

// 2. Endpoint for ongoing conversation / refinement (Chatbot)
app.post("/api/chat", async (req, res) => {
  try {
    const { report, history, userMessage } = req.body;

    if (!userMessage || userMessage.trim() === "") {
      return res.status(400).json({ error: "메시지가 공백입니다." });
    }

    const ai = getGenAI();

    // Context format for Gemini
    const reportContext = `
[사용자 과제 세부사항]
- 과제/프로젝트 내용: ${report.userIdea || "제출된 아이디어"}
- 카테고리: ${report.category || "미지정"}
- 분석된 보고서 타이틀: ${report.title}

[기존 조교의 진단 보고서 피드백 내용]
1. 핵심가치 및 발전 방향:
   - 강점: ${report.coreValue?.summary || "없음"}
   - 발전 방향: ${report.coreValue?.suggestion || "없음"}

2. 조교가 지적한 치명적인 약점(허점들):
${(report.flaws || []).map((f: any, i: number) => `   - 허점 ${i + 1}: ${f.title}\n     설명: ${f.description}\n     예상 질문: ${f.question}`).join("\n")}

3. 참고 이론 및 검색어:
   - 학술 이론: ${(report.cheatCodes?.theories || []).map((t: any) => `${t.name}: ${t.description}`).join(", ")}
   - 권장 검색 키워드: ${(report.cheatCodes?.searchQueries || []).join(", ")}
`;

    const systemPrompt = `당신은 대학생 사용자의 과제에 대해 냉철하지만 따뜻하고 진지하게 도움을 주고자 노력하는 대학원생 지도조교(Critical Partner)입니다.
앞서 분석한 과제 피드백 내용([기존 조교의 진단 보고서 피드백 내용])을 완벽하게 기억하고 있으며, 사용자가 이에 대해 심화 질문을 하거나, 허점을 극복하기 위한 대안을 들고 왔을 때 함께 머리를 맞대고 발전을 꾀해야 합니다.

[작성 수칙]
1. 조교다운 어조와 깊이: 단순히 듣기 좋은 가짜 보완 대신, "그런 대안보다는 학문적 정합성을 위해 이런 식의 수정이 필요합니다", "그 부분은 아까 지적했던 2번 허점을 완전히 해결하기는 어렵네요" 같은 타협 없는 객관성과 대안 수립의 디테일을 유지하세요.
2. 실질적인 방법 가제시: 사용자가 어떻게 수정해야 점수를 더 잘 받을 수 있을지 예시 문구(예: '이렇게 발표자료의 한 문장을 수정하면 좋습니다')나 구체적인 도표 항목 구상 등을 아주 구체적으로 가이드해 주세요.
3. 친근한 고학력 조교의 톤: 지적이고 설득력 있으면서도 질문에 대해 명쾌하게 설명해주는 스타일입니다.`;

    const chatMessages: any[] = [];
    
    // Format the system instruction and context
    chatMessages.push({
      role: 'user',
      parts: [{ text: `아래는 지금까지 우리가 함께 분석한 보고서 피드백 컨텍스트입니다:\n${reportContext}\n\n지금부터 대학원생 조교 역할을 충실히 인지하여 대화를 이어가 주세요.` }]
    });

    // Append pre-existing conversation history if any
    if (history && history.length > 0) {
      history.forEach((msg: any) => {
        chatMessages.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        });
      });
    }

    // Append the last message
    chatMessages.push({
      role: 'user',
      parts: [{ text: userMessage }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatMessages,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.75,
      },
    });

    const reply = response.text || "죄송합니다. 현재 조교의 답변을 생성하는 도중 오류가 발생했습니다. 다시 시도해 주세요.";
    res.json({ content: reply });
  } catch (error: any) {
    console.error("Chat Error:", error);
    res.status(500).json({ error: error.message || "답변을 정형화하는 과정에서 에러가 발생했습니다." });
  }
});

// Serve static assets in production
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// Bind to port 3000 on general host
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Critical Partner Server operating on port ${PORT}`);
});
