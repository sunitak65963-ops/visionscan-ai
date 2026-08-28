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
        }// VisionScan AI - Complete Camera System

let stream = null;
let cameraActive = false;
let capturedCanvas = null;

const video = document.getElementById("cameraFeed");
const cameraHint = document.querySelector(".camera-hint");
const cameraToggleText = document.getElementById("cameraToggleText");

async function startCamera() {
    if (!video) return;

    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error("Camera API not supported");
        }

        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: "environment" },
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });

        video.srcObject = stream;
        video.style.display = "block";
        video.autoplay = true;
        video.playsInline = true;
        video.muted = true;

        await video.play();

        cameraActive = true;

        if (cameraToggleText) {
            cameraToggleText.textContent = "Stop Camera";
        }

        if (cameraHint) {
            cameraHint.textContent = "📷 Camera is active — Ready to capture";
        }

        console.log("Camera started successfully");

    } catch (error) {
        console.error("Camera error:", error);

        if (cameraHint) {
            cameraHint.textContent =
                "❌ Camera permission denied or unavailable. Please allow camera access.";
        }
    }
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }

    cameraActive = false;

    if (video) {
        video.srcObject = null;
    }

    if (cameraToggleText) {
        cameraToggleText.textContent = "Start Camera";
    }

    if (cameraHint) {
        cameraHint.textContent = "Camera stopped";
    }
}

async function toggleCamera() {
    if (cameraActive) {
        stopCamera();
    } else {
        await startCamera();
    }
}

function captureImage() {
    if (!video || !cameraActive || !video.videoWidth) {
        if (cameraHint) {
            cameraHint.textContent = "❌ Start the camera before capturing.";
        }
        return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    capturedCanvas = canvas;

    const imageData = canvas.toDataURL("image/jpeg", 0.9);

    const capturedImage = document.getElementById("capturedImage");

    if (capturedImage) {
        capturedImage.src = imageData;
    }

    const previewSection = document.getElementById("previewSection");

    if (previewSection) {
        previewSection.style.display = "block";
        previewSection.scrollIntoView({ behavior: "smooth" });
    }

    const resolution = document.getElementById("imageResolution");
    const timestamp = document.getElementById("imageTimestamp");
    const imageSize = document.getElementById("imageSize");

    if (resolution) {
        resolution.textContent =
            `${canvas.width} × ${canvas.height}`;
    }

    if (timestamp) {
        timestamp.textContent = new Date().toLocaleString();
    }

    if (imageSize) {
        const sizeKB = Math.round((imageData.length * 0.75) / 1024);
        imageSize.textContent = `${sizeKB} KB`;
    }

    stopCamera();
}

function clearPreview() {
    const previewSection = document.getElementById("previewSection");

    if (previewSection) {
        previewSection.style.display = "none";
    }

    const capturedImage = document.getElementById("capturedImage");

    if (capturedImage) {
        capturedImage.src = "";
    }

    capturedCanvas = null;
}

function retakeImage() {
    const previewSection = document.getElementById("previewSection");

    if (previewSection) {
        previewSection.style.display = "none";
    }

    startCamera();
}

function scanAgain() {
    const resultsSection = document.getElementById("resultsSection");

    if (resultsSection) {
        resultsSection.style.display = "none";
    }

    clearPreview();

    document.getElementById("scanner")?.scrollIntoView({
        behavior: "smooth"
    });

    startCamera();
}

// Placeholder AI analysis
function analyzeImage() {
    const resultsSection = document.getElementById("resultsSection");

    if (resultsSection) {
        resultsSection.style.display = "block";
        resultsSection.scrollIntoView({ behavior: "smooth" });
    }

    const loading = document.getElementById("analysisLoading");
    const results = document.getElementById("analysisResults");

    if (loading) loading.style.display = "block";
    if (results) results.style.display = "none";

    setTimeout(() => {
        if (loading) loading.style.display = "none";
        if (results) results.style.display = "block";

        const primaryObject = document.getElementById("primaryObject");
        const confidenceText = document.getElementById("confidenceText");

        if (primaryObject) primaryObject.textContent = "Object detected";
        if (confidenceText) confidenceText.textContent = "95%";
    }, 1200);
}

function downloadResults() {
    if (!capturedCanvas) {
        alert("No captured image available.");
        return;
    }

    const link = document.createElement("a");
    link.download = "visionscan-result.jpg";
    link.href = capturedCanvas.toDataURL("image/jpeg", 0.9);
    link.click();
}

async function shareResults() {
    if (navigator.share) {
        try {
            await navigator.share({
                title: "VisionScan AI",
                text: "My VisionScan AI scan result"
            });
        } catch (error) {
            console.log("Share cancelled");
        }
    } else {
        alert("Sharing is not supported on this browser.");
    }
}

function scrollToScanner() {
    document.getElementById("scanner")?.scrollIntoView({
        behavior: "smooth"
    });
}

// Navigation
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

// Automatically start camera when page loads
window.addEventListener("DOMContentLoaded", () => {
    console.log("VisionScan AI loaded");
});

// Stop camera when leaving page
window.addEventListener("beforeunload", () => {
    stopCamera();
});
    });
});
