"use client";
import { Sparkles } from "lucide-react";
import { openAssistant } from "../assistant/AssistantWidget";

export function AskAiButton({ label = "Ask King AI", className = "glass btn btn-lg relative text-white hover:bg-white/15" }: { label?: string; className?: string }) {
  return (
    <button type="button" data-magnetic onClick={() => openAssistant()} className={className}>
      <Sparkles size={16} className="text-[#c9a6ff]" /> {label}
    </button>
  );
}
