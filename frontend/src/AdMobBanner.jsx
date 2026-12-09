
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdSize,
  BannerAdPosition,
} from "@capacitor-community/admob";

const BANNER_AD_UNIT_IDS = {
  android: "ca-app-pub-2141660421964002/8925242012",
};

// Ads are restricted to selected general-purpose screens.
// No ads on payment, document, account, or privacy workflows.
const AD_ROUTES = [
  "/dashboard",
  "/properties",
  "/tenants",
  "/tenancies",
  "/rent-expiry",
  "/maintenance",
  "/expenses",
  "/reports",
];

let initializationPromise = null;

function isAdRoute(pathname) {
  return AD_ROUTES.includes(pathname);
}

async function initializeAdMob() {
  if (!initializationPromise) {
    initializationPromise = AdMob.initialize().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }

  return initializationPromise;
}

export default function AdMobBanner() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let cancelled = false;

    async function manageBanner() {
      if (!isAdRoute(pathname)) {
        try {
          await AdMob.hideBanner();
        } catch {
          // No banner may be active yet.
        }
        return;
      }

      try {
        let consentInfo = await AdMob.requestConsentInfo();

        if (
          consentInfo.isConsentFormAvailable &&
          consentInfo.status === AdmobConsentStatus.REQUIRED
        ) {
          consentInfo = await AdMob.showConsentForm();
        }

        if (cancelled) return;

        if (!consentInfo.canRequestAds) {
          await AdMob.hideBanner();
          return;
        }

        await initializeAdMob();

        if (cancelled) return;

        const platform = Capacitor.getPlatform();
        const adId = BANNER_AD_UNIT_IDS[platform];

        if (!adId) return;

        await AdMob.showBanner({
          adId,
          adSize: BannerAdSize.ADAPTIVE_BANNER,
          position: BannerAdPosition.BOTTOM_CENTER,
          margin: 0,
          isTesting: true,
        });
      } catch (error) {
        console.error("AdMob banner error:", error);
      }
    }

    manageBanner();

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
}
