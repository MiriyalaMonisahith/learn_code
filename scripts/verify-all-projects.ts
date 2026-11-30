import { PROJECTS } from "@/curriculum";
import { PRIMERS_BY_PROJECT } from "@/curriculum/primers";
import { evaluateDomStep } from "@/lib/evaluators/dom";
import { evaluateFullstackStep } from "@/lib/evaluators/fullstack";
import { evaluateJsStep } from "@/lib/evaluators/js";
import { evaluatePrimerTask } from "@/lib/evaluators/primer-task";
import { evaluateSqlStep } from "@/lib/evaluators/sql";
import type { EvaluationResult, FileMap, StepDefinition } from "@/types/curriculum";

async function evaluateStep(
  step: StepDefinition,
  files: FileMap
): Promise<EvaluationResult> {
  if (step.sandbox === "dom") {
    const entry = step.entryFile ?? step.files[0]?.name ?? "";
    const isTs = entry.endsWith(".ts") || entry.endsWith(".tsx");
    return evaluateDomStep(files, step.domTests ?? [], { isTs });
  }
  if (step.sandbox === "js") {
    const entry = step.entryFile ?? step.files[0]?.name ?? "app.js";
    const isTs = entry.endsWith(".ts") || entry.endsWith(".tsx");
    return evaluateJsStep(files[entry] ?? "", step.jsTests ?? [], { isTs });
  }
  if (step.sandbox === "sql") {
    const entry = step.entryFile ?? "query.sql";
    return evaluateSqlStep(
      files[entry] ?? "",
      step.sqlTests ?? [],
      step.seedSql
    );
  }
  return evaluateFullstackStep(files, step.fullstackTests ?? []);
}

async function main() {
  let totalSteps = 0;
  let stepFailures = 0;
  let totalPrimerTasks = 0;
  let primerFailures = 0;

  console.log("FullStack Builder Lab — Verifying Language Academy Tasks & 24 Project Milestones...\n");

  for (const project of PROJECTS) {
    const primer = PRIMERS_BY_PROJECT[project.id];
    console.log(`Track ${project.id}: ${project.stackLabel} — Language Academy`);
    for (const mod of primer.modules) {
      for (const task of mod.tasks) {
        totalPrimerTasks++;
        const starter = await evaluatePrimerTask(
          primer.playground.mode,
          task.starterFiles,
          task.checks
        );
        const solution = await evaluatePrimerTask(
          primer.playground.mode,
          task.solutionFiles,
          task.checks
        );

        if (!starter.passed && solution.passed) {
          console.log(
            `  [PASS] ${task.id} (${mod.tier}) — ${task.title} (${solution.assertions.length}/${solution.assertions.length})`
          );
        } else {
          primerFailures++;
          console.error(`  [FAIL] ${task.id} — ${task.title}`);
          if (starter.passed) console.error("    -> Starter unexpectedly PASSED!");
          if (!solution.passed) {
            for (const a of solution.assertions.filter((x) => !x.passed)) {
              console.error(`    -> ${a.label}: expected ${a.expected}, actual ${a.actual}`);
            }
          }
        }
      }
    }

    console.log(`Project ${project.id}: ${project.title} (${project.stackLabel})`);
    for (const step of project.steps) {
      totalSteps++;
      const starterRes = await evaluateStep(step, step.starterCode);
      const solutionRes = await evaluateStep(step, step.referenceSolution);

      if (!starterRes.passed && solutionRes.passed) {
        console.log(
          `  [PASS] ${step.id} — M${step.stepNumber}: ${step.title} ` +
            `(starter: fail, solution: ${solutionRes.assertions.length}/${solutionRes.assertions.length} pass)`
        );
      } else {
        stepFailures++;
        console.error(`  [FAIL] ${step.id} — M${step.stepNumber}: ${step.title}`);
        if (starterRes.passed) {
          console.error("    -> Starter code unexpectedly PASSED!");
        }
        if (!solutionRes.passed) {
          console.error("    -> Reference solution FAILED:");
          for (const a of solutionRes.assertions.filter((x) => !x.passed)) {
            console.error(
              `       * ${a.label}\n         Expected: ${a.expected}\n         Actual:   ${a.actual}`
            );
          }
          if (solutionRes.runtimeError) {
            console.error(`       * RuntimeError: ${solutionRes.runtimeError}`);
          }
        }
      }
    }
    console.log("");
  }

  console.log(
    `Summary: ${totalPrimerTasks - primerFailures}/${totalPrimerTasks} language tasks verified, ` +
      `${totalSteps - stepFailures}/${totalSteps} project milestones verified.`
  );

  if (primerFailures > 0 || stepFailures > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Verification crashed:", err);
  process.exit(1);
});
