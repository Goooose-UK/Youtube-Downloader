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

        // Use yt-convert library to handle downloads
        const result = await ytConvert.download(url, format);

        if (result.success) {
            statusDiv.textContent = "✅ Download complete!";
            statusDiv.style.color = "green";
            // Trigger download
            const a = document.createElement('a');
            a.href = result.url;
            a.download = result.filename;
            a.click();
        } else {
            statusDiv.textContent = `❌ Error: ${result.error}`;
            statusDiv.style.color = "red";
        }
    } catch (error) {
        statusDiv.textContent = `❌ Error: ${error.message}`;
        statusDiv.style.color = "red";
    }
});
