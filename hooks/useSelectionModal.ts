import { useCallback, useState } from "react";
import { Keyboard } from "react-native";

export const useSelectionModal = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedValue, setSelectedValue] = useState<string | null>(null);

  const open = useCallback((currentValue?: string) => {
    Keyboard.dismiss();
    if (currentValue !== undefined) {
      setSelectedValue(currentValue);
    }
    setIsVisible(true);
  }, []);

  const close = useCallback(() => {
    setIsVisible(false);
  }, []);

  const handleSelect = useCallback(
    (value: string, onSelect?: (val: string) => void) => {
      setSelectedValue(value);
      if (onSelect) {
        onSelect(value);
      }
      close();
    },
    [close],
  );

  return {
    isVisible,
    selectedValue,
    open,
    close,
    handleSelect,
  };
};
