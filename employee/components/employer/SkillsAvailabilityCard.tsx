"use client";

import { Button } from "@/components/ui/button";

interface SkillsAvailabilityCardProps {
  data: { village: string; skills: Array<{ name: string; count: number }> } | null;
  language: "en" | "ta" | "hi";
}

export function SkillsAvailabilityCard({ data }: SkillsAvailabilityCardProps) {
  if (!data) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
        <p className="text-sm font-medium text-zinc-100">Workers Available Near You</p>
        <p className="text-sm text-zinc-500 mt-4">Loading...</p>
      </div>
    );
  }
  return (
    <div id="skills" className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
      <p className="text-sm font-medium text-zinc-100">Workers Available Near You</p>
      <p className="text-xs text-zinc-500 mt-1">{data.village}</p>
      <div className="mt-4 space-y-2">
        {data.skills.map((skill) => (
          <div key={skill.name} className="flex items-center justify-between">
            <span className="text-sm text-zinc-300">{skill.name}</span>
            <span className="text-sm font-medium text-zinc-100">{skill.count} available</span>
          </div>
        ))}
        <Button variant="outline" size="sm" className="mt-4 w-full border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100" asChild>
          <a href="#skills">View Detailed Skill Map</a>
        </Button>
      </div>
    </div>
  );
}
