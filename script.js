// VisionScan AI - JavaScript
let stream = null;
let cameraActive = false;
let capturedCanvas = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('VisionScan AI initialized');
});

// Camera Functions
async function toggleCamera() {
    if (cameraActive) {
        stopCamera();
    } else {
        await startCamera();
    }
}

async function startCamera() {
    try {
        const video = document.getElementById('cameraFeed');

        if (!video) {
            console.error('No video element with id "cameraFeed" found.');
            return;
        }

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            const hint = document.querySelector('.camera-hint');
            if (hint) hint.textContent = '❌ Camera not supported in this browser';
            console.warn('Camera API not supported');
            return;
        }

        // Request camera (prefer environment-facing camera)
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: 'environment' },
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });

        // Attach stream to video element
        if ('srcObject' in video) {
            video.srcObject = stream;
        } else {
            // Older browsers fallback
            video.src = window.URL.createObjectURL(stream);
        }

        // Try to play the video (may require user gesture on some browsers)
        try {
            await video.play();
        } catch (playError) {
            console.warn('video.play() may be blocked until a user gesture:', playError);
        }

        video.classList.add('active');
        cameraActive = true;

        const toggleTextEl = document.getElementById('cameraToggleText');
        if (toggleTextEl) toggleTextEl.textContent = 'Stop Camera';

        const hint = document.querySelector('.camera-hint');
        if (hint) hint.textContent = '✓ Camera Active - Ready to Capture';
    } catch (error) {
        console.error('Camera access error:', error);
        const hint = document.querySelector('.camera-hint');

        if (error && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError')) {
            if (hint) hint.textContent = 'Camera permission denied. Allow camera access and try again.';
            // Optionally alert (kept minimal)
            // alert('Camera permission denied. Please allow camera access and try again.');
        } else if (error && (error.name === 'NotFoundError' || error.name === 'OverconstrainedError')) {
            if (hint) hint.textContent = 'No camera found on this device.';
        } else {
            if (hint) hint.textContent = 'Unable to access camera: ' + (error && (error.message || error.name) || 'Unknown error');
        }

        // Ensure internal state is consistent
        try {
            if (stream) {
                stream.getTracks().forEach(t => {
                    try { t.stop(); } catch (e) { /* ignore */ }
                });
            }
        } catch (e) {
            console.warn('Error stopping tracks after failure:', e);
        }
        stream = null;
        cameraActive = false;
    }
}

function stopCamera() {
    const video = document.getElementById('cameraFeed');
    if (stream) {
        try {
            stream.getTracks().forEach(track => {
                try { track.stop(); } catch (e) { /* ignore */ }
            });
        } catch (e) {
            console.warn('Error stopping camera tracks:', e);
        }
        stream = null;
    }

    if (video) {
        // Unset srcObject to release the camera
        try {
            if ('srcObject' in video) video.srcObject = null;
            else video.src = '';
        } catch (e) {
            console.warn('Error clearing video src:', e);
        }
        video.classList.remove('active');
    }

    cameraActive = false;

    const toggleTextEl = document.getElementById('cameraToggleText');
    if (toggleTextEl) toggleTextEl.textContent = 'Start Camera';

    const hint = document.querySelector('.camera-hint');
    if (hint) hint.textContent = 'Position object in frame';
}

