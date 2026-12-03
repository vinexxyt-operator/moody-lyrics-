
"use strict";

const songTitle = document.getElementById("songTitle");
const songArtist = document.getElementById("songArtist");
const lyricsBox = document.getElementById("lyrics");
const status = document.getElementById("status");

let lastSearchKey = "";

function normalize(value) {
  return (value || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

function setStatus(message) {
  status.textContent = message;
}

// Search LRCLIB for the current song
async function fetchLyrics(song) {
  const key = `${song.title}-${song.artist}`;

  if (key === lastSearchKey) return;
  lastSearchKey = key;

  setStatus("SEARCHING");
  lyricsBox.textContent = "Searching for lyrics...";

  try {
    const params = new URLSearchParams({
      track_name: song.title
    });

    if (
      song.artist &&
      song.artist !== "Unknown artist"
    ) {
      params.set("artist_name", song.artist);
    }

    const response = await fetch(
      `https://lrclib.net/api/search?${params.toString()}`,
      {
        headers: {
          "X-User-Agent": "MoodyLyrics/1.0 (browser extension)"
        }
      }
    );

    if (response.status === 429) {
      throw new Error("Rate limit reached. Try again later.");
    }

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const results = await response.json();

    if (!Array.isArray(results) || results.length === 0) {
      throw new Error("No lyrics found for this song.");
    }

    // Prefer an exact title and artist match
    const exactMatch = results.find(item =>
      normalize(item.trackName) === normalize(song.title) &&
      (
        !song.artist ||
        song.artist === "Unknown artist" ||
        normalize(item.artistName) === normalize(song.artist)
      )
    );

    if (!exactMatch) {
      throw new Error("No exact match found. Avoiding incorrect lyrics.");
    }

    const lyrics =
      exactMatch.syncedLyrics ||
      exactMatch.plainLyrics;

    if (!lyrics) {
      throw new Error("Lyrics are unavailable for this track.");
    }

    lyricsBox.textContent = lyrics;

    songTitle.textContent = exactMatch.trackName;
    songArtist.textContent = exactMatch.artistName;

    setStatus(
      exactMatch.syncedLyrics ? "SYNCED LYRICS" : "PLAIN LYRICS"
    );

  } catch (error) {
    lyricsBox.textContent = error.message;
    setStatus("UNAVAILABLE");
    console.error("[Moody Lyrics]", error);
  }
}

// Read the currently detected song
function loadCurrentSong() {
  chrome.storage.local.get("currentSong", (data) => {
    const song = data.currentSong;

    if (!song || !song.title) {
      songTitle.textContent = "No song detected";
      songArtist.textContent = "Play music to begin";
      lyricsBox.textContent = "Waiting for a song...";
      setStatus("READY");
      return;
    }

    songTitle.textContent = song.title;
    songArtist.textContent = song.artist || "Unknown artist";

    fetchLyrics(song);
  });
}

// Load song when popup opens
loadCurrentSong();

// Update if another song is detected
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.currentSong) {
    lastSearchKey = "";
    loadCurrentSong();
  }
});
