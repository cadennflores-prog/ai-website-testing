export const FALLBACK_KNOWLEDGE = [
  {
    id: "getting-started",
    title: "Getting Started",
    keywords: ["start", "begin", "setup", "install", "how", "guide", "first", "step"],
    answer:
      "You can get started by reviewing the Getting Started guide and following the setup steps in order.",
    url: "#guides",
  },
  {
    id: "features",
    title: "Features & Capabilities",
    keywords: ["feature", "features", "what", "can", "do", "tool", "tools"],
    answer:
      "This page highlights key features, setup guides, and quick support options for visitors.",
    url: "#features",
  },
  {
    id: "support",
    title: "Help & Support",
    keywords: ["help", "support", "contact", "issue", "problem", "error", "stuck", "human"],
    answer:
      "If you hit a snag or need extra assistance, head to the Support section for help options.",
    url: "#support",
  },
];

function tokenize(text = "") {
  return String(text)
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .map((token) => token.trim())
    .filter((token) => token.length > 1);
}

export function findHelperReply(question, entries = FALLBACK_KNOWLEDGE, fallbackMessage = "") {
  const queryTokens = tokenize(question);
  if (queryTokens.length === 0) {
    return {
      text: "Ask a question with a keyword like features, guides, or support and I will find the closest match.",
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
      ? `I could not find an exact match for "${question}". Try asking about: ${topicList}.`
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

export async function loadHelperData(dataUrl = "./data.json") {
  try {
    const response = await fetch(dataUrl, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const json = await response.json();
    const entries = Array.isArray(json.knowledgeBase) && json.knowledgeBase.length > 0
      ? json.knowledgeBase
      : FALLBACK_KNOWLEDGE;

    return {
      title: json.helper?.title || "Site Helper",
      placeholder: json.helper?.placeholder || "Ask about this site...",
      welcomeMessage:
        json.helper?.welcomeMessage ||
        "Hi! Ask me about features, guides, or support and I will find the matching info on this page.",
      fallbackMessage: json.helper?.fallbackMessage || "",
      entries,
    };
  } catch {
    return {
      title: "Site Helper",
      placeholder: "Ask about this site...",
      welcomeMessage:
        "Hi! Ask me about features, guides, or support and I will find the matching info on this page.",
      fallbackMessage: "",
      entries: FALLBACK_KNOWLEDGE,
    };
  }
}

export async function initSiteHelper({
  dataUrl = "./data.json",
  title,
  placeholder,
  welcomeMessage,
  fallbackMessage,
  entries,
} = {}) {
  if (document.getElementById("site-helper-widget-host")) {
    return;
  }

  const loaded = Array.isArray(entries) && entries.length > 0
    ? {
        title: title || "Site Helper",
        placeholder: placeholder || "Ask about this site...",
        welcomeMessage:
          welcomeMessage ||
          "Hi! Ask me about features, guides, or support and I will find the matching info on this page.",
        fallbackMessage: fallbackMessage || "",
        entries,
      }
    : await loadHelperData(dataUrl);

  const finalTitle = title || loaded.title;
  const finalPlaceholder = placeholder || loaded.placeholder;
  const finalWelcome = welcomeMessage || loaded.welcomeMessage;
  const finalFallback = fallbackMessage || loaded.fallbackMessage;
  const finalEntries = loaded.entries;

  const host = document.createElement("div");
  host.id = "site-helper-widget-host";
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      .launcher {
        position: fixed;
        right: 18px;
        bottom: 18px;
        z-index: 2147483647;
        padding: 11px 16px;
        border: 0;
        border-radius: 999px;
        background: #0f172a;
        color: #f8fafc;
        font: 600 14px/1 system-ui, -apple-system, sans-serif;
        cursor: pointer;
        box-shadow: 0 12px 28px rgba(15, 23, 42, 0.22);
      }

      .panel {
        position: fixed;
        right: 18px;
        bottom: 68px;
        z-index: 2147483647;
        width: 350px;
        max-width: calc(100vw - 24px);
        height: 430px;
        max-height: 75vh;
        display: none;
        flex-direction: column;
        background: #ffffff;
        color: #0f172a;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        overflow: hidden;
        font: 14px/1.45 system-ui, -apple-system, sans-serif;
        box-shadow: 0 20px 45px rgba(15, 23, 42, 0.22);
      }

      .panel.open {
        display: flex;
      }

      .header {
        padding: 12px 14px;
        background: #0f172a;
        color: #f8fafc;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .close {
        background: transparent;
        border: 0;
        color: inherit;
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
        padding: 0 4px;
      }

      .messages {
        flex: 1;
        padding: 12px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .bubble {
        padding: 9px 12px;
        border-radius: 10px;
        max-width: 86%;
        white-space: pre-wrap;
        word-break: break-word;
      }

      .user {
        align-self: flex-end;
        background: #2563eb;
        color: #ffffff;
      }

      .assistant {
        align-self: flex-start;
        background: #f1f5f9;
        color: #0f172a;
      }

      .link {
        display: inline-block;
        margin-top: 6px;
        color: #2563eb;
        font-weight: 600;
        text-decoration: none;
      }

      .link:hover {
        text-decoration: underline;
      }

      .composer {
        display: flex;
        border-top: 1px solid #e2e8f0;
      }

      .composer input {
        flex: 1;
        padding: 10px 12px;
        border: 0;
        outline: none;
        font: inherit;
      }

      .composer button {
        padding: 10px 14px;
        border: 0;
        background: #0f172a;
        color: #f8fafc;
        font: 600 13px/1 system-ui, -apple-system, sans-serif;
        cursor: pointer;
      }
    </style>

    <button class="launcher" type="button">${finalTitle}</button>
    <section class="panel" aria-label="${finalTitle}">
      <div class="header">
        <span>${finalTitle}</span>
        <button class="close" type="button" aria-label="Close helper">&times;</button>
      </div>
      <div class="messages"></div>
      <form class="composer">
        <input type="text" placeholder="${finalPlaceholder}" required />
        <button type="submit">Ask</button>
      </form>
    </section>
  `;

  const launcher = shadow.querySelector(".launcher");
  const closeBtn = shadow.querySelector(".close");
  const panel = shadow.querySelector(".panel");
  const messagesEl = shadow.querySelector(".messages");
  const form = shadow.querySelector(".composer");
  const input = shadow.querySelector("input");

  launcher.addEventListener("click", () => panel.classList.toggle("open"));
  closeBtn.addEventListener("click", () => panel.classList.remove("open"));

  function appendMessage(role, text, entry = null) {
    const bubble = document.createElement("div");
    bubble.className = `bubble ${role}`;
    bubble.appendChild(document.createTextNode(text));

    if (entry && entry.url) {
      bubble.appendChild(document.createElement("br"));
      const anchor = document.createElement("a");
      anchor.className = "link";
      anchor.href = entry.url;
      anchor.textContent = `Open ${entry.title}`;
      bubble.appendChild(anchor);
    }

    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  appendMessage("assistant", finalWelcome);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    input.value = "";

    appendMessage("user", question);
    const result = findHelperReply(question, finalEntries, finalFallback);
    appendMessage("assistant", result.text, result.entry);
  });
}