function captureImage() {
    if (!cameraActive) {
        alert('Please start the camera first');
        return;
    }

    const video = document.getElementById('cameraFeed');
    if (!video) {
        alert('Camera video element not found');
        return;
    }

    // Use the actual video dimensions for capture
    const width = video.videoWidth || video.clientWidth;
    const height = video.videoHeight || video.clientHeight;

    if (!width || !height) {
        alert('Video not ready for capture. Try again.');
        return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, width, height);

    capturedCanvas = canvas;

    // Convert to image and display using existing preview elements
    let imageData;
    try {
        imageData = canvas.toDataURL('image/jpeg', 0.95);
    } catch (e) {
        console.warn('Could not convert canvas to dataURL:', e);
        imageData = null;
    }

    if (imageData) {
        const capturedEl = document.getElementById('capturedImage');
        if (capturedEl) {
            // If capturedImage is an <img>, set src. If it's a canvas, draw into it.
            const tag = capturedEl.tagName ? capturedEl.tagName.toLowerCase() : '';
            if (tag === 'img') {
                capturedEl.src = imageData;
                capturedEl.style.display = '';
            } else if (tag === 'canvas') {
                try {
                    const destCtx = capturedEl.getContext('2d');
                    capturedEl.width = canvas.width;
                    capturedEl.height = canvas.height;
                    destCtx.drawImage(canvas, 0, 0);
                    capturedEl.style.display = '';
                } catch (e) {
                    // fallback: replace canvas with an img
                    const img = document.createElement('img');
                    img.id = 'capturedImage';
                    img.src = imageData;
                    if (capturedEl.parentNode) capturedEl.parentNode.replaceChild(img, capturedEl);
                }
            } else {
                // unknown tag, attempt to set src if attribute exists
                try { capturedEl.src = imageData; capturedEl.style.display = ''; } catch (e) { /* ignore */ }
            }
        }

        const resultImg = document.getElementById('resultImage');
        if (resultImg) resultImg.src = imageData;
    }

    // Display image info
    const resolutionText = `${canvas.width}x${canvas.height}px`;
    const timestamp = new Date().toLocaleString();
    const fileSize = imageData ? ((imageData.length * 0.75 / 1024).toFixed(2) + ' KB') : 'N/A';

    const resEl = document.getElementById('imageResolution');
    if (resEl) resEl.textContent = resolutionText;
    const timeEl = document.getElementById('imageTimestamp');
    if (timeEl) timeEl.textContent = timestamp;
    const sizeEl = document.getElementById('imageSize');
    if (sizeEl) sizeEl.textContent = fileSize;

    // Show preview section, hide camera
    const scannerSection = document.getElementById('scanner');
    const previewSection = document.getElementById('previewSection');
    const resultsSection = document.getElementById('resultsSection');

    if (scannerSection) scannerSection.style.display = 'none';
    if (previewSection) previewSection.style.display = 'block';
    if (resultsSection) resultsSection.style.display = 'none';

    // Smooth scroll to preview
    setTimeout(() => {
        if (previewSection) previewSection.scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

function clearPreview() {
    const previewSection = document.getElementById('previewSection');
    const resultsSection = document.getElementById('resultsSection');
    const scannerSection = document.getElementById('scanner');

    if (previewSection) previewSection.style.display = 'none';
    if (resultsSection) resultsSection.style.display = 'none';
    if (scannerSection) scannerSection.style.display = 'block';

    // Clear captured canvas and images
    if (capturedCanvas) {
        capturedCanvas = null;
    }
    const capturedEl = document.getElementById('capturedImage');
    if (capturedEl) {
        try {
            if ((capturedEl.tagName || '').toLowerCase() === 'img') {
                capturedEl.src = '';
            } else if ((capturedEl.tagName || '').toLowerCase() === 'canvas') {
                const ctx = capturedEl.getContext && capturedEl.getContext('2d');
                if (ctx) ctx.clearRect(0, 0, capturedEl.width, capturedEl.height);
            }
        } catch (e) {
            console.warn('Error clearing captured element:', e);
        }
    }

    // Stop camera and reset button text
    stopCamera();
}

function retakeImage() {
    const previewSection = document.getElementById('previewSection');
    const resultsSection = document.getElementById('resultsSection');
    const scannerSection = document.getElementById('scanner');

    if (previewSection) previewSection.style.display = 'none';
    if (resultsSection) resultsSection.style.display = 'none';
    if (scannerSection) scannerSection.style.display = 'block';

    // Restart camera if it's not active
    if (!cameraActive) {
        startCamera();
    }
}

// AI Analysis Functions
function analyzeImage() {
    if (!capturedCanvas) {
        alert('No image captured');
        return;
    }

    document.getElementById('previewSection').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'block';
    document.getElementById('analysisLoading').style.display = 'flex';
    document.getElementById('analysisResults').style.display = 'none';

    // Simulate AI analysis with realistic delay
    setTimeout(() => {
        displayAnalysisResults();
    }, 2000);

    // Smooth scroll
    setTimeout(() => {
        document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

function displayAnalysisResults() {
    // Get current time for processing duration
    const startTime = Date.now();
    const processingTime = (Math.random() * 1500 + 500).toFixed(0) + ' ms';

    // Simulated AI results
    const analysisData = {
        objects: ['Smartphone', 'Electronic Device', 'Mobile Phone', 'Consumer Electronics'],
        confidence: Math.random() * 30 + 70,
        features: ['Screen Display', 'Camera Lens', 'Antenna', 'Charging Port', 'Speaker Grille', 'Status LED'],
        insights: 'This image contains a modern smartphone with visible camera and display components. The device appears to be in good condition with no visible damage. High-resolution imaging capabilities detected with multiple camera lenses.',
        accuracy: Math.random() * 25 + 75,
        processingTime: processingTime
    };

    // Display primary object
    document.getElementById('primaryObject').textContent = analysisData.objects[0];
    const confidence = Math.round(analysisData.confidence);
    document.getElementById('confidenceText').textContent = confidence + '%';
    document.getElementById('confidenceFill').style.width = confidence + '%';

    // Display features
    const featuresList = document.getElementById('featuresList');
    featuresList.innerHTML = '';
    analysisData.features.forEach(feature => {
        const tag = document.createElement('div');
        tag.className = 'feature-tag';
        tag.textContent = feature;
        featuresList.appendChild(tag);
    });

    // Display insights
    document.getElementById('insightsText').textContent = analysisData.insights;

    // Display metadata
    document.getElementById('processingTime').textContent = analysisData.processingTime;
    document.getElementById('accuracy').textContent = Math.round(analysisData.accuracy) + '%';

    // Show results
    document.getElementById('analysisLoading').style.display = 'none';
    document.getElementById('analysisResults').style.display = 'grid';
}

// Export and Share Functions
function downloadResults() {
    if (!capturedCanvas) return;

    const link = document.createElement('a');
    link.href = document.getElementById('resultImage').src;
    link.download = `visionscan-analysis-${Date.now()}.jpg`;
    link.click();
}

function shareResults() {
    const text = 'Check out my VisionScan AI analysis! 📱🤖';
    if (navigator.share) {
        navigator.share({
            title: 'VisionScan AI Results',
            text: text,
            url: window.location.href
        }).catch(err => console.log('Share cancelled'));
    } else {
        alert('Share: ' + text);
    }
}

function scanAgain() {
    retakeImage();
    if (!cameraActive) {
        startCamera();
    }
    const scannerEl = document.getElementById('scanner');
    if (scannerEl) scannerEl.scrollIntoView({ behavior: 'smooth' });
}

// Navigation Functions
function scrollToScanner() {
    const scannerSection = document.getElementById('scanner');
    if (scannerSection) {
        scannerSection.scrollIntoView({ behavior: 'smooth' });
        if (!cameraActive) {
            setTimeout(() => startCamera(), 500);
        }
    }
}

// Smooth scroll for navigation links
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('href');
        if (target.startsWith('#')) {
            const element = document.querySelector(target);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });
});

// Update active nav link on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(current)) {
            link.classList.add('active');
        }
    });
});

