
(() => {
  "use strict";

  // Prevent duplicate initialization
  if (window.__moodyLyricsStarted) return;
  window.__moodyLyricsStarted = true;

  let lastSongKey = "";

  function getText(selectors) {
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      const text = element?.textContent?.trim();

      if (text) return text;
    }

    return "";
  }

  function detectSong() {
    let title = "";
    let artist = "";

    // YouTube Music detection
    if (location.hostname === "music.youtube.com") {

      title = getText([
        ".title.ytmusic-player-bar",
        "ytmusic-player-bar .title"
      ]);

      artist = getText([
        ".byline.ytmusic-player-bar",
        "ytmusic-player-bar .byline"
      ]);

    }

    // Spotify detection
    if (location.hostname === "open.spotify.com") {

      title = getText([
        '[data-testid="context-item-info-title"] a',
        '[data-testid="context-item-info-title"]'
      ]);

      artist = getText([
        '[data-testid="context-item-info-artist"] a',
        '[data-testid="context-item-info-artist"]'
      ]);

    }

    // Wait if no song is detected
    if (!title) return;

    const song = {
      title,
      artist: artist || "Unknown artist",
      source: location.hostname,
      url: location.href
    };

    // Avoid sending duplicate songs
    const songKey = `${song.title}-${song.artist}`;

    if (songKey === lastSongKey) return;

    lastSongKey = songKey;

    console.log("[Moody Lyrics] Detected:", song);

    // Send song information to background.js
    chrome.runtime.sendMessage({
      type: "MOODY_SONG_DETECTED",
      song
    }).catch(error => {
      console.warn("[Moody Lyrics] Message failed:", error);
    });

  }

  // Watch for changes in the music player
  const observer = new MutationObserver(detectSong);

  if (document.body) {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  // Initial detection
  detectSong();

  // Periodic fallback
  setInterval(detectSong, 3000);

})();
    