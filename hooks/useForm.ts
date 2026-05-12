import { useCallback, useState } from "react";

interface UseFormOptions<T> {
  initialValues: T;
  onSubmit: (values: T) => Promise<void>;
  validate?: (values: T) => Record<string, string>;
}

export const useForm = <T extends Record<string, any>>({
  initialValues,
  onSubmit,
  validate,
}: UseFormOptions<T>) => {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isValidDate = (dateStr: string) => {
    if (!dateStr || dateStr.length !== 10) return false;
    const [day, month, year] = dateStr.split("/").map(Number);
    if (month < 1 || month > 12) return false;
    if (year < 1900 || year > new Date().getFullYear() + 20) return false;
    const daysInMonth = new Date(year, month, 0).getDate();
    return day >= 1 && day <= daysInMonth;
  };

  const convertToApiDate = (dateStr: string) => {
    if (!dateStr || dateStr.length !== 10) return "";
    const [day, month, year] = dateStr.split("/");
    return `${year}-${month}-${day}`;
  };

  const applyMask = (name: string, value: string) => {
    if (name.toLowerCase() === "cui") {
      return value.replace(/\D/g, "").slice(0, 13);
    }

    if (name.toLowerCase().includes("fecha")) {
      let v = value.replace(/\D/g, "").slice(0, 8);
      if (v.length >= 5) {
        return `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
      } else if (v.length >= 3) {
        return `${v.slice(0, 2)}/${v.slice(2)}`;
      }
      return v;
    }

    return value;
  };

  const handleChange = useCallback(
    (name: keyof T, value: string) => {
      const maskedValue = applyMask(name as string, value);
      setValues((prev) => ({ ...prev, [name]: maskedValue }));

      if (errors[name as string]) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[name as string];
          return newErrors;
        });
      }
    },
    [errors],
  );

  const setFieldValue = useCallback((name: keyof T, value: any) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = async () => {
    if (validate) {
      const validationErrors = validate(values);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      console.error("useForm: Error during submission", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    values,
    setValues,
    errors,
    isSubmitting,
    handleChange,
    setFieldValue,
    handleSubmit,
    isValidDate,
    convertToApiDate,
  };
};
