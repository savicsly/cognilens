(function () {
  "use strict";

  const AppState = {
    cogniLensUI: null,
    resultOverlay: null,
    selectedText: "",
    selectionRange: null,
    promptSession: null,
    isCreatingSession: false,
    userSettings: {
      theme: "purple",
      quickMode: false,
      autoExpand: false,
    },
  };

  const IconUrls = {
    logo: () => chrome.runtime.getURL("logo.png"),
    summarize: () => chrome.runtime.getURL("icons/summerize.jpg"),
    simplify: () => chrome.runtime.getURL("icons/simplified.jpg"),
    expand: () => chrome.runtime.getURL("icons/expanded.jpg"),
    ask: () => chrome.runtime.getURL("icons/ask.jpg"),
    translate: () => chrome.runtime.getURL("icons/translate.jpg"),
    tone: () => chrome.runtime.getURL("icons/tone.jpg"),
    define: () => chrome.runtime.getURL("icons/definition.jpg"),
    rewrite: () => chrome.runtime.getURL("icons/rewrite.jpg"),
    available: () => chrome.runtime.getURL("icons/available.jpg"),
    unavailable: () => chrome.runtime.getURL("icons/unavailable.jpg"),
  };

  const UITemplates = {
    createMainPopup() {
      const isAIAvailable = typeof LanguageModel !== "undefined";
      const statusIcon = isAIAvailable
        ? IconUrls.available()
        : IconUrls.unavailable();
      const statusClass = isAIAvailable ? "online" : "offline";
      const statusTitle = isAIAvailable
        ? "AI features ready"
        : "AI features not available";
      const statusAlt = isAIAvailable ? "AI Available" : "AI Unavailable";

      return `
        <div class="cognilens-header">
          <img class="cognilens-logo" src="${IconUrls.logo()}" alt="CogniLens Logo" />
          <div class="header-status">
            <img src="${statusIcon}" alt="${statusAlt}" class="ai-status-indicator ${statusClass}" title="${statusTitle}" />
          </div>
        </div>
        ${
          !isAIAvailable
            ? '<div class="ai-warning">AI features need Chrome 128+ with enabled flags</div>'
            : ""
        }
        <div class="cognilens-actions">
          ${this.createActionButton(
            "summarize",
            "Get a concise summary",
            IconUrls.summarize(),
            "Summarize"
          )}
          ${this.createActionButton(
            "simplify",
            "Simplify language",
            IconUrls.simplify(),
            "Simplify"
          )}
          ${this.createActionButton(
            "expand",
            "Get detailed explanation",
            IconUrls.expand(),
            "Expand"
          )}
          ${this.createActionButton(
            "ask",
            "Ask questions",
            IconUrls.ask(),
            "Ask"
          )}
          ${this.createActionButton(
            "translate",
            "Translate text",
            IconUrls.translate(),
            "Translate"
          )}
          ${this.createActionButton(
            "tone",
            "Analyze tone & sentiment",
            IconUrls.tone(),
            "Tone"
          )}
          ${this.createActionButton(
            "define",
            "Get definitions",
            IconUrls.define(),
            "Define"
          )}
          ${this.createActionButton(
            "rewrite",
            "Rewrite in different style",
            IconUrls.rewrite(),
            "Rewrite"
          )}
        </div>
      `;
    },

    createActionButton(action, title, iconUrl, label) {
      return `
        <button class="cognilens-btn" data-action="${action}" title="${title}">
          <img src="${iconUrl}" alt="${label}" class="icon-img" />
          <span class="label">${label}</span>
        </button>
      `;
    },

    createResultOverlay(title, content, isInput = false, inputType = "text") {
      let inputHTML = "";
      if (isInput) {
        inputHTML = this.createInputSection(inputType);
      }

      return `
        <div class="cognilens-result-container">
          <div class="cognilens-result-header">
            <h3>${title}</h3>
            <button class="cognilens-close-btn">✕</button>
          </div>
          <div class="cognilens-result-content">
            ${
              isInput
                ? inputHTML
                : '<div class="cognilens-loading">Analyzing with AI...</div>'
            }
          </div>
          ${!isInput ? '<button class="cognilens-copy-btn">Copy</button>' : ""}
        </div>
      `;
    },

    createInputSection(inputType) {
      switch (inputType) {
        case "textarea":
          return `
            <textarea class="cognilens-input" placeholder="Type your question here..."></textarea>
            <button class="cognilens-submit-btn">Submit</button>
          `;
        case "select":
          return `
            <select class="cognilens-select">
              <option value="">Select language...</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="it">Italian</option>
              <option value="pt">Portuguese</option>
              <option value="ja">Japanese</option>
              <option value="zh">Chinese</option>
              <option value="ko">Korean</option>
              <option value="ar">Arabic</option>
              <option value="hi">Hindi</option>
            </select>
            <button class="cognilens-submit-btn">Translate</button>
          `;
        case "rewrite-select":
          return `
            <select class="cognilens-select">
              <option value="">Select style...</option>
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="academic">Academic</option>
              <option value="creative">Creative</option>
              <option value="concise">Concise</option>
              <option value="elaborate">Elaborate</option>
            </select>
            <button class="cognilens-submit-btn">Rewrite</button>
          `;
        default:
          return "";
      }
    },
  };

  const AIManager = {
    async checkStatus() {
      const status = {
        languageModelAvailable: typeof LanguageModel !== "undefined",
        summarizerAvailable: typeof Summarizer !== "undefined",
        rewriterAvailable: typeof Rewriter !== "undefined",
        translatorAvailable: typeof Translator !== "undefined",
      };

      if (typeof LanguageModel !== "undefined") {
        try {
          const availability = await LanguageModel.availability({
            expectedInputs: [{ type: "text", languages: ["en"] }],
            expectedOutputs: [{ type: "text", languages: ["en"] }],
          });
          status.languageModelAvailability = availability;
        } catch (err) {
          status.languageModelError = err.message;
        }
      }

      return status;
    },

    async ensureSession() {
      if (AppState.promptSession) {
        return AppState.promptSession;
      }

      if (AppState.isCreatingSession) {
        let attempts = 0;
        while (AppState.isCreatingSession && attempts < 20) {
          await new Promise((resolve) => setTimeout(resolve, 500));
          attempts++;
        }

        if (AppState.promptSession) {
          return AppState.promptSession;
        } else if (attempts >= 20) {
          throw new Error("Session creation timeout - please try again");
        }
      }

      if (typeof LanguageModel === "undefined") {
        throw new Error("LanguageModel API not available");
      }

      try {
        AppState.isCreatingSession = true;
        AppState.promptSession = await LanguageModel.create({
          temperature: 0.7,
          topK: 3,
          expectedInputs: [{ type: "text", languages: ["en"] }],
          expectedOutputs: [{ type: "text", languages: ["en"] }],
          monitor(m) {
            m.addEventListener("downloadprogress", (e) => {
              UIHandlers.showToast(
                `Downloading AI model: ${Math.round(e.loaded * 100)}%`
              );
            });
          },
        });

        return AppState.promptSession;
      } finally {
        AppState.isCreatingSession = false;
      }
    },

    async initialize() {
      try {
        if (typeof LanguageModel !== "undefined") {
          const availability = await LanguageModel.availability({
            expectedInputs: [{ type: "text", languages: ["en"] }],
            expectedOutputs: [{ type: "text", languages: ["en"] }],
          });

          if (availability === "unavailable") {
            NotificationManager.showAISetup(
              "language_model_unavailable",
              "Model unavailable"
            );
            return;
          }

          if (availability === "downloadable") {
            NotificationManager.showAISetup(
              "model_downloading",
              "Model will download when you first use CogniLens"
            );
          } else if (availability === "downloading") {
            NotificationManager.showAISetup(
              "model_downloading",
              "Model is downloading"
            );
            return;
          } else if (availability === "ready") {
            try {
              AppState.promptSession = await LanguageModel.create({
                temperature: 0.7,
                topK: 3,
                expectedInputs: [{ type: "text", languages: ["en"] }],
                expectedOutputs: [{ type: "text", languages: ["en"] }],
                monitor(m) {
                  m.addEventListener("downloadprogress", (e) => {
                    UIHandlers.showToast(
                      `Downloading AI model: ${Math.round(e.loaded * 100)}%`
                    );
                  });
                },
              });
            } catch (sessionError) {
              NotificationManager.showAISetup(
                "session_creation_failed",
                sessionError.message
              );
              return;
            }
          }
        } else {
          NotificationManager.showAISetup("chrome_not_available");
          return;
        }
      } catch (err) {
        NotificationManager.showAISetup("initialization_error", err.message);
      }
    },
  };

  const SettingsManager = {
    async load() {
      try {
        const result = await chrome.storage.sync.get([
          "theme",
          "quickMode",
          "autoExpand",
        ]);
        AppState.userSettings = { ...AppState.userSettings, ...result };
        this.applyTheme(AppState.userSettings.theme);
      } catch (err) {
        // Silent fail for production
      }
    },

    applyTheme(theme) {
      document.documentElement.setAttribute("data-cognilens-theme", theme);
    },

    initListeners() {
      chrome.storage.onChanged.addListener((changes) => {
        if (changes.theme) {
          AppState.userSettings.theme = changes.theme.newValue;
          this.applyTheme(AppState.userSettings.theme);
        }
        if (changes.quickMode) {
          AppState.userSettings.quickMode = changes.quickMode.newValue;
        }
        if (changes.autoExpand) {
          AppState.userSettings.autoExpand = changes.autoExpand.newValue;
        }
      });
    },
  };

  const NotificationManager = {
    showAISetup(reason = "general", details = "") {
      if (document.querySelector(".cognilens-ai-setup-notification")) return;

      const messages = {
        chrome_not_available: {
          title: "Chrome AI Not Found",
          description:
            "Chrome AI APIs are not available. You may need to update Chrome or enable flags.",
          needsRestart: false,
        },
        language_model_unavailable: {
          title: "Language Model Unavailable",
          description: `Language model is not available. Reason: ${details}`,
          needsRestart: true,
        },
        model_downloading: {
          title: "AI Model Downloading",
          description: `The AI model is being downloaded. This may take a few minutes. ${details}`,
          needsRestart: false,
        },
        session_creation_failed: {
          title: "AI Session Failed",
          description: `Failed to create AI session: ${details}`,
          needsRestart: true,
        },
        initialization_error: {
          title: "AI Initialization Error",
          description: `Error during AI setup: ${details}`,
          needsRestart: true,
        },
        general: {
          title: "CogniLens Setup Required",
          description:
            "Chrome AI features need to be enabled for CogniLens to work.",
          needsRestart: false,
        },
      };

      const message = messages[reason] || messages.general;

      const notification = document.createElement("div");
      notification.className = "cognilens-ai-setup-notification";
      notification.innerHTML = `
        <div class="ai-setup-content">
          <div class="ai-setup-header">
            <span class="ai-setup-icon">🤖</span>
            <span class="ai-setup-title">${message.title}</span>
            <button class="ai-setup-close">×</button>
          </div>
          <div class="ai-setup-body">
            <p>${message.description}</p>
            ${
              message.needsRestart
                ? '<div class="restart-warning">🔄 <strong>Complete Chrome restart required!</strong> Close all Chrome windows and reopen.</div>'
                : ""
            }
            <div class="ai-setup-steps">
              <div class="setup-step">
                <span class="step-number">1</span>
                <span>Update to Chrome 128+</span>
              </div>
              <div class="setup-step">
                <span class="step-number">2</span>
                <span>Type chrome://flags in address bar</span>
              </div>
              <div class="setup-step">
                <span class="step-number">3</span>
                <span>Enable AI flags</span>
              </div>
              <div class="setup-step">
                <span class="step-number">4</span>
                <span><strong>Restart Chrome completely</strong></span>
              </div>
            </div>
            <div class="ai-setup-actions">
              <button class="setup-btn copy-flags-btn">
                Copy Chrome Flags URL
              </button>
              <button class="setup-btn secondary" onclick="this.closest('.cognilens-ai-setup-notification').remove()">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(notification);

      setTimeout(() => {
        if (notification && notification.parentNode) {
          notification.remove();
        }
      }, 15000);

      notification
        .querySelector(".ai-setup-close")
        .addEventListener("click", () => {
          notification.remove();
        });

      notification
        .querySelector(".copy-flags-btn")
        .addEventListener("click", () => {
          this.copyFlagsInstructions();
        });

      notification.addEventListener("click", (e) => {
        if (e.target === notification) {
          notification.remove();
        }
      });
    },

    copyFlagsInstructions() {
      const flagsText = `Chrome AI Setup Instructions:

1. Copy this URL: chrome://flags
2. Paste it in your address bar and press Enter
3. Enable these flags:
   - #prompt-api-for-gemini-nano → Enabled
   - #enable-ai-api → Enabled
   - #summarization-api-for-gemini-nano → Enabled
   - #rewriter-api-for-gemini-nano → Enabled
4. ⚠️ IMPORTANT: Restart Chrome COMPLETELY (close all windows)
5. Reload this page to test CogniLens

Flags URL: chrome://flags

Note: If you've already enabled flags but still see errors, you MUST completely restart Chrome. Just refreshing the page won't work!`;

      navigator.clipboard
        .writeText(flagsText)
        .then(() => {
          UIHandlers.showToast(
            "Setup instructions copied! Remember to restart Chrome completely after enabling flags."
          );
        })
        .catch(() => {
          const textArea = document.createElement("textarea");
          textArea.value = flagsText;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand("copy");
          document.body.removeChild(textArea);
          UIHandlers.showToast(
            "Setup instructions copied! Remember to restart Chrome completely after enabling flags."
          );
        });
    },
  };

  const UIHandlers = {
    showToast(message) {
      const existingToast = document.querySelector(".cognilens-toast");
      if (existingToast) existingToast.remove();

      const toast = document.createElement("div");
      toast.className = "cognilens-toast";
      toast.textContent = message;
      document.body.appendChild(toast);

      setTimeout(() => {
        toast.classList.add("show");
      }, 100);

      setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => {
          if (toast.parentNode) toast.remove();
        }, 300);
      }, 3000);
    },

    createUI() {
      const container = document.createElement("div");
      container.id = "cognilens-popup";
      container.className = "cognilens-popup";
      container.innerHTML = UITemplates.createMainPopup();

      container.querySelectorAll(".cognilens-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const action = btn.getAttribute("data-action");
          ActionHandlers.handle(action);
        });
      });

      return container;
    },

    createResultOverlay(title, content, isInput = false, inputType = "text") {
      const overlay = document.createElement("div");
      overlay.id = "cognilens-overlay";
      overlay.className = "cognilens-overlay";
      overlay.innerHTML = UITemplates.createResultOverlay(
        title,
        content,
        isInput,
        inputType
      );

      overlay
        .querySelector(".cognilens-close-btn")
        .addEventListener("click", () => {
          overlay.remove();
        });

      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) {
          overlay.remove();
        }
      });

      return overlay;
    },

    positionPopup(popup, rect) {
      const padding = 10;
      let top = rect.bottom + window.scrollY + padding;
      let left = rect.left + window.scrollX;

      const popupRect = popup.getBoundingClientRect();
      if (left + popupRect.width > window.innerWidth) {
        left = window.innerWidth - popupRect.width - padding;
      }

      if (top + popupRect.height > window.innerHeight + window.scrollY) {
        top = rect.top + window.scrollY - popupRect.height - padding;
      }

      popup.style.top = `${top}px`;
      popup.style.left = `${left}px`;
    },

    parseMarkdown(text) {
      if (!text) return text;

      let html = text
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/__(.*?)__/g, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/g, "<em>$1</em>")
        .replace(/_(.*?)_/g, "<em>$1</em>")
        .replace(/`(.*?)`/g, "<code>$1</code>")
        .replace(/^### (.*$)/gm, "<h3>$1</h3>")
        .replace(/^## (.*$)/gm, "<h2>$1</h2>")
        .replace(/^# (.*$)/gm, "<h1>$1</h1>")
        .replace(/^[-*] (.*$)/gm, "<li>$1</li>")
        .replace(/\n\n/g, "</p><p>")
        .replace(/\n/g, "<br>");

      html = html.replace(/(<li>.*<\/li>)/gs, "<ul>$1</ul>");
      html = html.replace(/<\/ul>\s*<ul>/g, "");

      return html;
    },

    updateResultContent(overlay, content) {
      const contentDiv = overlay.querySelector(".cognilens-result-content");
      const formattedContent = this.parseMarkdown(content);
      contentDiv.innerHTML = `<div class="result-text">${formattedContent}</div>`;

      const copyBtn = overlay.querySelector(".cognilens-copy-btn");
      if (copyBtn) {
        copyBtn.addEventListener("click", () => {
          navigator.clipboard.writeText(content);
          copyBtn.textContent = "Copied! ✓";
          setTimeout(() => {
            copyBtn.textContent = "Copy";
          }, 2000);
        });
      }
    },
  };

  const ActionHandlers = {
    async handle(action) {
      if (!AppState.selectedText) return;

      if (AppState.cogniLensUI) {
        AppState.cogniLensUI.remove();
        AppState.cogniLensUI = null;
      }

      if (typeof LanguageModel === "undefined") {
        this.handleFallback(action);
        return;
      }

      switch (action) {
        case "summarize":
          await this.summarize();
          break;
        case "simplify":
          await this.simplify();
          break;
        case "expand":
          await this.expand();
          break;
        case "ask":
          this.ask();
          break;
        case "translate":
          this.translate();
          break;
        case "tone":
          await this.toneAnalysis();
          break;
        case "define":
          await this.define();
          break;
        case "rewrite":
          this.rewrite();
          break;
      }
    },

    handleFallback(action) {
      const actionMessages = {
        summarize: {
          title: `<img src="${IconUrls.summarize()}" alt="Summarize" class="overlay-icon" /> Summary (AI Not Available)`,
          content: `Selected text: "${AppState.selectedText}"\n\n⚠️ AI-powered summarization requires Chrome AI features.\n\nTo enable AI features:\n1. Update to Chrome 128+\n2. Enable AI flags in chrome://flags\n3. Restart Chrome`,
        },
        simplify: {
          title: `<img src="${IconUrls.simplify()}" alt="Simplify" class="overlay-icon" /> Simplify (AI Not Available)`,
          content: `Selected text: "${AppState.selectedText}"\n\n⚠️ AI-powered simplification requires Chrome AI features.\n\nTo enable AI features:\n1. Update to Chrome 128+\n2. Enable AI flags in chrome://flags\n3. Restart Chrome`,
        },
        expand: {
          title: `<img src="${IconUrls.expand()}" alt="Expand" class="overlay-icon" /> Expand (AI Not Available)`,
          content: `Selected text: "${AppState.selectedText}"\n\n⚠️ AI-powered expansion requires Chrome AI features.\n\nTo enable AI features:\n1. Update to Chrome 128+\n2. Enable AI flags in chrome://flags\n3. Restart Chrome`,
        },
        define: {
          title: `<img src="${IconUrls.define()}" alt="Define" class="overlay-icon" /> Define (AI Not Available)`,
          content: `Selected text: "${AppState.selectedText}"\n\n⚠️ AI-powered definitions require Chrome AI features.\n\nTo enable AI features:\n1. Update to Chrome 128+\n2. Enable AI flags in chrome://flags\n3. Restart Chrome`,
        },
        tone: {
          title: `<img src="${IconUrls.tone()}" alt="Tone Analysis" class="overlay-icon" /> Tone Analysis (AI Not Available)`,
          content: `Selected text: "${AppState.selectedText}"\n\n⚠️ AI-powered tone analysis requires Chrome AI features.\n\nTo enable AI features:\n1. Update to Chrome 128+\n2. Enable AI flags in chrome://flags\n3. Restart Chrome`,
        },
      };

      const actionData = actionMessages[action] || {
        title: `<img src="${IconUrls.logo()}" alt="CogniLens" class="overlay-icon" /> CogniLens (AI Not Available)`,
        content: `Selected text: "${AppState.selectedText}"\n\n⚠️ This feature requires Chrome AI.\n\nTo enable AI features:\n1. Update to Chrome 128+\n2. Enable AI flags in chrome://flags\n3. Restart Chrome`,
      };

      const overlay = UIHandlers.createResultOverlay(
        actionData.title,
        actionData.content
      );
      document.body.appendChild(overlay);
    },

    async summarize() {
      const overlay = UIHandlers.createResultOverlay(
        `<img src="${IconUrls.summarize()}" alt="Summarize" class="overlay-icon" /> Summary`,
        ""
      );
      document.body.appendChild(overlay);

      try {
        let result;
        if (typeof Summarizer !== "undefined") {
          const summarizer = await Summarizer.create();
          result = await summarizer.summarize(AppState.selectedText);
        } else {
          const session = await AIManager.ensureSession();
          result = await session.prompt(
            `Summarize the following text in a clear, concise manner:\n\n${AppState.selectedText}`
          );
        }
        UIHandlers.updateResultContent(overlay, result);
      } catch (err) {
        UIHandlers.updateResultContent(
          overlay,
          `Error: ${err.message}\n\nTroubleshooting:\n- Ensure Chrome 128+ is installed\n- Enable AI flags in chrome://flags\n- Restart Chrome after enabling flags`
        );
      }
    },

    async simplify() {
      const overlay = UIHandlers.createResultOverlay(
        `<img src="${IconUrls.simplify()}" alt="Simplify" class="overlay-icon" /> Simplified`,
        ""
      );
      document.body.appendChild(overlay);

      try {
        let result;
        if (typeof Rewriter !== "undefined") {
          const rewriter = await Rewriter.create();
          result = await rewriter.rewrite(AppState.selectedText, {
            context:
              "Rewrite this text in simple, easy-to-understand language suitable for a 10th-grade reading level.",
          });
        } else {
          const session = await AIManager.ensureSession();
          result = await session.prompt(
            `Rewrite this text in simple, easy-to-understand language suitable for a 10th-grade reading level:\n\n${AppState.selectedText}`
          );
        }
        UIHandlers.updateResultContent(overlay, result);
      } catch (err) {
        UIHandlers.updateResultContent(
          overlay,
          `Error: ${err.message}\n\nTroubleshooting:\n- Ensure Chrome 128+ is installed\n- Enable AI flags in chrome://flags\n- Restart Chrome after enabling flags`
        );
      }
    },

    async expand() {
      const overlay = UIHandlers.createResultOverlay(
        `<img src="${IconUrls.expand()}" alt="Expand" class="overlay-icon" /> Expanded Info`,
        ""
      );
      document.body.appendChild(overlay);

      try {
        const session = await AIManager.ensureSession();
        const result = await session.prompt(
          `Provide a detailed explanation of: "${AppState.selectedText}". Include key principles, context, and a simple analogy if appropriate.`
        );
        UIHandlers.updateResultContent(overlay, result);
      } catch (err) {
        UIHandlers.updateResultContent(
          overlay,
          `Error: ${err.message}\n\nTroubleshooting:\n- Ensure Chrome 128+ is installed\n- Enable AI flags in chrome://flags\n- Restart Chrome after enabling flags`
        );
      }
    },

    ask() {
      const overlay = UIHandlers.createResultOverlay(
        `<img src="${IconUrls.ask()}" alt="Ask" class="overlay-icon" /> Ask a Question`,
        "",
        true,
        "textarea"
      );
      document.body.appendChild(overlay);

      const textarea = overlay.querySelector(".cognilens-input");
      const submitBtn = overlay.querySelector(".cognilens-submit-btn");

      submitBtn.addEventListener("click", async () => {
        const question = textarea.value.trim();
        if (!question) return;

        overlay.querySelector(".cognilens-result-content").innerHTML =
          '<div class="cognilens-loading">Analyzing with AI...</div>';

        try {
          const session = await AIManager.ensureSession();
          const result = await session.prompt(
            `Context: "${AppState.selectedText}"\n\nQuestion: ${question}\n\nProvide a clear, concise answer based on the context.`
          );
          UIHandlers.updateResultContent(overlay, result);
        } catch (err) {
          UIHandlers.updateResultContent(
            overlay,
            `Error: ${err.message}\n\nTroubleshooting:\n- Ensure Chrome 128+ is installed\n- Enable AI flags in chrome://flags\n- Restart Chrome after enabling flags`
          );
        }
      });
    },

    translate() {
      const overlay = UIHandlers.createResultOverlay(
        `<img src="${IconUrls.translate()}" alt="Translate" class="overlay-icon" /> Translate`,
        "",
        true,
        "select"
      );
      document.body.appendChild(overlay);

      const select = overlay.querySelector(".cognilens-select");
      const submitBtn = overlay.querySelector(".cognilens-submit-btn");

      submitBtn.addEventListener("click", async () => {
        const targetLang = select.value;
        if (!targetLang) return;

        overlay.querySelector(".cognilens-result-content").innerHTML =
          '<div class="cognilens-loading">Translating...</div>';

        try {
          let result;
          if (typeof Translator !== "undefined") {
            const translator = await Translator.create({
              sourceLanguage: "en",
              targetLanguage: targetLang,
            });
            result = await translator.translate(AppState.selectedText);
          } else {
            const session = await AIManager.ensureSession();
            result = await session.prompt(
              `Translate the following text to ${targetLang}:\n\n${AppState.selectedText}`
            );
          }
          UIHandlers.updateResultContent(overlay, result);
        } catch (err) {
          UIHandlers.updateResultContent(
            overlay,
            `Error: ${err.message}\n\nTroubleshooting:\n- Ensure Chrome 128+ is installed\n- Enable AI flags in chrome://flags\n- Restart Chrome after enabling flags`
          );
        }
      });
    },

    async toneAnalysis() {
      const overlay = UIHandlers.createResultOverlay(
        `<img src="${IconUrls.tone()}" alt="Tone Analysis" class="overlay-icon" /> Tone Analysis`,
        ""
      );
      document.body.appendChild(overlay);

      try {
        const session = await AIManager.ensureSession();
        const result = await session.prompt(
          `Analyze the tone and sentiment of this text. Identify: emotional tone (positive/negative/neutral), formality level, urgency, and key sentiment indicators:\n\n"${AppState.selectedText}"\n\nProvide a clear, structured analysis.`
        );
        UIHandlers.updateResultContent(overlay, result);
      } catch (err) {
        UIHandlers.updateResultContent(
          overlay,
          `Error: ${err.message}\n\nTroubleshooting:\n- Ensure Chrome 128+ is installed\n- Enable AI flags in chrome://flags\n- Restart Chrome after enabling flags`
        );
      }
    },

    async define() {
      const overlay = UIHandlers.createResultOverlay(
        `<img src="${IconUrls.define()}" alt="Define" class="overlay-icon" /> Definition`,
        ""
      );
      document.body.appendChild(overlay);

      try {
        const session = await AIManager.ensureSession();
        const result = await session.prompt(
          `Provide a clear, concise definition of "${AppState.selectedText}". Include: the meaning, usage context, and an example sentence if relevant.`
        );
        UIHandlers.updateResultContent(overlay, result);
      } catch (err) {
        UIHandlers.updateResultContent(
          overlay,
          `Error: ${err.message}\n\nTroubleshooting:\n- Ensure Chrome 128+ is installed\n- Enable AI flags in chrome://flags\n- Restart Chrome after enabling flags`
        );
      }
    },

    rewrite() {
      const overlay = UIHandlers.createResultOverlay(
        `<img src="${IconUrls.rewrite()}" alt="Rewrite" class="overlay-icon" /> Rewrite`,
        "",
        true,
        "rewrite-select"
      );
      document.body.appendChild(overlay);

      const select = overlay.querySelector(".cognilens-select");
      const submitBtn = overlay.querySelector(".cognilens-submit-btn");

      submitBtn.addEventListener("click", async () => {
        const style = select.value;
        if (!style) return;

        overlay.querySelector(".cognilens-result-content").innerHTML =
          '<div class="cognilens-loading">Rewriting...</div>';

        try {
          const stylePrompts = {
            professional: "in a professional, business-appropriate tone",
            casual: "in a casual, conversational tone",
            academic: "in a formal, academic style",
            creative: "in a creative, engaging style",
            concise: "in a concise, brief manner",
            elaborate: "in a detailed, elaborate manner",
          };

          let result;
          if (typeof Rewriter !== "undefined") {
            const rewriter = await Rewriter.create();
            result = await rewriter.rewrite(AppState.selectedText, {
              context: `Rewrite this text ${stylePrompts[style]}.`,
            });
          } else {
            const session = await AIManager.ensureSession();
            result = await session.prompt(
              `Rewrite the following text ${stylePrompts[style]}:\n\n${AppState.selectedText}`
            );
          }
          UIHandlers.updateResultContent(overlay, result);
        } catch (err) {
          UIHandlers.updateResultContent(
            overlay,
            `Error: ${err.message}\n\nTroubleshooting:\n- Ensure Chrome 128+ is installed\n- Enable AI flags in chrome://flags\n- Restart Chrome after enabling flags`
          );
        }
      });
    },
  };

  const EventHandlers = {
    handleSelection() {
      document.addEventListener("mouseup", (e) => {
        setTimeout(() => {
          const selection = window.getSelection();
          const text = selection.toString().trim();

          if (AppState.cogniLensUI) {
            AppState.cogniLensUI.remove();
            AppState.cogniLensUI = null;
          }

          if (text.length > 5) {
            AppState.selectedText = text;
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            AppState.cogniLensUI = UIHandlers.createUI();
            document.body.appendChild(AppState.cogniLensUI);
            UIHandlers.positionPopup(AppState.cogniLensUI, rect);
          }
        }, 10);
      });
    },

    handleClickOutside() {
      document.addEventListener("mousedown", (e) => {
        if (AppState.cogniLensUI && !AppState.cogniLensUI.contains(e.target)) {
          AppState.cogniLensUI.remove();
          AppState.cogniLensUI = null;
        }
      });
    },

    handleMessages() {
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === "checkAI") {
          const available = typeof LanguageModel !== "undefined";
          sendResponse({ available: available });
        }
        return true;
      });
    },
  };

  async function initializeExtension() {
    await SettingsManager.load();
    SettingsManager.initListeners();
    await AIManager.initialize();
    EventHandlers.handleSelection();
    EventHandlers.handleClickOutside();
    EventHandlers.handleMessages();
    setTimeout(AIManager.checkStatus, 3000);
  }

  initializeExtension();
})();
