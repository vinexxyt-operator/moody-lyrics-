
(() => {
  "use strict";

  let lastSong = "";

  function detectSong() {
    let title = "";
    let artist = "";

    // YouTube Music
    if (location.hostname === "music.youtube.com") {
      title =
        document.querySelector(
          ".title.ytmusic-player-bar"
        )?.textContent?.trim() || "";

      artist =
        document.querySelector(
          ".byline.ytmusic-player-bar"
        )?.textContent?.trim() || "";
    }

    // Spotify Web Player
    if (location.hostname === "open.spotify.com") {
      title =
        document.querySelector(
          '[data-testid="context-item-link"]'
        )?.textContent?.trim() || "";

      artist =
        document.querySelector(
          '[data-testid="context-item-info-artist"]'
        )?.textContent?.trim() || "";
    }

    if (!title) return;

    const song = {
      title,
      artist,
      source: location.hostname,
      url: location.href
    };

    const songKey = `${song.title}-${song.artist}`;

    if (songKey === lastSong) return;

    lastSong = songKey;

    console.log("[Moody Lyrics] Song detected:", song);

    window.dispatchEvent(
      new CustomEvent("moody-lyrics-song", {
        detail: song
      })
    );
  }

  // Detect songs when playback information changes
  const observer = new MutationObserver(detectSong);

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });

  detectSong();

  // Periodic fallback
  setInterval(detectSong, 3000);
})();
