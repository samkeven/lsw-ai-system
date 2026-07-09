import { PIPELINE_STEPS, type StepState } from "@/hooks/useAnalyzePipeline";

function Dot({ status }: { status: StepState[keyof StepState] }) {
  const base = "h-2.5 w-2.5 shrink-0 rounded-full border border-current";
  if (status === "done") return <span className={`${base} bg-current`} />;
  if (status === "start") return <span className={`${base} animate-pulse bg-current`} />;
  if (status === "error") return <span className={`${base} bg-current`} />;
  return <span className={base} />;
}

export function ProgressSteps({ steps }: { steps: StepState }) {
  return (
    <ol className="flex w-full flex-col gap-2 border border-black p-4 text-sm dark:border-white sm:flex-row sm:justify-between">
      {PIPELINE_STEPS.map(({ key, label }, index) => {
        const status = steps[key];
        const isError = status === "error";
        return (
          <li
            key={key}
            className={`flex items-center gap-2 ${
              isError ? "text-red-600 dark:text-red-400" : "text-black dark:text-white"
            } ${status === "idle" ? "opacity-40" : "opacity-100"}`}
          >
            <Dot status={status} />
            <span>
              {index + 1}. {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
