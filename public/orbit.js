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

    const controller = await initBootstrap();
    const frame = controller.createFrame();
    // Work around Chromium's view-transition crash on YouTube watch pages.
    // https://github.com/MercuryWorkshop/scramjet/issues/222
    const skipViewTransitions = new $scramjet.Plugin("skip-view-transitions");
    skipViewTransitions.tap(frame.hooks.init.post, (context) => {
      context.client.Proxy("Document.prototype.startViewTransition", {
        apply(ctx) {
          ctx.call().skipTransition();
        },
      });
    });
    frame.element.title = site;
    frame.element.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
    document.body.append(frame.element);
    status.remove();
    await frame.go(sites[site]);
  } catch (error) {
    status.textContent = "Couldn’t open the website. " + error.message;
  }
}

openWebsite();
