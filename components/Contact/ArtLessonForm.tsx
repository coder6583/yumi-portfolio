import { Textarea } from "@chakra-ui/react";
import styles from "./ArtLessonForm.module.css";
import InputRow from "./InputRow";
import OptionSelect from "./OptionSelect";
import { CategoryFormProps, SELECT_REQUIRED, errorMessage } from "./formTypes";
import { ART_STYLES, LIMITS } from "@/functions/contact/contactFields";

export default function ArtLessonForm({
  register,
  errors,
}: CategoryFormProps): JSX.Element {
  return (
    <div className={styles.parent}>
      <InputRow
        htmlFor="style"
        label="絵の種類"
        required
        error={errorMessage(errors, "style")}
        customInput={
          <OptionSelect
            id="style"
            options={ART_STYLES}
            isInvalid={!!errors.style}
            {...register("style", { required: SELECT_REQUIRED })}
          />
        }
      />
      <InputRow
        htmlFor="comments"
        label="その他（要望・希望など）"
        error={errorMessage(errors, "comments")}
        customInput={
          <Textarea
            id="comments"
            rows={4}
            {...register("comments", {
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
