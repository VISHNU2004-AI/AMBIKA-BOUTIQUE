"use client";

import React, { useEffect, useRef, Suspense } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { normalizeGtmId, trackPageView } from "@/lib/gtm";

function GtmRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastPathRef = useRef<string>("");

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    const query = searchParams?.toString();
    const fullPath = query ? `${pathname}?${query}` : pathname;
    if (lastPathRef.current === fullPath) return;
    lastPathRef.current = fullPath;
    trackPageView(fullPath);
  }, [pathname, searchParams]);

  return null;
}

export default function GoogleTagManager({ gtmId }: { gtmId?: string | null }) {
  const pathname = usePathname();
  const validId = normalizeGtmId(gtmId);

  // Skip loading GTM inside the Admin Panel so staff activity never pollutes ad analytics
  if (!validId || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <Script
        id="gtm-web-container"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${validId}');`,
        }}
      />
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${validId}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
          title="Google Tag Manager"
        />
      </noscript>
      <Suspense fallback={null}>
        <GtmRouteTracker />
      </Suspense>
    </>
  );
}
