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
let stream = null;

async function startCamera() {
    const video = document.getElementById("cameraFeed");
    const hint = document.querySelector(".camera-hint");

    if (!video) {
        console.error("cameraFeed element not found");
        return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (hint) hint.textContent = "❌ Camera is not supported.";
        return;
    }

    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: "environment" }
            },
            audio: false
        });

        video.srcObject = stream;
        video.autoplay = true;
        video.playsInline = true;
        video.muted = true;

        await video.play();

        if (hint) {
            hint.textContent = "📷 Camera is active — Ready to capture";
        }

        console.log("VisionScan camera started");
    } catch (error) {
        console.error("Camera error:", error);

        if (hint) {
            if (error.name === "NotAllowedError") {
                hint.textContent =
                    "❌ Camera permission denied. Allow camera access in your browser settings.";
            } else {
                hint.textContent =
                    "❌ Could not start camera. Please try again.";
            }
        }
    }
}

// Start camera after the page has loaded
window.addEventListener("DOMContentLoaded", startCamera);

// Stop camera when leaving the page
window.addEventListener("beforeunload", () => {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
});

// Keep your navigation highlighting
window.addEventListener("scroll", () => {
    const sections = document.querySelectorAll("section[id]");
    let current = "";

    sections.forEach(section => {
        const sectionTop = section.offsetTop;

        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute("id");
        }
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");

        if (link.getAttribute("href").includes(current)) {
            link.classList.add("active");
        }
    });
});
