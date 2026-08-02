"use client";

import { useEffect } from "react";
import api from "@/lib/axios";

export default function HomePage() {
  useEffect(() => {
    async function checkBackend() {
      try {
        const response = await api.get("/health/");
        console.log(response.data);
      } catch (error) {
        console.error(error);
      }
    }

    checkBackend();
  }, []);

  return (
    <main>
      <h1>ProjectHub</h1>
      <p>Project Management SaaS</p>
    </main>
  );
}