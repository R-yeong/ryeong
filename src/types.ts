export interface FeedbackReport {
  id: string;
  title: string; // Brief summary or user's title
  userIdea: string;
  category: string;
  targetAudience: string;
  constraints: string;
  createdAt: string;

  // Structured parsed sections
  coreValue: {
    summary: string;
    suggestion: string;
  };
  flaws: Array<{
    title: string;
    description: string;
    question: string;
  }>;
  cheatCodes: {
    theories: Array<{
      name: string;
      description: string;
    }>;
    searchQueries: string[];
  };

  // Raw Markdown if backup is needed
  rawContent?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface SavedHistory {
  id: string;
  title: string;
  userIdea: string;
  category: string;
  createdAt: string;
  report: FeedbackReport;
  chatHistory: ChatMessage[];
}
