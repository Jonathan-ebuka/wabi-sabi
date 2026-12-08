"use client";

/**
 * Flair in the browser: sends forms using the site's PUBLIC key only.
 * Returns null when Flair isn't set up yet, so the site keeps its current form handling.
 */
import { createFlairClient } from "@flair/sdk";

const publicKey = process.env.NEXT_PUBLIC_FLAIR_KEY;
const baseUrl = process.env.NEXT_PUBLIC_FLAIR_URL;

export const flairClient = publicKey && baseUrl ? createFlairClient({ publicKey, baseUrl }) : null;
