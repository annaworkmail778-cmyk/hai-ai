import { Config } from "@remotion/cli/config";

// All footage, voiceover, music and logos live in ../video-assets (see its README).
Config.setPublicDir("../video-assets");
Config.setVideoImageFormat("jpeg");
// If Remotion cannot find a browser, pass --browser-executable=/path/to/chrome on the command line.
