"use client";

import { useEffect } from "react";

// marque la page comme hydratee cote client, les tests e2e attendent ce
// signal avant de remplir un formulaire : sans lui, un clic trop precoce
// declenche une soumission native du navigateur au lieu du handler react
export default function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);

  return null;
}
