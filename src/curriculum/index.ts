import { PRIMERS_BY_PROJECT } from "@/curriculum/primers";
import { project1 } from "@/curriculum/projects/project1";
import { project2 } from "@/curriculum/projects/project2";
import { project3 } from "@/curriculum/projects/project3";
import { project4 } from "@/curriculum/projects/project4";
import { project5 } from "@/curriculum/projects/project5";
import { project6 } from "@/curriculum/projects/project6";
import type {
  ClientProjectMeta,
  ProjectDefinition,
  StepDefinition,
} from "@/types/curriculum";

export const PROJECTS: ProjectDefinition[] = [
  project1,
  project2,
  project3,
  project4,
  project5,
  project6,
];

export function getProjectById(projectId: number): ProjectDefinition | undefined {
  return PROJECTS.find((p) => p.id === projectId);
}

export function getStepById(stepId: string): StepDefinition | undefined {
  for (const project of PROJECTS) {
    const step = project.steps.find((s) => s.id === stepId);
    if (step) return step;
  }
  return undefined;
}

export function getNextStep(stepId: string): StepDefinition | undefined {
  const allSteps = PROJECTS.flatMap((p) => p.steps);
  const idx = allSteps.findIndex((s) => s.id === stepId);
  if (idx === -1 || idx + 1 >= allSteps.length) return undefined;
  return allSteps[idx + 1];
}

export function getClientCurriculum(): ClientProjectMeta[] {
  return PROJECTS.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    shortTitle: p.shortTitle,
    stackLabel: p.stackLabel,
    description: p.description,
    concepts: p.concepts,
    primer: PRIMERS_BY_PROJECT[p.id],
    steps: p.steps.map((s) => {
      const tests =
        s.domTests ?? s.jsTests ?? s.sqlTests ?? s.fullstackTests ?? [];
      return {
        id: s.id,
        projectId: s.projectId,
        stepNumber: s.stepNumber,
        title: s.title,
        summary: s.summary,
        sandbox: s.sandbox,
        conceptGuide: s.conceptGuide,
        hints: s.hints,
        files: s.files,
        starterCode: s.starterCode,
        referenceSolution: s.referenceSolution,
        entryFile: s.entryFile,
        seedSql: s.seedSql,
        defaultPreviewTab: s.defaultPreviewTab,
        assertionLabels: tests.map((t) => ({ id: t.id, label: t.label })),
        serializedDomTests: s.domTests?.map((t) => ({
          id: t.id,
          label: t.label,
          fnSource: t.fn.toString(),
        })),
      };
    }),
  }));
}