// Error handling
window.addEventListener('error', (e) => {
    console.error('Application error:', e.error);
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
});

// Check for camera support
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.warn('Camera API not supported');
    const hint = document.querySelector('.camera-hint');
    if (hint) hint.textContent = '❌ Camera not supported in this browser';
}// VisionScan AI - JavaScript
let stream = null;
let cameraActive = false;
let capturedCanvas = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('VisionScan AI initialized');
});

// Camera Functions
async function toggleCamera() {
    if (cameraActive) {
        stopCamera();
    } else {
        await startCamera();
    }
}

async function startCamera() {
    try {
        const video = document.getElementById('cameraFeed');
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'environment',
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });

        video.srcObject = stream;
        video.classList.add('active');
        cameraActive = true;
        document.getElementById('cameraToggleText').textContent = 'Stop Camera';
        document.querySelector('.camera-hint').textContent = '✓ Camera Active - Ready to Capture';
    } catch (error) {
        console.error('Camera access denied:', error);
        alert('Camera access is required for VisionScan AI to work.');
    }
}

function stopCamera() {
    const video = document.getElementById('cameraFeed');
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        video.classList.remove('active');
        cameraActive = false;
        document.getElementById('cameraToggleText').textContent = 'Start Camera';
        document.querySelector('.camera-hint').textContent = 'Position object in frame';
    }
}

