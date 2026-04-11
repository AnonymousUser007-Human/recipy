import { forwardRef, type InputHTMLAttributes } from "react";

export type HiddenFieldProps = InputHTMLAttributes<HTMLInputElement>;

/** Native hidden input for form posts / ids */
const HiddenField = forwardRef<HTMLInputElement, HiddenFieldProps>(
  function HiddenField(props, ref) {
    return <input ref={ref} type="hidden" {...props} />;
  }
);

export { HiddenField };
