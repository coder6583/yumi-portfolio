import { useRef, useState } from "react";
import styles from "./ContactForm.module.css";
import InputRow from "./InputRow";
import { Input } from "@chakra-ui/react";
import ContactButton from "./ContactButton";
import OptionSelect from "./OptionSelect";
import SaxLessonForm from "./SaxLessonForm";
import ChooseHelpForm from "./ChooseHelpForm";
import ArtLessonForm from "./ArtLessonForm";
import ArtRequestForm from "./ArtRequestForm";
import SaxRequestForm from "./SaxRequestForm";
import { CategoryFormProps, SELECT_REQUIRED, errorMessage } from "./formTypes";
import {
  AGES,
  CATEGORIES,
  EMAIL_PATTERN,
  GENDERS,
  LIMITS,
} from "@/functions/contact/contactFields";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";

const CATEGORY_FORMS: Record<string, (props: CategoryFormProps) => JSX.Element> =
  {
    "sax-lesson": SaxLessonForm,
    "choose-help": ChooseHelpForm,
    "art-lesson": ArtLessonForm,
    "art-request": ArtRequestForm,
    "sax-request": SaxRequestForm,
  };

export default function ContactForm(): JSX.Element {
  const {
    handleSubmit,
    register,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    // Drop answers from a category the visitor switched away from
    shouldUnregister: true,
  });

  // When the form was opened; the server treats very fast sends as bots
  const openedAt = useRef(Date.now());
  const [sent, setSent] = useState<{ autoReply: boolean } | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  const category = watch("category") as string | undefined;
  const CategoryForm = category ? CATEGORY_FORMS[category] : undefined;

  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    setSendError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...values,
          elapsedMs: Date.now() - openedAt.current,
        }),
      });
      if (res.status === 429) {
        setSendError(
          "短時間に何度も送信されています。しばらく時間をおいてからお試しください。"
        );
        return;
      }
      if (!res.ok) throw new Error(`status ${res.status}`);
      const data = await res.json();
      setSent({ autoReply: !!data.autoReply });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      console.error(e);
      setSendError(
        "送信できませんでした。お手数ですが、時間をおいてもう一度お試しください。"
      );
    }
  };

  if (sent) {
    return (
      <div className={styles.parent}>
        <div className={styles.thanks}>
          <div className={styles.thanksTitle}>送信しました</div>
          <p>
            お問い合わせいただき、ありがとうございます。
            <br />
            内容を確認のうえ、2〜3日以内にご連絡いたします。
          </p>
          {sent.autoReply && (
            <p className={styles.thanksNote}>
              ご入力いただいたメールアドレスに確認メールをお送りしました。
              届いていない場合は、迷惑メールフォルダもご確認ください。
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.parent}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <InputRow
          htmlFor="name"
          label="お名前"
          required
          error={errorMessage(errors, "name")}
          customInput={
            <Input
              id="name"
              width={"100%"}
              autoComplete="name"
              isInvalid={!!errors.name}
              {...register("name", {
                required: "お名前を入力してください。",
                validate: (v: string) =>
                  v.trim() !== "" || "お名前を入力してください。",
                maxLength: {
                  value: LIMITS.name,
                  message: `${LIMITS.name}文字以内で入力してください。`,
                },
              })}
            />
          }
        />
        <InputRow
          htmlFor="email"
          label="Eメール"
          required
          error={errorMessage(errors, "email")}
          customInput={
            <Input
              id="email"
              type="email"
              width={"100%"}
              autoComplete="email"
              isInvalid={!!errors.email}
              {...register("email", {
                required: "Eメールを入力してください。",
                setValueAs: (v: string) => v.trim(),
                pattern: {
                  value: EMAIL_PATTERN,
                  message: "有効なEメールアドレスを入力してください。",
                },
                maxLength: {
                  value: LIMITS.email,
                  message: "有効なEメールアドレスを入力してください。",
                },
              })}
            />
          }
        />
        <InputRow
          htmlFor="gender"
          label="性別"
          customInput={
            <OptionSelect id="gender" options={GENDERS} {...register("gender")} />
          }
        />
        <InputRow
          htmlFor="age"
          label="年齢区分"
          customInput={
            <OptionSelect id="age" options={AGES} {...register("age")} />
          }
        />
        <InputRow
          htmlFor="category"
          label="カテゴリー"
          required
          error={errorMessage(errors, "category")}
          customInput={
            <OptionSelect
              id="category"
              options={CATEGORIES}
              isInvalid={!!errors.category}
              {...register("category", { required: SELECT_REQUIRED })}
            />
          }
        />
        {CategoryForm ? (
          <CategoryForm register={register} errors={errors} />
        ) : (
          <div className={styles.noneText}>カテゴリーを選択してください。</div>
        )}

        {/* Hidden from people; bots tend to fill it in */}
        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
        </div>

        {sendError && (
          <div className={styles.sendError} role="alert">
            {sendError}
          </div>
        )}
        <ContactButton isSubmitting={isSubmitting} />
      </form>
    </div>
  );
}
