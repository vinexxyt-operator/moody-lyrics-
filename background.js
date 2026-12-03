
"use strict";

// Receive song information from content.js
chrome.runtime.onMessage.addListener((message, sender) => {

  if (message.type !== "MOODY_SONG_DETECTED") {
    return;
  }

  if (!message.song || !message.song.title) {
    return;
  }

  const songData = {
    title: message.song.title,
    artist: message.song.artist || "Unknown artist",
    source: message.song.source,
    url: message.song.url,
    detectedAt: Date.now(),
    tabId: sender.tab?.id ?? null
  };

  // Save the detected song
  chrome.storage.local.set({
    currentSong: songData
  });

  console.log("[Moody Lyrics] Song saved:", songData);

});
