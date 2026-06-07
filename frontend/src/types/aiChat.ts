export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
};

export type ChatRequest = {
  message: string;
  history?: { role: string; content: string }[];
};

export type ChatResponse = {
  reply: string;
};
