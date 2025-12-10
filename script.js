// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    const form = document.getElementById('qrForm');
    const urlInput = document.getElementById('urlInput');
    const qrResult = document.getElementById('qrResult');
    const qrCode = document.getElementById('qrCode');
    const downloadBtn = document.getElementById('downloadBtn');
    const clearBtn = document.getElementById('clearBtn');
    const errorMessage = document.getElementById('errorMessage');
    
    if (!form || !urlInput || !qrResult || !qrCode || !downloadBtn || !clearBtn || !errorMessage) {
        console.error('Required DOM elements not found');
        return;
    }
    
    setupEventListeners(form, urlInput, qrResult, qrCode, downloadBtn, clearBtn, errorMessage);
}

function setupEventListeners(form, urlInput, qrResult, qrCode, downloadBtn, clearBtn, errorMessage) {
    
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
    }

    function hideError() {
        errorMessage.classList.add('hidden');
    }

    // Wait for QRCode library to load (with local file, should be immediate)
    function waitForQRCode() {
        return new Promise((resolve, reject) => {
            // Check immediately - local file loads synchronously
            if (typeof QRCode !== 'undefined' && typeof QRCode.toCanvas === 'function') {
                resolve();
                return;
            }
            
            // If not immediately available, wait a bit (shouldn't happen with local file)
            let attempts = 0;
            const maxAttempts = 10; // 1 second max (should be instant)
            
            const checkInterval = setInterval(() => {
                attempts++;
                if (typeof QRCode !== 'undefined' && typeof QRCode.toCanvas === 'function') {
                    clearInterval(checkInterval);
                    resolve();
                } else if (attempts >= maxAttempts) {
                    clearInterval(checkInterval);
                    console.error('QRCode library check failed:', {
                        QRCode: typeof QRCode,
                        toCanvas: typeof QRCode !== 'undefined' ? typeof QRCode.toCanvas : 'undefined',
                        windowKeys: Object.keys(window).filter(k => k.toLowerCase().includes('qr'))
                    });
                    showError('QR Code library failed to load. Please make sure qrcode.min.js is in the same directory.');
                    reject(new Error('QRCode library not available'));
                }
            }, 100);
        });
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const url = urlInput.value.trim();
        
        if (!url) {
            showError('Please enter a valid URL');
            return;
        }
        
        // Ensure URL has a protocol
        let validUrl = url;
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            validUrl = 'https://' + url;
        }
        
        try {
            // Validate URL
            new URL(validUrl);
            
            // Wait for QRCode library to be available
            try {
                await waitForQRCode();
            } catch (loadError) {
                // Error already shown by waitForQRCode
                return;
            }
            
            if (typeof QRCode === 'undefined' || typeof QRCode.toCanvas !== 'function') {
                showError('QR Code library is not available. Please refresh the page.');
                return;
            }
            
            // Hide error message
            hideError();
            
            // Generate QR code with higher quality for better iOS recognition
            // Use larger size and higher error correction for better mobile scanning
            const canvasSize = Math.min(500, window.innerWidth - 80); // Responsive size
            await QRCode.toCanvas(qrCode, validUrl, {
                width: canvasSize,
                margin: 4, // Larger margin for better recognition
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                },
                errorCorrectionLevel: 'H' // High error correction for better reliability
            });
            
            // Show result
            qrResult.classList.remove('hidden');
            
            // Store the URL for later use
            qrCode.dataset.url = validUrl;
            
            // Scroll to result
            qrResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            
        } catch (error) {
            // More specific error handling
            if (error instanceof TypeError && error.message.includes('Invalid URL')) {
                showError('Invalid URL format. Please enter a valid web address.');
            } else {
                showError('Error generating QR code: ' + error.message);
            }
            console.error('QR Code generation error:', error);
        }
    });

    // Function to save QR code to device
    async function saveQRCodeToDevice() {
        const canvas = qrCode;
        
        // Check if Web Share API is available (iOS 12.2+)
        if (navigator.share && navigator.canShare) {
            try {
                // Convert canvas to blob
                canvas.toBlob(async (blob) => {
                    if (!blob) {
                        fallbackDownload();
                        return;
                    }
                    
                    const file = new File([blob], 'qrcode.png', { type: 'image/png' });
                    
                    // Try to share/save using Web Share API
                    if (navigator.canShare({ files: [file] })) {
                        try {
                            await navigator.share({
                                files: [file],
                                title: 'QR Code',
                                text: 'QR Code generated from URL'
                            });
                            return;
                        } catch (shareError) {
                            // User cancelled or share failed, fall back to download
                            if (shareError.name !== 'AbortError') {
                                console.log('Share failed, using fallback:', shareError);
                            }
                        }
                    }
                    fallbackDownload();
                }, 'image/png', 1.0); // Highest quality
            } catch (error) {
                console.error('Error with Web Share API:', error);
                fallbackDownload();
            }
        } else {
            // Fallback for devices without Web Share API
            fallbackDownload();
        }
    }
    
    // Fallback download function
    function fallbackDownload() {
        const canvas = qrCode;
        const url = canvas.toDataURL('image/png', 1.0); // Highest quality
        
        const link = document.createElement('a');
        link.download = 'qrcode.png';
        link.href = url;
        link.click();
    }
    
    downloadBtn.addEventListener('click', () => {
        saveQRCodeToDevice();
    });
    
    // Ensure consistent button text
    downloadBtn.textContent = 'Save QR Code';

    clearBtn.addEventListener('click', () => {
        urlInput.value = '';
        qrResult.classList.add('hidden');
        hideError();
        urlInput.focus();
    });

    // Allow Enter key to submit
    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            form.dispatchEvent(new Event('submit'));
        }
    });
}
