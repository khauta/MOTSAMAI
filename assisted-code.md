# Assisted Code Documentation

This file documents the architectural decisions, libraries used, and implementation details for the enhanced multimedia features of the `sounds-radio-app`.

## 1. Streaming Media Support

### Libraries

- **video.js**: Industry standard for HTML5 video playback. Chosen for its robustness, plugin ecosystem, and cross-browser compatibility.
- **videojs-contrib-dash**: Adds MPEG-DASH support to video.js. Essential for adaptive streaming.

### Implementation Rationale

We wrapped `video.js` in a Lit component (`stream-player`) to maintain the application's component-based architecture. This allows us to declarative use the player tag `<stream-player>` anywhere in the app with property bindings for source and type.

The player handles lifecycle events (initialization on mount, disposal on unmount) to prevent memory leaks, which is critical in a Single Page Application (SPA).

## 2. Dynamic Live Feed

### Libraries

- **socket.io-client**: Enables real-time, bi-directional communication between the client and server. Used to push "hot content" updates to the feed without polling.
- **dompurify**: A DOM-only, super-fast, uber-tolerant XSS sanitizer for HTML, MathML, and SVG. Since we are injecting dynamic HTML/SVG content from an external source (the feed), sanitization is non-negotiable for security.

### Design

The `live-feed` component acts as a "hot content" container. It establishes a WebSocket connection on mount. Incoming messages are sanitized and then rendered into a scrollable area. This supports rich media (images, SVGs, formatted text) to be pushed live to users.

## 3. Local Media Import & Transcoding

### Libraries

- **@ffmpeg/ffmpeg & @ffmpeg/util**: WebAssembly port of FFmpeg.
- **Rationale**: Browsers have limited support for audio formats (mostly MP3, WAV, OGG, AAC). Many legacy or specific formats like WMA are not supported natively. By using FFmpeg in the browser (via WebAssembly), we can transcode these files client-side into a playable format (like MP3 or WAV) without sending the file to a server.

### Workflow

1. User selects a file.
2. If the file is natively supported, play directly.
3. If not (e.g., WMA), load FFmpeg engine.
4. Transcode file to MP3/WAV.
5. Play the transcoded Blob.

## Component Architecture

- **`stream-player.ts`**: Handles video/audio streaming playback.
- **`live-feed.ts`**: Manages the websocket connection and renders safe HTML.
- **`local-importer.ts`**: Handles file selection and client-side transcoding.
