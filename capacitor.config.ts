import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "bf.addiba.mobile",
  appName: "ADDIBA",
  webDir: "www",
  backgroundColor: "#101f3c",
  ios: {
    contentInset: "automatic"
  },
  android: {
    allowMixedContent: false
  }
};

export default config;
