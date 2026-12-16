import { Textarea } from "@chakra-ui/react";
import InputRow from "./InputRow";
import styles from "./SaxRequest.module.css";
import { CategoryFormProps, INPUT_REQUIRED, errorMessage } from "./formTypes";
import { LIMITS } from "@/functions/contact/contactFields";

export default function SaxRequestForm({
  register,
  errors,
}: CategoryFormProps): JSX.Element {
  return (
    <div className={styles.parent}>
      <InputRow
        htmlFor="comments"
        label="要望"
        required
        error={errorMessage(errors, "comments")}
        customInput={
          <Textarea
            id="comments"
            rows={4}
            isInvalid={!!errors.comments}
            {...register("comments", {
              required: INPUT_REQUIRED,
              validate: (value: string) =>
                value.trim() !== "" || INPUT_REQUIRED,
              maxLength: {
                value: LIMITS.comments,
                message: `${LIMITS.comments}文字以内で入力してください。`,
              },
            })}
          />
        }
      />
    </div>
  );
}
