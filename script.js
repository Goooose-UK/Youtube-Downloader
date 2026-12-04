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

        // Extract YouTube video ID
        const videoId = extractVideoId(url);
        if (!videoId) {
            throw new Error("Invalid YouTube URL");
        }

        // Create a temporary YouTube player
        const player = new YT.Player('player', {
            height: '390',
            width: '640',
            videoId: videoId,
            events: {
                'onReady': () => downloadVideo(player, format, statusDiv),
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

function extractVideoId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

function downloadVideo(player, format, statusDiv) {
    const video = player.getVideoData();
    const title = video.title.replace(/[^a-z0-9]/gi, '_').substring(0, 50);

    if (format === 'mp3') {
        // For MP3, we'll use the Web Audio API to extract audio
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const mediaStreamDestination = audioContext.createMediaStreamDestination();
        const source = audioContext.createMediaElementSource(player.getIframe());
        source.connect(mediaStreamDestination);

        // This is a simplified approach - in practice, you'd need to:
        // 1. Capture the audio stream
        // 2. Convert it to MP3 (requires a library like lamejs)
        // 3. Create a download link
        statusDiv.textContent = "⚠️ MP3 download requires additional libraries (not implemented in this demo)";
        statusDiv.style.color = "orange";
    } else {
        // For MP4, we can use the MediaRecorder API
        const mediaStream = player.getIframe().captureStream();
        const mediaRecorder = new MediaRecorder(mediaStream);
        const chunks = [];

        mediaRecorder.ondataavailable = (e) => {
            chunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
            const blob = new Blob(chunks, { type: 'video/mp4' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${title}.mp4`;
            a.click();
            statusDiv.textContent = "✅ Download complete!";
            statusDiv.style.color = "green";
        };

        mediaRecorder.start();
        setTimeout(() => mediaRecorder.stop(), 10000); // Record for 10 seconds (for demo)
    }
}

        statusDiv.textContent = `❌ Error: ${error.message}`;
        statusDiv.style.color = "red";
    }
});
