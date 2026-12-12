export const HELPER_DATA = {
  siteTitle: "AI Helper",
  helper: {
    title: "AI Helper",
    subtitle: "Ask a question, pick a starter prompt, or type /topics",
    welcomeMessage:
      "Hi! I am your AI helper. Ask a question, pick a starter prompt below, or type /topics to browse available subjects.",
    fallbackMessage: "",
    starters: [
      "How do I get started?",
      "What can you do?",
      "How does local matching work?",
      "How do I add topics?",
      "/topics",
    ],
  },
  knowledgeBase: [
    {
      id: "getting-started",
      title: "Getting Started",
      keywords: ["start", "begin", "setup", "install", "how", "guide", "first", "step"],
      answer:
        "You can get started by picking one of the starter prompts below, typing /topics to see all subjects, or asking a direct question.",
      url: "#guides",
    },
    {
      id: "features",
      title: "Features & Capabilities",
      keywords: [
        "feature",
        "features",
        "what",
        "can",
        "do",
        "tool",
        "tools",
        "command",
        "commands",
      ],
      answer:
        "This helper answers questions locally using your knowledge base entries, provides topic links, and supports /topics and /help.",
      url: "#features",
    },
    {
      id: "local-architecture",
      title: "Zero-API-Key Local Architecture",
      keywords: [
        "local",
        "offline",
        "api",
        "key",
        "keys",
        "openai",
        "gemini",
        "chatgpt",
        "server",
        "backend",
        "browser",
        "client",
      ],
      answer:
        "Everything runs directly in the browser using local JavaScript modules and your knowledgeBase array—no external LLM API keys or backend servers are required.",
      url: "#architecture",
    },
    {
      id: "matching-scoring",
      title: "Keyword Matching & Scoring",
      keywords: [
        "match",
        "matching",
        "score",
        "scoring",
        "keyword",
        "keywords",
        "token",
        "tokenize",
        "search",
        "find",
      ],
      answer:
        "Questions are tokenized into lowercase terms and scored against entry keywords, titles, and answers so the closest matching topic is returned.",
      url: "#matching",
    },
    {
      id: "customize-knowledge",
      title: "Adding & Editing Knowledge Entries",
      keywords: [
        "add",
        "edit",
        "update",
        "customize",
        "custom",
        "entry",
        "entries",
        "knowledge",
        "knowledgebase",
        "topic",
        "topics",
        "data",
      ],
      answer:
        "Open data.js and add a new object to knowledgeBase with id, title, keywords, answer, and an optional url—then reload the page to make it searchable.",
      url: "#customize",
    },
    {
      id: "slash-commands",
      title: "Slash Commands & Chat Controls",
      keywords: [
        "slash",
        "command",
        "commands",
        "topics",
        "clear",
        "reset",
        "new",
        "chat",
        "starter",
        "starters",
      ],
      answer:
        "Type /topics or /help to list every knowledgeBase entry and its answer, click a starter chip for quick prompts, or click New Chat to reset the conversation.",
      url: "#commands",
    },
    {
      id: "support",
      title: "Help & Support",
      keywords: ["help", "support", "contact", "issue", "problem", "error", "stuck", "human"],
      answer:
        "If something does not match what you need, try rephrasing with key terms or type /topics to browse available subjects.",
      url: "#support",
    },
  ],
};

export function getHelperData() {
  return structuredClone(HELPER_DATA);
}
