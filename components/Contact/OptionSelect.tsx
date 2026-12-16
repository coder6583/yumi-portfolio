import { Select } from "@chakra-ui/react";
import { forwardRef } from "react";

// A dropdown that starts on "ーー" (counts as not chosen)
const OptionSelect = forwardRef<
  HTMLSelectElement,
  { options: Record<string, string>; id: string; isInvalid?: boolean } & Omit<
    React.SelectHTMLAttributes<HTMLSelectElement>,
    "size"
  >
>(function OptionSelect({ options, ...props }, ref) {
  return (
    <Select ref={ref} {...props}>
      <option value="">ーー</option>
      {Object.entries(options).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </Select>
  );
});

export default OptionSelect;
