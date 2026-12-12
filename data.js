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
      "Where can I get help?",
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
