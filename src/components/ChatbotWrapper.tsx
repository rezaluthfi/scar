"use client";

import { usePathname } from "next/navigation";
import Chatbot from "./Chatbot";

export default function ChatbotWrapper() {
  const pathname = usePathname();

  // Hide chatbot on admin and articles pages
  if (!pathname) {
    return <Chatbot />;
  }

  const hideChatbot =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/articles") ||
    pathname.startsWith("/login");

  if (hideChatbot) {
    return null;
  }

  return <Chatbot />;
}
