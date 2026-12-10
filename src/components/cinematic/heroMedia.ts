import poster from '../../assets/homepage-hero-coast.webp';

export const heroPlaybackId = '77tghnB4iygVMhkZhsGZK013M019tUbvgEa7G8aMM93VI';
const stream = `https://stream.mux.com/${heroPlaybackId}.m3u8`;
// One film for the hero and lens. HLS adapts quality to the viewport/network.
export const heroMedia = { desktop: stream, mobile: stream, poster };
