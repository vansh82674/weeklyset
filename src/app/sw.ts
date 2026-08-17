import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist } from "serwist";

// This tells TypeScript about the manifest that Serwist injects during the build
declare global {
    interface WorkerGlobalScope extends SerwistGlobalConfig {
        __SW_MANIFEST: (PrecacheEntry | string)[];
    }
}

declare const self: WorkerGlobalScope;

// Initialize the Service Worker
const serwist = new Serwist({
    // A list of URLs that should be cached entirely upfront (pre-cached)
    precacheEntries: self.__SW_MANIFEST,

    // A list of routes that shouldn't be pre-cached but rather cached dynamically as the user navigates
    skipWaiting: true,
    clientsClaim: true,
    navigationPreload: true,

    // Fallback routes and offline caching strategies
    runtimeCaching: defaultCache,
});

serwist.addEventListeners();
