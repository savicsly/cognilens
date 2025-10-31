<!-- # CogniLens - AI-Powered Text Analysis Extension -->

<div align="center">
  <img src="logo.png" alt="CogniLens Logo" width="200"/>

### 🏆 Google Chrome Built-in AI Challenge 2025 Submission

<!-- <img src="icons/available.jpg" alt="AI Available" width="24"/> **AI-Powered** •
<img src="icons/icon48.jpg" alt="Extension" width="24"/> **Browser Extension** •
<img src="icons/setting.jpg" alt="Customizable" width="24"/> **Customizable**  -->

</div>

---

CogniLens is a Chrome browser extension that leverages Google's Built-in AI APIs to provide intelligent text analysis and manipulation directly within any webpage. Simply select text and access powerful AI features through an elegant, context-aware interface.

## 🎯 Problem Statement

**The Challenge:** Web users frequently encounter text that needs processing - articles that are too complex, content in foreign languages, or documents requiring summarization. Traditional solutions require:

- Switching between multiple tools and websites
- Copy-pasting text repeatedly
- Interrupting reading flow
- Limited offline capabilities
- Privacy concerns with cloud-based services

**Our Solution:** CogniLens provides instant, on-device AI processing directly within any webpage, maintaining user privacy while delivering professional-grade text analysis capabilities.

## ✨ Features & Functionality

### Core AI Features (Built-in Chrome AI)

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="icons/summerize.jpg" alt="Summarize" width="64"/><br/>
        <strong>Summarization</strong><br/>
        <small>Condense long texts into key points</small>
      </td>
      <td align="center">
        <img src="icons/rewrite.jpg" alt="Rewrite" width="64"/><br/>
        <strong>Text Rewriting</strong><br/>
        <small>Rephrase content for clarity and style</small>
      </td>
      <td align="center">
        <img src="icons/translate.jpg" alt="Translate" width="64"/><br/>
        <strong>Translation</strong><br/>
        <small>Translate text between languages</small>
      </td>
      <td align="center">
        <img src="icons/simplified.jpg" alt="Simplify" width="64"/><br/>
        <strong>Simplification</strong><br/>
        <small>Make complex text accessible</small>
      </td>
    </tr>
    <tr>
      <td align="center">
        <img src="icons/expanded.jpg" alt="Expand" width="64"/><br/>
        <strong>Content Expansion</strong><br/>
        <small>Add detail and context to brief text</small>
      </td>
      <td align="center">
        <img src="icons/tone.jpg" alt="Tone Analysis" width="64"/><br/>
        <strong>🎭 Tone Analysis</strong><br/>
        <small>Analyze and adjust text tone</small>
      </td>
      <td align="center">
        <img src="icons/definition.jpg" alt="Define" width="64"/><br/>
        <strong>Definition Lookup</strong><br/>
        <small>Get contextual definitions</small>
      </td>
      <td align="center">
        <img src="icons/ask.jpg" alt="Ask Questions" width="64"/><br/>
        <strong>Interactive Q&A</strong><br/>
        <small>Ask questions about content</small>
      </td>
    </tr>
  </table>
</div>

**Powered by Chrome's Built-in AI APIs**: Summarizer, Rewriter, Translator, and LanguageModel

### 🚦 AI Status Indicators

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="icons/available.jpg" alt="AI Available" width="48"/><br/>
        <strong>AI Available</strong><br/>
        <small>Chrome Built-in AI is ready</small>
      </td>
      <td align="center">
        <img src="icons/unavailable.jpg" alt="AI Unavailable" width="48"/><br/>
        <strong>AI Unavailable</strong><br/>
        <small>Setup required or not supported</small>
      </td>
      <td align="center">
        <img src="icons/setting.jpg" alt="Settings" width="48"/><br/>
        <strong>Customizable</strong><br/>
        <small>Themes and preferences</small>
      </td>
    </tr>
  </table>
</div>

### User Experience Features

- **⚡ Instant Access** - Right-click or select text for immediate AI processing
- **🎨 Modern UI** - Glass-morphism design with smooth animations
- **🌓 Theme System** - Purple, Blue, Green, and Dark themes
- **📱 Responsive Design** - Works seamlessly across desktop and mobile
- **🔒 Privacy-First** - All processing happens on-device with Chrome's Built-in AI
- **🚀 Real-time Status** - Visual indicators show AI availability and processing states
- **💾 Session Memory** - Maintains context during extended use

### Technical Innovations

- **Modular Architecture** - Clean, maintainable codebase with separated concerns
- **Intelligent Fallbacks** - Graceful degradation when specific AI APIs are unavailable
- **Performance Optimized** - Minimal resource usage with efficient event handling
- **Custom Icon System** - Professional visual identity with contextual icons
- **Smart Error Handling** - Comprehensive error recovery and user guidance

## 🛠 Built with Chrome Built-in AI APIs

CogniLens extensively utilizes Google's cutting-edge Built-in AI APIs:

### Primary APIs Used:

- **LanguageModel API** - Core text processing and generation
- **Summarizer API** - Intelligent content condensation
- **Rewriter API** - Professional text refinement
- **Translator API** - Multi-language support

### Implementation Highlights:

