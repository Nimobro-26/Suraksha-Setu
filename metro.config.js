const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

const localDir = path.resolve(__dirname, ".local");
const escapedPath = localDir.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

config.resolver = config.resolver || {};
config.resolver.blockList = [
  new RegExp(`^${escapedPath}[\\/\\\\].*$`),
];

module.exports = config;
