import { Card, Skeleton } from "@nextui-org/react";
 
export default function Loading() {
  return (
    <div className="h-full w-[100%] lg:w-[60%] flex flex-col gap-5 p-4 justify-between items-center">
      <Card
        className="max-w-4xl flex-1 h-full w-full mx-auto py-4 flex gap-5 px-4"
        shadow="md"
        radius="md"
      >
        <Skeleton className="rounded-lg flex-1">
          <div className="flex-1 rounded-lg bg-default-300"></div>
        </Skeleton>
        <div className="grid sm:grid-cols-2 grid-cols-1 gap-3">
          <div className="space-y-3">
            <Skeleton className="w-full rounded-lg">
              <div className="h-5 w-full rounded-lg bg-default-200"></div>
            </Skeleton>
            <Skeleton className="w-full rounded-lg">
              <div className="h-5 w-full rounded-lg bg-default-200"></div>
            </Skeleton>
          </div>
          <div className="space-y-3">
            <Skeleton className="w-full rounded-lg">
              <div className="h-5 w-full rounded-lg bg-default-200"></div>
            </Skeleton>
            <Skeleton className="w-full rounded-lg">
              <div className="h-5 w-full rounded-lg bg-default-200"></div>
            </Skeleton>
          </div>
        </div>
      </Card>
    </div>
  );
}
 
 