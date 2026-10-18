"use client";

import { useEffect } from "react";

// marque la page comme hydratee cote client, les tests e2e attendent ce
// signal avant d interagir avec un formulaire ou un bouton
export default function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);

  return null;
}
