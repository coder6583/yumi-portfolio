import { Textarea } from "@chakra-ui/react";
import InputRow from "./InputRow";
import OptionSelect from "./OptionSelect";
import styles from "./SaxLessonForm.module.css";
import { CategoryFormProps, SELECT_REQUIRED, errorMessage } from "./formTypes";
import {
  INSTRUMENTS,
  LESSON_TERMS,
  LIMITS,
} from "@/functions/contact/contactFields";

export default function SaxLessonForm({
  register,
  errors,
}: CategoryFormProps): JSX.Element {
  return (
    <div className={styles.parent}>
      <InputRow
        htmlFor="instrument"
        label="楽器選択"
        required
        error={errorMessage(errors, "instrument")}
        customInput={
          <OptionSelect
            id="instrument"
            options={INSTRUMENTS}
            isInvalid={!!errors.instrument}
            {...register("instrument", { required: SELECT_REQUIRED })}
          />
        }
      />
      <InputRow
        htmlFor="when"
        label="期間選択"
        required
        error={errorMessage(errors, "when")}
        customInput={
          <OptionSelect
            id="when"
            options={LESSON_TERMS}
            isInvalid={!!errors.when}
            {...register("when", { required: SELECT_REQUIRED })}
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
