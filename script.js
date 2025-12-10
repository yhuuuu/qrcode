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
            
            // Generate QR code
            // QRCode.toCanvas will automatically clear and redraw the canvas
            await QRCode.toCanvas(qrCode, validUrl, {
                width: 300,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                },
                errorCorrectionLevel: 'M'
            });
            
            // Show result
            qrResult.classList.remove('hidden');
            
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

    downloadBtn.addEventListener('click', () => {
        const canvas = qrCode;
        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = 'qrcode.png';
        link.href = url;
        link.click();
    });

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