function captureImage() {
    if (!cameraActive) {
        alert('Please start the camera first');
        return;
    }

    const video = document.getElementById('cameraFeed');
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    capturedCanvas = canvas;

    // Convert to image and display
    const imageData = canvas.toDataURL('image/jpeg', 0.95);
    document.getElementById('capturedImage').src = imageData;
    document.getElementById('resultImage').src = imageData;

    // Display image info
    const resolutionText = `${canvas.width}x${canvas.height}px`;
    const timestamp = new Date().toLocaleString();
    const fileSize = (imageData.length * 0.75 / 1024).toFixed(2) + ' KB';

    document.getElementById('imageResolution').textContent = resolutionText;
    document.getElementById('imageTimestamp').textContent = timestamp;
    document.getElementById('imageSize').textContent = fileSize;

    // Show preview section, hide camera
    document.getElementById('scanner-section').style.display = 'none';
    document.getElementById('previewSection').style.display = 'block';
    document.getElementById('resultsSection').style.display = 'none';

    // Smooth scroll
    setTimeout(() => {
        document.getElementById('previewSection').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

function clearPreview() {
    document.getElementById('previewSection').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'none';
    document.getElementById('scanner-section').style.display = 'block';
    capturedCanvas = null;
}

function retakeImage() {
    document.getElementById('previewSection').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'none';
    document.getElementById('scanner-section').style.display = 'block';
}

// AI Analysis Functions
function analyzeImage() {
    if (!capturedCanvas) {
        alert('No image captured');
        return;
    }

    document.getElementById('previewSection').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'block';
    document.getElementById('analysisLoading').style.display = 'flex';
    document.getElementById('analysisResults').style.display = 'none';

    // Simulate AI analysis with realistic delay
    setTimeout(() => {
        displayAnalysisResults();
    }, 2000);

    // Smooth scroll
    setTimeout(() => {
        document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

function displayAnalysisResults() {
    // Get current time for processing duration
    const startTime = Date.now();
    const processingTime = (Math.random() * 1500 + 500).toFixed(0) + ' ms';

    // Simulated AI results
    const analysisData = {
        objects: ['Smartphone', 'Electronic Device', 'Mobile Phone', 'Consumer Electronics'],
        confidence: Math.random() * 30 + 70,
        features: ['Screen Display', 'Camera Lens', 'Antenna', 'Charging Port', 'Speaker Grille', 'Status LED'],
        insights: 'This image contains a modern smartphone with visible camera and display components. The device appears to be in good condition with no visible damage. High-resolution imaging capabilities detected with multiple camera lenses.',
        accuracy: Math.random() * 25 + 75,
        processingTime: processingTime
    };

    // Display primary object
    document.getElementById('primaryObject').textContent = analysisData.objects[0];
    const confidence = Math.round(analysisData.confidence);
    document.getElementById('confidenceText').textContent = confidence + '%';
    document.getElementById('confidenceFill').style.width = confidence + '%';

    // Display features
    const featuresList = document.getElementById('featuresList');
    featuresList.innerHTML = '';
    analysisData.features.forEach(feature => {
        const tag = document.createElement('div');
        tag.className = 'feature-tag';
        tag.textContent = feature;
        featuresList.appendChild(tag);
    });

    // Display insights
    document.getElementById('insightsText').textContent = analysisData.insights;

    // Display metadata
    document.getElementById('processingTime').textContent = analysisData.processingTime;
    document.getElementById('accuracy').textContent = Math.round(analysisData.accuracy) + '%';

    // Show results
    document.getElementById('analysisLoading').style.display = 'none';
    document.getElementById('analysisResults').style.display = 'grid';
}

// Export and Share Functions
function downloadResults() {
    if (!capturedCanvas) return;

    const link = document.createElement('a');
    link.href = document.getElementById('resultImage').src;
    link.download = `visionscan-analysis-${Date.now()}.jpg`;
    link.click();
}

function shareResults() {
    const text = 'Check out my VisionScan AI analysis! 📱🤖';
    if (navigator.share) {
        navigator.share({
            title: 'VisionScan AI Results',
            text: text,
            url: window.location.href
        }).catch(err => console.log('Share cancelled'));
    } else {
        alert('Share: ' + text);
    }
}

function scanAgain() {
    retakeImage();
    if (!cameraActive) {
        startCamera();
    }
    document.getElementById('scanner-section').scrollIntoView({ behavior: 'smooth' });
}

// Navigation Functions
function scrollToScanner() {
    const scannerSection = document.getElementById('scanner');
    if (scannerSection) {
        scannerSection.scrollIntoView({ behavior: 'smooth' });
        if (!cameraActive) {
            setTimeout(() => startCamera(), 500);
        }
    }
}

// Smooth scroll for navigation links
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('href');
        if (target.startsWith('#')) {
            const element = document.querySelector(target);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });
});

// Update active nav link on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(current)) {
            link.classList.add('active');
        }
    });
});

// Error handling
window.addEventListener('error', (e) => {
    console.error('Application error:', e.error);
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
});

// Check for camera support
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.warn('Camera API not supported');
    document.querySelector('.camera-hint').textContent = '❌ Camera not supported in this browser';
}