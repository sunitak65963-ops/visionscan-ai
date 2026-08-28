# visionscan-ai
Premium mobile-first AI camera scanner for hackathon - real-time image analysis with working camera, capture, preview, and AI results
// VisionScan AI - Camera
let stream = null;

const cameraFeed = document.getElementById('cameraFeed');
const cameraContainer = document.getElementById('cameraContainer');

async function startCamera() {
    if (!cameraFeed) return;

    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: 'environment' },
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });

        cameraFeed.srcObject = stream;
        cameraFeed.style.display = 'block';

        await cameraFeed.play();

        if (cameraContainer) {
            cameraContainer.classList.add('camera-active');
        }

        console.log('Camera started successfully');
    } catch (error) {
        console.error('Camera error:', error);

        const hint = document.querySelector('.camera-hint');

        if (hint) {
            if (error.name === 'NotAllowedError') {
                hint.textContent = '❌ Camera permission denied. Please allow camera access.';
            } else {
                hint.textContent = '❌ Unable to access camera.';
            }
        }
    }
}

// Start camera after page loads
window.addEventListener('DOMContentLoaded', startCamera);
