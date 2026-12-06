"use client";

import { useEffect } from "react";

import { loadGoogleTagManager } from "../model/google-tag-manager";

export function GoogleTagManager({ id }: { id: string }) {
  useEffect(() => {
    loadGoogleTagManager(id);
  }, [id]);

  return null;
}
