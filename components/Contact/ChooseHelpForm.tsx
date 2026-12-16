import { Input } from "@chakra-ui/react";
import styles from "./ChooseHelp.module.css";
import InputRow from "./InputRow";
import OptionSelect from "./OptionSelect";
import {
  CategoryFormProps,
  INPUT_REQUIRED,
  SELECT_REQUIRED,
  errorMessage,
} from "./formTypes";
import { INSTRUMENTS, normalizeCost } from "@/functions/contact/contactFields";

export default function ChooseHelpForm({
  register,
  errors,
}: CategoryFormProps): JSX.Element {
  return (
    <div className={styles.parent}>
      <InputRow
        htmlFor="instrument"
        label="楽器の種類"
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
        htmlFor="cost"
        label="予算"
        required
        error={errorMessage(errors, "cost")}
        customInput={
          <div className={styles.money}>
            <Input
              id="cost"
              width={"60%"}
              inputMode="numeric"
              placeholder="例: 300000"
              isInvalid={!!errors.cost}
              {...register("cost", {
                required: INPUT_REQUIRED,
                validate: (value: string) =>
                  !!normalizeCost(value) || "数字で入力してください。",
              })}
            />
            <div className={styles.unit}>円</div>
          </div>
        }
      />
    </div>
  );
}
