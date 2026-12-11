"use client";

import { startTransition, type FormEvent } from "react";

/**
 * Submits a form to a server action without React's automatic form reset, so
 * a validation error keeps what the user typed. Includes the clicked submit
 * button's name/value (e.g. intent=publish).
 */
export function keepForm(dispatch: (data: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const data = new FormData(e.currentTarget, submitter);
    startTransition(() => dispatch(data));
  };
}
