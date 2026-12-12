import { getHelperData } from "./data.js";

function tokenize(text = "") {
  return String(text)
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .map((token) => token.trim())
    .filter((token) => token.length > 1);
}

export function findHelperReply(question, entries = [], fallbackMessage = "") {
  const queryTokens = tokenize(question);
  if (queryTokens.length === 0) {
    return {
      text: "Ask a question using key words or type /topics to see available subjects.",
      entry: null,
    };
  }

  let bestEntry = null;
  let bestScore = 0;

  for (const entry of entries) {
    const corpusTokens = new Set([
      ...tokenize(entry.title),
      ...tokenize(entry.answer),
      ...(Array.isArray(entry.keywords) ? entry.keywords.map((k) => String(k).toLowerCase()) : []),
    ]);

    let score = 0;
    for (const token of queryTokens) {
      if (corpusTokens.has(token)) {
        score += 2;
      } else {
        for (const known of corpusTokens) {
          if (known.startsWith(token) || token.startsWith(known)) {
            score += 1;
            break;
          }
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (!bestEntry || bestScore === 0) {
    const topicList = entries.map((e) => e.title).join(", ");
    const defaultMsg = topicList
      ? `I could not find a direct match for "${question}". Available topics: ${topicList}.`
      : "I could not find a matching answer for that question.";
    return {
      text: fallbackMessage || defaultMsg,
      entry: null,
    };
  }

  return {
    text: bestEntry.answer,
    entry: bestEntry,
  };
}

function formatCommandReply(commandText, entries) {
  const cmd = commandText.trim().toLowerCase();
  if (cmd === "/topics" || cmd === "/help") {
    const list = entries.map((entry) => `- ${entry.title}: ${entry.answer}`).join("\n");
    return {
      text: list || "No topics configured yet.",
      entry: null,
    };
  }
  return null;
}

export async function initHelperApp(overrides = {}) {
  const titleEl = document.getElementById("helper-title");
  const subtitleEl = document.getElementById("helper-subtitle");
  const chatLogEl = document.getElementById("chat-log");
  const starterRowEl = document.getElementById("starter-row");
  const formEl = document.getElementById("prompt-form");
  const inputEl = document.getElementById("prompt-input");
  const clearBtnEl = document.getElementById("clear-btn");

  if (!chatLogEl || !formEl || !inputEl) {
    return;
  }

  const baseData = getHelperData();
  const entries =
    Array.isArray(overrides.entries) && overrides.entries.length > 0
      ? overrides.entries
      : baseData.knowledgeBase;
  const starters =
    Array.isArray(overrides.starters) && overrides.starters.length > 0
      ? overrides.starters
      : baseData.helper.starters;
  const title = overrides.title || baseData.helper.title || baseData.siteTitle || "AI Helper";
  const subtitle =
    overrides.subtitle ||
    baseData.helper.subtitle ||
    "Ask a question, pick a starter prompt, or type /topics";
  const welcomeMessage =
    overrides.welcomeMessage ||
    baseData.helper.welcomeMessage ||
    "Hi! I am your AI helper. Ask a question or pick a prompt below to get started.";
  const fallbackMessage = overrides.fallbackMessage ?? baseData.helper.fallbackMessage ?? "";

  if (titleEl) titleEl.textContent = title;
  if (subtitleEl) subtitleEl.textContent = subtitle;

  function appendBubble(role, text, entry = null) {
    const bubble = document.createElement("div");
    bubble.className = `message ${role}`;
    bubble.appendChild(document.createTextNode(text));

    if (entry && entry.url) {
      bubble.appendChild(document.createElement("br"));
      const link = document.createElement("a");
      link.className = "message-link";
      link.href = entry.url;
      link.textContent = `Open ${entry.title}`;
      bubble.appendChild(link);
    }

    chatLogEl.appendChild(bubble);
    chatLogEl.scrollTop = chatLogEl.scrollHeight;
  }

  function resetConversation() {
    chatLogEl.innerHTML = "";
    appendBubble("assistant", welcomeMessage);
  }

  if (starterRowEl) {
    starterRowEl.innerHTML = "";
    for (const starterText of starters) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "starter-chip";
      chip.textContent = starterText;
      chip.addEventListener("click", () => {
        handleQuestion(starterText);
      });
      starterRowEl.appendChild(chip);
    }
  }

  function handleQuestion(rawQuestion) {
    const question = String(rawQuestion || "").trim();
    if (!question) return;

    appendBubble("user", question);

    const commandReply = formatCommandReply(question, entries);
    if (commandReply) {
      appendBubble("assistant", commandReply.text, commandReply.entry);
      return;
    }

    const reply = findHelperReply(question, entries, fallbackMessage);
    appendBubble("assistant", reply.text, reply.entry);
  }

  if (clearBtnEl) {
    clearBtnEl.addEventListener("click", resetConversation);
  }

  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = inputEl.value.trim();
    if (!text) return;
    inputEl.value = "";
    handleQuestion(text);
  });

  resetConversation();
}
