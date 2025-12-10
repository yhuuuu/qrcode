# URL to QR Code Generator

A simple, modern web application that converts web URLs into QR codes.

## Features

- 🎨 Beautiful, modern UI with gradient design
- 📱 Responsive design that works on all devices
- ⚡ Fast QR code generation
- 💾 Download QR codes as PNG images
- 📸 **Save to iOS Photo Album** - QR codes can be saved directly to your photo album on mobile devices
- 🔗 **iOS Recognition** - Saved QR codes are automatically recognized by iOS, allowing you to long-press and open the link directly from Photos
- ✨ Smooth animations and transitions
- 🔍 URL validation and auto-formatting
- 🌐 Works offline - all dependencies are bundled locally

## How to Use

### Desktop
1. Open `index.html` in your web browser
2. Enter a web URL in the input field (e.g., `https://example.com` or just `example.com`)
3. Click "Generate QR Code" or press Enter
4. The QR code will appear below
5. Click "Save to Photos" to download it as a PNG image
6. Click "Clear" to reset and start over

### Mobile (iOS/Android)
1. Open `index.html` in your mobile browser
2. Enter a web URL and generate the QR code
3. **Save to Photo Album:**
   - **Method 1:** Click the "Save to Photos" button
   - **Method 2:** Long-press the QR code image and select "Save Image" or "Add to Photos"
4. **Using the saved QR code:**
   - Open your Photos app
   - Find the saved QR code
   - Long-press the QR code image
   - iOS will automatically detect it and show an "Open Link" option
   - Tap to open the website directly!

## Technical Details

- **HTML5** for structure
- **CSS3** with modern styling and animations
- **JavaScript** for QR code generation
- **QRCode.js** library (bundled locally) for QR code generation
- **High error correction level** (Level H) for better mobile scanning
- **Web Share API** support for native mobile sharing/saving
- **Responsive QR code sizing** for optimal recognition

## Browser Compatibility

Works in all modern browsers that support:
- HTML5 Canvas API
- ES6 JavaScript features
- CSS3 animations
- Web Share API (optional, for enhanced mobile experience)

## No Installation Required

This is a client-side only application. Simply open `index.html` in your browser - no server or build process needed!

## Mobile Features

### iOS Photo Album Integration
- QR codes are generated with high quality and error correction for optimal iOS recognition
- Saved QR codes in your Photos app can be long-pressed to open the link directly
- No need to use a separate QR code scanner app - iOS recognizes QR codes natively

### Offline Support
- All dependencies are bundled locally in `qrcode.min.js`
- Works completely offline - no internet connection required after initial setup
- Perfect for use in areas with limited connectivity

