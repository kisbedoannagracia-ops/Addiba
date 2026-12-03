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
  },
  plugins: {
    SystemBars: {
      insetsHandling: "disable",
      initialViewportFitValueHint: "cover",
      style: "DARK",
      hidden: false
    }
  }
};

export default config;
