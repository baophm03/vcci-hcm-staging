import { ScrollToTopOnNavigate } from "@/components/shared/scroll-to-top-on-navigate";

export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <ScrollToTopOnNavigate />
      <div className="container mx-auto animate-pulse px-4 py-4 sm:px-6 lg:px-10 lg:pb-6">
        <div className="mb-8">
          <div className="h-9 w-72 max-w-full rounded bg-slate-200" />
          <div className="mt-3 h-[3px] w-16 rounded-full bg-slate-200" />
        </div>
        <div className="flex flex-col gap-10 xl:flex-row xl:gap-14">
          <div className="min-w-0 flex-1 space-y-9">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="grid gap-5 sm:grid-cols-[250px_minmax(0,1fr)]">
                <div className="aspect-[3/2] rounded-md bg-slate-200" />
                <div className="space-y-3">
                  <div className="h-4 w-32 rounded bg-slate-100" />
                  <div className="h-5 w-full rounded bg-slate-200" />
                  <div className="h-5 w-2/3 rounded bg-slate-200" />
                  <div className="h-4 w-full rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
          <div className="hidden space-y-5 xl:block xl:w-[320px]">
            <div className="h-48 rounded-[22px] bg-slate-200" />
            <div className="h-72 rounded-[22px] bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
