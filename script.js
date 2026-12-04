// Global player variable
let player;

// Load YouTube API
function onYouTubeIframeAPIReady() {
    // API is loaded
}

// Extract YouTube video ID from URL
function extractVideoId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

// Download video/audio
document.getElementById('downloadBtn').addEventListener('click', async () => {
    const url = document.getElementById('urlInput').value.trim();
    const format = document.getElementById('formatSelect').value;
    const statusDiv = document.getElementById('status');

    if (!url) {
        statusDiv.textContent = "❌ Please enter a YouTube URL";
        statusDiv.style.color = "red";
        return;
    }

    try {
        statusDiv.textContent = "⏳ Processing...";
        statusDiv.style.color = "blue";

        const videoId = extractVideoId(url);
        if (!videoId) {
            throw new Error("Invalid YouTube URL");
        }

        // Create player
        player = new YT.Player('player', {
            height: '390',
            width: '640',
            videoId: videoId,
            events: {
                'onReady': () => handlePlayerReady(player, format, statusDiv),
                'onError': () => {
                    statusDiv.textContent = "❌ Error loading video";
                    statusDiv.style.color = "red";
                }
            }
        });
    } catch (error) {
        statusDiv.textContent = `❌ Error: ${error.message}`;
        statusDiv.style.color = "red";
    }
});

function handlePlayerReady(player, format, statusDiv) {
    const videoTitle = player.getVideoData().title.replace(/[^a-z0-9]/gi, '_').substring(0, 50);

    if (format === 'mp4') {
        // For MP4, we'll record the video stream
        const mediaStream = player.getIframe().captureStream();
        const mediaRecorder = new MediaRecorder(mediaStream, { mimeType: 'video/webm' });
        const chunks = [];

        mediaRecorder.ondataavailable = (e) => {
            chunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
            const blob = new Blob(chunks, { type: 'video/mp4' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${videoTitle}.mp4`;
            a.click();
            statusDiv.textContent = "✅ Download complete!";
            statusDiv.style.color = "green";
        };

        mediaRecorder.start();
        setTimeout(() => mediaRecorder.stop(), 10000); // Record for 10 seconds (for demo)
    } else if (format === 'mp3') {
        // For MP3, we'll extract audio (simplified)
        statusDiv.textContent = "⚠️ MP3 download requires additional libraries (not implemented in this demo)";
        statusDiv.style.color = "orange";
    }
}
