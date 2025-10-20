# Multilingual Voice to Text Converter

A complete Angular application that converts speech to text in multiple Indian languages using the Web Speech API.

## Features

- 🎙️ **Real-time Speech Recognition** - Convert speech to text as you speak
- 🌐 **Multiple Indian Languages** - Support for Tamil, Hindi, Telugu, Malayalam, Kannada, and English
- 📱 **Responsive Design** - Works on desktop and mobile devices
- 📋 **Copy to Clipboard** - Easy text copying functionality
- 💾 **Download Text** - Save transcribed text as .txt files
- 🧹 **Clear Text** - Reset the transcription area
- ⚡ **No API Key Required** - Uses browser's built-in Web Speech API

## Supported Languages

- English (India) - `en-IN`
- Tamil - `ta-IN` (தமிழ்)
- Hindi - `hi-IN` (हिन्दी)
- Telugu - `te-IN` (తెలుగు)
- Malayalam - `ml-IN` (മലയാളം)
- Kannada - `kn-IN` (ಕನ್ನಡ)

## Browser Support

- ✅ Chrome (Recommended)
- ✅ Edge
- ✅ Safari (Limited support)
- ❌ Firefox (Not supported)

## Installation

1. **Clone or download the project**
2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Open your browser and navigate to:**
   ```
   http://localhost:4200
   ```

## Usage

1. **Select Language** - Choose your preferred language from the dropdown
2. **Start Recording** - Click "Start Recording" and allow microphone access
3. **Speak Clearly** - Speak into your microphone
4. **View Text** - Your speech will be converted to text in real-time
5. **Stop Recording** - Click "Stop Recording" when finished
6. **Copy/Download** - Use the buttons to copy or download your text

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   └── voice/
│   │       ├── voice.component.ts
│   │       ├── voice.component.html
│   │       └── voice.component.css
│   ├── services/
│   │   └── speech.service.ts
│   ├── app.component.ts
│   └── app.module.ts
├── styles.css
├── index.html
└── main.ts
```

## Technical Details

- **Framework:** Angular 16+
- **API:** Web Speech API (built into browsers)
- **TypeScript:** Full TypeScript support
- **Responsive:** Mobile-first design
- **Accessibility:** Proper ARIA labels and keyboard navigation

## Troubleshooting

### Microphone Permission Issues
- Make sure to allow microphone access when prompted
- Check browser settings for microphone permissions
- Try refreshing the page and allowing permissions again

### Language Not Working
- Some languages may have limited support depending on your browser
- Chrome typically has the best language support
- Try switching to English first to test functionality

### No Speech Detected
- Ensure your microphone is working and not muted
- Speak clearly and at a moderate pace
- Try in a quieter environment
- Check if other applications can access your microphone

## Development

### Build for Production
```bash
npm run build
```

### Run Tests
```bash
npm test
```

## License

This project is open source and available under the MIT License.

## Contributing

Feel free to contribute to this project by:
- Adding more languages
- Improving the UI/UX
- Adding new features
- Fixing bugs
- Improving documentation