```javascript
// Smart AI session management
const session = await LanguageModel.create({
  systemPrompt: "You are a helpful AI assistant...",
});

// Efficient summarization
const summarizer = await Summarizer.create({
  type: "key-points",
  format: "markdown",
  length: "medium",
});

// Advanced translation
const translator = await Translator.create({
  sourceLanguage: "en",
  targetLanguage: targetLang,
});
```

## 🚀 Installation & Usage

### Prerequisites

- Google Chrome 128+ (Canary/Dev recommended)
- Enable Chrome AI flags:
  - `chrome://flags/#prompt-api-for-gemini-nano`
  - `chrome://flags/#summarization-api-for-gemini-nano`
  - `chrome://flags/#rewriter-api-for-gemini-nano`
  - `chrome://flags/#translator-api-for-gemini-nano`

### Quick Start

1. Clone the repository: `git clone [repository-url]`
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the CogniLens folder
5. Navigate to any webpage and select text to activate CogniLens

### Demo Usage

1. **Select any text** on a webpage
2. **See the CogniLens popup** appear with AI status indicator
3. **Choose an action** (Summarize, Translate, Rewrite, etc.)
4. **View results** in the elegant overlay interface
5. **Copy results** with one click for further use

## 🎬 Demonstration Video

**YouTube Link:** [CogniLens Demo - Chrome Built-in AI Challenge 2025]
_(3-minute demonstration showcasing all features and capabilities)_

**Video Highlights:**

- Real-time text selection and AI processing
- All 8 AI features demonstrated with various content types
- Theme switching and customization options
- Error handling and graceful fallbacks
- Performance metrics and response times

## 🧪 Testing Instructions

### Local Testing

1. Ensure Chrome 128+ with enabled AI flags
2. Load extension in developer mode
3. Test on various websites (news articles, documentation, social media)
4. Verify all AI features work with different text types and lengths

### Public Demo

- **Live Demo:** Available at [your-demo-url]
- **Test Credentials:** None required (browser extension)
- **Repository:** [github-repository-url]

## 🏗 Technical Architecture

### Project Structure

```
cognilens/
├── content.js          # Main extension logic with modular architecture
├── popup.html          # Extension popup interface
├── popup.js            # Popup interaction handling
├── styles.css          # Comprehensive UI styling
├── manifest.json       # Extension configuration
├── logo.png           # Brand logo
└── icons/             # Custom action icons
    ├── summarize.jpg
    ├── translate.jpg
    ├── rewrite.jpg
    └── [8 total icons]
```

### Key Components

- **AppState** - Centralized state management
- **AIManager** - Chrome AI API integration
- **UIHandlers** - Interface and interaction management
- **SettingsManager** - Theme and preference handling
- **NotificationManager** - User feedback and error handling

## 📊 Impact & Innovation

### Solving Real Problems

- **Accessibility** - Makes complex content accessible to all reading levels
- **Productivity** - Eliminates context-switching for text processing tasks
- **Privacy** - On-device processing protects sensitive information
- **Efficiency** - Instant processing without internet dependency

### Technical Innovation

- **First-class Chrome AI integration** - Comprehensive use of all available APIs
- **Privacy-preserving architecture** - Zero data leaves the user's device
- **Responsive AI feedback** - Real-time status indicators and progress tracking
- **Elegant fallback system** - Graceful degradation when APIs are unavailable

## 🔮 Future Roadmap

- **Enhanced Language Support** - Additional translation language pairs
- **Advanced Summarization** - Document-level analysis and multi-format output
- **AI-Powered Search** - Intelligent content discovery within pages
- **Collaborative Features** - Share and annotate AI-processed content
- **Accessibility Extensions** - Screen reader integration and voice commands

## 🏅 Challenge Compliance

✅ **Built with Chrome Built-in AI** - Extensive use of LanguageModel, Summarizer, Rewriter, and Translator APIs
✅ **Complete Application** - Fully functional browser extension ready for production
✅ **Problem Statement** - Addresses real user pain points in web content consumption
✅ **Feature Documentation** - Comprehensive explanation of all 8 AI-powered features
✅ **Demonstration Video** - 3-minute YouTube video showing real-world usage
✅ **Public Access** - Repository and demo readily available for testing
✅ **English Documentation** - All materials provided in English

## 🎨 Visual Showcase

<div align="center">

### CogniLens in Action

<table>
  <tr>
    <td align="center">
      <img src="logo.png" alt="CogniLens Logo" width="120"/><br/>
      <strong>CogniLens Extension</strong>
    </td>
    <td align="center">
      <img src="icons/available.jpg" alt="Ready Status" width="64"/><br/>
      <strong>AI Ready</strong>
    </td>
    <td align="center">
      <img src="icons/summerize.jpg" alt="Processing" width="64"/><br/>
      <strong>Processing Text</strong>
    </td>
    <td align="center">
      <img src="icons/icon128.jpg" alt="Extension Icon" width="64"/><br/>
      <strong>Always Available</strong>
    </td>
  </tr>
</table>

### 🏆 Built for Chrome Built-in AI Challenge 2025

_Showcasing the full potential of Google's Built-in AI APIs in a production-ready browser extension_

</div>

---

**CogniLens** - Empowering users with AI-driven text intelligence, one selection at a time.

_Submission for Google Chrome Built-in AI Challenge 2025_
