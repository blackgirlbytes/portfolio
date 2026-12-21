"use client";

import { useEffect } from "react";

const destinations = new Map([
  ["writing", "writing/"], ["blogs", "writing/"], ["blog", "writing/"], ["work", "writing/"],
  ["latest", "writing/"], ["talks", "speaking/"], ["speaking", "speaking/"], ["videos", "speaking/"],
  ["open-source", "open-source/"], ["oss", "open-source/"], ["podcasts", "podcasts/"],
  ["streams", "streams/"], ["live-streams", "streams/"], ["essays", "essays/"], ["devrel", "essays/"],
  ["about", "about/"], ["resume", "about/#resume"], ["products", "products/"],
]);

export function LegacyLinks() {
  useEffect(() => {
    function redirect() {
      const path = destinations.get(location.hash.slice(1).toLowerCase());
      if (path) location.replace("./" + path);
    }
    redirect();
    window.addEventListener("hashchange", redirect);
    return () => window.removeEventListener("hashchange", redirect);
  }, []);
  return null;
}
