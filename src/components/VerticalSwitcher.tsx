'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';

type Option = { id: string; name: string };

export function VerticalSwitcher({
  current,
  options,
}: {
  current: string;
  options: Option[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  return (
    <select
      value={current}
      disabled={isPending}
      onChange={(e) => {
        const next = new URLSearchParams(searchParams.toString());
        next.set('vertical', e.target.value);
        startTransition(() => {
          router.push(`?${next.toString()}`);
        });
      }}
      className="text-base font-bold bg-transparent border rounded px-2 py-1 cursor-pointer hover:bg-muted disabled:opacity-50"
      aria-label="Switch vertical"
    >
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  );
}
