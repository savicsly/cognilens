# CogniLens - Installation & Testing Guide

_For Google Chrome Built-in AI Challenge 2025 Judges_

## 🚀 Quick Start (5 Minutes)

### Prerequisites

1. **Google Chrome 128+** (Canary/Dev recommended)
2. **Enable Chrome AI flags** (one-time setup)

### Installation Steps

#### Step 1: Download CogniLens

```bash
git clone https://github.com/savicsly/cognilens.git
cd cognilens
```

#### Step 2: Enable Chrome AI Features

1. Open Chrome and navigate to `chrome://flags/`
2. Enable these flags:
   - `#prompt-api-for-gemini-nano` → **Enabled**
   - `#summarization-api-for-gemini-nano` → **Enabled**
   - `#rewriter-api-for-gemini-nano` → **Enabled**
   - `#translator-api-for-gemini-nano` → **Enabled**
3. **Restart Chrome** (required for flags to take effect)

#### Step 3: Install Extension

1. Open `chrome://extensions/`
2. Enable **"Developer mode"** (top-right toggle)
3. Click **"Load unpacked"**
4. Select the `cognilens` folder
5. Extension should appear with CogniLens icon

#### Step 4: Verify Installation

1. Navigate to any webpage (try [news.bbc.com](https://news.bbc.com))
2. Select any text
3. CogniLens popup should appear with green "AI Available" indicator
4. If red "AI Unavailable" shows, check flags and restart Chrome

## 🧪 Testing Scenarios

### Basic Functionality Test (2 minutes)

#### Test 1: Summarization

1. Go to a long article (e.g., [Reuters](https://reuters.com))
2. Select 2-3 paragraphs
3. Click "Summarize" in CogniLens popup
4. **Expected**: Concise summary in elegant overlay

#### Test 2: Translation

1. Find foreign language text (try [bbc.com/spanish](https://bbc.com/spanish))
2. Select Spanish text
3. Click "Translate" → Choose "English"
4. **Expected**: Accurate English translation

#### Test 3: Text Rewriting

1. Find casual social media post
2. Select informal text
3. Click "Rewrite"
4. **Expected**: More professional version

### Advanced Feature Test (3 minutes)

#### Test 4: Simplification

1. Find technical documentation or academic paper
2. Select complex paragraph with jargon
3. Click "Simplify"
4. **Expected**: Plain language version maintaining meaning

#### Test 5: Content Expansion

1. Find brief bullet points or summary
2. Select short text
3. Click "Expand"
4. **Expected**: Detailed explanation with context

#### Test 6: Interactive Q&A

1. Select any paragraph of content
2. Click "Ask"
3. Type question about the content
4. **Expected**: Relevant answer based on selected text

### UI/UX Validation (2 minutes)

#### Test 7: Theme System

1. Click extension icon in toolbar
2. Try different themes (Purple, Blue, Green, Dark)
3. **Expected**: Smooth theme transitions, consistent styling

#### Test 8: Responsive Design

1. Test on different screen sizes
2. Try mobile responsive mode (F12 → mobile view)
3. **Expected**: Popup adapts to screen size

#### Test 9: Error Handling

1. Disable one AI flag temporarily
2. Try using that feature
3. **Expected**: Graceful fallback with clear user guidance

## 🔍 Detailed Feature Testing

### Summarization API Testing

```javascript
// Check API availability in console
console.log("Summarizer available:", typeof Summarizer);
```

**Test Cases**:

- Short text (< 100 words) → Should provide key points
- Medium text (100-500 words) → Concise summary
- Long text (500+ words) → Structured summary with bullets

### Translation API Testing

**Languages to Test**:

- Spanish → English
- French → English
- German → English
- Japanese → English (if supported)

**Expected Quality**:

- Accurate translation maintaining context
- Proper handling of technical terms
- Preservation of formatting

### Rewriter API Testing

**Test Scenarios**:

- Casual → Professional tone
- Complex → Simpler language
- Brief → More detailed
- Technical → General audience

### LanguageModel API Testing

**Custom Prompts**:

- Tone analysis and suggestions
- Contextual definitions
- Content expansion with relevant details
- Question answering about selected content

## 🐛 Troubleshooting Guide

### Common Issues & Solutions

#### Issue: "AI features not available"

**Solutions**:

1. Verify Chrome version (128+)
2. Check all flags are enabled at `chrome://flags/`
3. Restart Chrome completely
4. Wait for Gemini Nano model download (first time)

#### Issue: Extension not loading

**Solutions**:

1. Check Developer mode is enabled
2. Refresh extension at `chrome://extensions/`
3. Check browser console for errors (F12)

#### Issue: Features not working on specific sites

**Solutions**:

1. Check site permissions
2. Try different text selection
3. Verify content-security-policy compatibility

#### Issue: Slow performance

**Solutions**:

1. Check system resources
2. Close other tabs using AI features
3. Wait for model initialization (first use)

### Debug Information

````javascript
### Debug Information
```javascript
// Check API status in browser console
console.log({
  languageModel: typeof LanguageModel,
  summarizer: typeof Summarizer,
  rewriter: typeof Rewriter,
  translator: typeof Translator,
});
````

```

## 📊 Performance Benchmarks

### Expected Performance Metrics

#### Response Times:

- **Summarization**: 1-3 seconds
- **Translation**: 2-4 seconds
- **Rewriting**: 1-3 seconds
- **Simple processing**: <1 second

#### Resource Usage:

- **Memory**: <50MB additional
- **CPU**: Minimal impact during processing
- **Storage**: <5MB extension size

#### Compatibility:

- **Websites**: 99%+ compatibility
- **Text Types**: All UTF-8 content
- **Languages**: Major European and Asian languages

## 🎯 Success Criteria

### Functional Requirements

- [ ] All 8 AI features working correctly
- [ ] Smooth UI interactions and animations
- [ ] Theme switching functional
- [ ] Error handling graceful
- [ ] Privacy maintained (no external requests)

### Performance Requirements

- [ ] Response times under 5 seconds
- [ ] No browser crashes or freezes
- [ ] Minimal resource consumption
- [ ] Works on major websites

### User Experience Requirements

- [ ] Intuitive interface needing no instruction
- [ ] Professional appearance and branding
- [ ] Accessible design principles
- [ ] Consistent behavior across sites

## 💡 Advanced Testing

### Edge Cases

1. **Very long text** (>1000 words)
2. **Mixed language content**
3. **Special characters and emojis**
4. **Code snippets and technical content**
5. **Empty or whitespace-only selections**

### Cross-Site Testing

Test on diverse websites:

- News sites (BBC, CNN, Reuters)
- Documentation (MDN, GitHub)
- Social media (Twitter, LinkedIn)
- E-commerce (Amazon, eBay)
- Educational (Wikipedia, Khan Academy)

### Accessibility Testing

- Screen reader compatibility
- Keyboard navigation
- High contrast themes
- Font size adaptation

## 📞 Support & Feedback

### For Technical Issues:

1. Check this guide first
2. Verify Chrome and flag setup
3. Test on multiple websites
4. Check browser console for errors

### For Judges:

- **Repository**: [GitHub link]
- **Demo Video**: [YouTube link]
- **Documentation**: Complete in repository
- **Contact**: Available for questions

---

**CogniLens is ready for evaluation and showcases the full potential of Chrome's Built-in AI APIs in a production-ready browser extension.**
```
