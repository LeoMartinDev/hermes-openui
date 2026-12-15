import { createContext, useContext } from "react";

export interface FormUiState {
  locked: boolean;
  submittedValues: Record<string, unknown> | null;
  errors: Record<string, string>;
  clearError(name: string): void;
}

export const FormUiContext = createContext<FormUiState>({
  locked: false,
  submittedValues: null,
  errors: {},
  clearError: () => {},
});

export function useFormUi(): FormUiState {
  return useContext(FormUiContext);
}
