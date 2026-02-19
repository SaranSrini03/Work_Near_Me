"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SkillsAvailabilityCardProps {
  data: { village: string; skills: Array<{ name: string; count: number }> } | null;
  language: "en" | "ta" | "hi";
}

export function SkillsAvailabilityCard({ data }: SkillsAvailabilityCardProps) {
  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Workers Available Near You</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card id="skills">
      <CardHeader>
        <CardTitle className="text-base">Workers Available Near You</CardTitle>
        <p className="text-xs text-muted-foreground">{data.village}</p>
      </CardHeader>
      <CardContent className="space-y-2">
        {data.skills.map((skill) => (
          <div key={skill.name} className="flex items-center justify-between">
            <span className="text-sm">{skill.name}</span>
            <span className="text-sm font-medium">{skill.count} available</span>
          </div>
        ))}
        <Button variant="outline" size="sm" className="mt-2 w-full" asChild>
          <a href="#skills">View Detailed Skill Map</a>
        </Button>
      </CardContent>
    </Card>
  );
}
