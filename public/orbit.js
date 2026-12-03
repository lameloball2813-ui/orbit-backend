"use strict";

async function openWebsite() {
  const status = document.getElementById("status");
  try {
    const sites = {
      YouTube: "https://www.youtube.com/",
      Spotify: "https://open.spotify.com/",
      TikTok: "https://www.tiktok.com/",
      X: "https://x.com/",
      Wikipedia: "https://en.wikipedia.org/",
    };
    const site = new URLSearchParams(location.search).get("site") || "YouTube";
    if (!Object.hasOwn(sites, site)) throw new Error("Unknown website.");

    const { ScramjetController } = $scramjetLoadController();
    const controller = new ScramjetController({
      files: {
        wasm: "/scram/scramjet.wasm.wasm",
        all: "/scram/scramjet.all.js",
        sync: "/scram/scramjet.sync.js",
      },
    });
    await controller.init();
    await registerSW();
    await navigator.serviceWorker.ready;
    const connection = new BareMux.BareMuxConnection("/baremux/worker.js");
    const websocket = new URL("/wisp/", location.href);
    websocket.protocol = location.protocol === "https:" ? "wss:" : "ws:";
    await connection.setTransport("/libcurl/index.mjs", [{ websocket: websocket.href }]);
    const frame = controller.createFrame();
    frame.frame.title = site;
    frame.frame.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
    document.body.append(frame.frame);
    status.remove();
    frame.go(sites[site]);
  } catch (error) {
    status.textContent = "Couldn’t open the website. " + error.message;
  }
}

openWebsite();
