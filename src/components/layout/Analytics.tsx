"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { publicEnv } from "@/lib/env";
import { applyConsent, readConsent } from "@/lib/analytics";

/**
 * Loads Google Tag Manager with Consent Mode v2 (everything denied until the visitor chooses) and,
 * when a Pixel ID is configured, the Meta Pixel — only after marketing consent.
 * Nothing loads when IDs are not configured, so no tracking runs in development by default.
 */
export function Analytics() {
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const c = readConsent();
    if (c.decided) applyConsent(c);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- consent lives in localStorage, only readable after mount
    setMarketing(c.marketing);
    const onChange = (e: Event) => setMarketing((e as CustomEvent).detail.marketing);
    window.addEventListener("esi:consent", onChange);
    return () => window.removeEventListener("esi:consent", onChange);
  }, []);

  const { gtmId, metaPixelId } = publicEnv;

  return (
    <>
      {gtmId && (
        <>
          <Script id="gtm" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true);
try{var c=JSON.parse(localStorage.getItem('esi_consent_v1')||'null');if(c){gtag('consent','update',{analytics_storage:c.analytics?'granted':'denied',ad_storage:c.marketing?'granted':'denied',ad_user_data:c.marketing?'granted':'denied',ad_personalization:c.marketing?'granted':'denied'});}}catch(e){}
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
        </>
      )}
      {metaPixelId && marketing && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
