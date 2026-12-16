import { FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";

// Props every category's extra questions receive
export interface CategoryFormProps {
  register: UseFormRegister<FieldValues>;
  errors: FieldErrors<FieldValues>;
}

export const errorMessage = (
  errors: FieldErrors<FieldValues>,
  name: string
): string | undefined => {
  const message = errors[name]?.message;
  return typeof message === "string" ? message : undefined;
};

export const SELECT_REQUIRED = "選択してください。";
export const INPUT_REQUIRED = "入力してください。";
