"use client";

import { useEffect } from "react";
import { hasCookieConsent } from "@/lib/cookie-consent";
import { trackMetaEvent } from "@/lib/meta/track";

/**
 * Wejście na landing jako zdarzenie ViewContent (Pixel i CAPI ze wspólnym
 * event_id), raz na wizytę strony.
 *
 * Osoba z reklamy wchodzi zwykle bez zapisanej zgody i akceptuje baner dopiero
 * tutaj, więc czekamy też na zdarzenie `cookie-consent-updated`.
 *
 * Wysyłka idzie w następnym takcie (setTimeout 0): efekt tej strony i obsługa
 * zgody uruchamiają się przed MetaPixel z layoutu, a ten dopiero wtedy
 * wstawia skrypt piksela. Bez opóźnienia zdarzenie szło tylko z serwera.
 */
export default function ZdarzenieWejscia() {
  useEffect(() => {
    let wyslane = false;
    let licznik: ReturnType<typeof setTimeout> | undefined;

    function wyslij() {
      if (wyslane || !hasCookieConsent("marketing")) return;
      wyslane = true;
      licznik = setTimeout(() => trackMetaEvent("ViewContent"), 0);
    }

    wyslij();
    window.addEventListener("cookie-consent-updated", wyslij);
    return () => {
      window.removeEventListener("cookie-consent-updated", wyslij);
      if (licznik) clearTimeout(licznik);
    };
  }, []);
  return null;
}
