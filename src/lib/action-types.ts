export type ActionState =
  | {
      ok: boolean;
      error?: string;
      message?: string;
      fieldErrors?: Record<string, string[] | undefined>;
    }
  | null;

export const initialActionState: ActionState = null;
