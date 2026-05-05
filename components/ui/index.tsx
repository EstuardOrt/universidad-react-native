import React from "react";
import {
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewProps,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";
import { styled } from "nativewind";
import { SafeAreaView as RNSafeAreaView, NativeSafeAreaViewProps } from "react-native-safe-area-context";

const StyledSafeAreaView = styled(RNSafeAreaView);

interface UDVButtonProps extends TouchableOpacityProps {
  label: string;
  variant?: "primary" | "secondary" | "outline";
}

export const UDVButton: React.FC<UDVButtonProps> = ({
  label,
  variant = "primary",
  className = "",
  onPress,
  ...props
}) => {
  const baseStyles =
    "p-4 rounded-lg items-center justify-center active:opacity-80";
  const variants = {
    primary: "bg-udvblue",
    secondary: "bg-udvgold",
    outline: "border-2 border-udvblue bg-transparent",
  };
  const textColors = {
    primary: "text-white",
    secondary: "text-udvblue",
    outline: "text-udvblue",
  };

  const handlePress = (e: any) => {
    Keyboard.dismiss();
    if (onPress) {
      onPress(e);
    }
  };

  return (
    <TouchableOpacity
      className={`${baseStyles} ${variants[variant]} ${className}`}
      onPress={handlePress}
      {...props}
    >
      <Text className={`${textColors[variant]} font-bold text-lg`}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

interface UDVInputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const UDVInput: React.FC<UDVInputProps> = ({
  label,
  error,
  className = "",
  multiline = false,
  numberOfLines = 1,
  editable = true,
  ...props
}) => {
  return (
    <View className={`mb-4 m-2 ${className} ${!editable ? "opacity-50" : ""}`}>
      {label && (
        <Text className="text-udvblue font-semibold mb-2">{label}</Text>
      )}
      <TextInput
        editable={editable}
        className={`bg-white border p-4 rounded-lg text-lg text-slate-800 focus:border-udvgold ${
          error ? "border-red-500" : "border-slate-200"
        } ${multiline ? "h-32 text-top" : ""} ${!editable ? "bg-slate-50" : ""}`}
        placeholderTextColor="#94a3b8"
        multiline={multiline}
        numberOfLines={numberOfLines}
        textAlignVertical={multiline ? "top" : "center"}
        {...props}
      />
      {error && (
        <Text className="text-red-500 text-sm mt-1 ml-1 font-medium">{error}</Text>
      )}
    </View>
  );
};

export const UDVDateInput: React.FC<UDVInputProps> = ({ value = "", onChangeText, ...props }) => {
  const [internalError, setInternalError] = React.useState("");

  const formatDatePicker = (text: string, prevValue: string) => {
    if (text.length < prevValue.length) {
      if (prevValue.endsWith("/")) return text.slice(0, -1);
      return text;
    }
    const cleaned = text.replace(/\D/g, "");
    let formatted = "";
    if (cleaned.length > 0) {
      formatted = cleaned.slice(0, 2);
      if (cleaned.length > 2) {
        formatted += "/" + cleaned.slice(2, 4);
        if (cleaned.length > 4) formatted += "/" + cleaned.slice(4, 8);
      } else if (cleaned.length === 2) formatted += "/";
    }

    let errorMsg = "";
    if (cleaned.length >= 2) {
      const day = parseInt(cleaned.slice(0, 2));
      if (day > 31 || day === 0) errorMsg = "Día inválido (01-31)";
    }
    if (cleaned.length >= 4) {
      const month = parseInt(cleaned.slice(2, 4));
      if (month > 12 || month === 0) errorMsg = "Mes inválido (01-12)";
      else {
        const day = parseInt(cleaned.slice(0, 2));
        const daysInMonth = new Date(2000, month, 0).getDate();
        if (day > daysInMonth) errorMsg = `Este mes solo tiene ${daysInMonth} días`;
      }
    }
    setInternalError(errorMsg);
    return formatted.slice(0, 10);
  };

  return (
    <UDVInput
      {...props}
      value={value}
      onChangeText={(text) => onChangeText?.(formatDatePicker(text, value))}
      error={internalError || props.error}
      keyboardType="numeric"
      maxLength={10}
    />
  );
};

export const UDVCuiInput: React.FC<UDVInputProps> = ({ value = "", onChangeText, ...props }) => {
  const [internalError, setInternalError] = React.useState("");

  const handleCuiChange = (text: string) => {
    const cleaned = text.replace(/\D/g, "").slice(0, 13);
    if (cleaned.length > 0 && cleaned.length < 13) {
      setInternalError("Debe tener 13 dígitos");
    } else {
      setInternalError("");
    }
    onChangeText?.(cleaned);
  };

  return (
    <UDVInput
      {...props}
      value={value}
      onChangeText={handleCuiChange}
      error={internalError || props.error}
      keyboardType="numeric"
      maxLength={13}
    />
  );
};

export const UDVCard: React.FC<ViewProps> = ({
  children,
  className = "",
  ...props
}) => {
  return (
    <View
      className={`bg-udvbg p-8 m-2 rounded-2xl shadow-sm ${className}`}
      {...props}
    >
      {children}
    </View>
  );
};

export const UDVHeading: React.FC<TextProps> = ({
  children,
  className = "",
  ...props
}) => {
  return (
    <Text
      className={`text-udvblue text-3xl m-2 font-bold ${className}`}
      {...props}
    >
      {children}
    </Text>
  );
};

interface UDVContainerProps extends NativeSafeAreaViewProps {
  keyboardAvoiding?: boolean;
}

export const UDVContainer: React.FC<UDVContainerProps> = ({
  children,
  className = "",
  keyboardAvoiding = false,
  ...props
}) => {
  const content = (
    <StyledSafeAreaView
      className={`flex-1 bg-white p-2 ${className}`}
      {...props}
    >
      {children}
    </StyledSafeAreaView>
  );

  if (keyboardAvoiding) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
      >
        {content}
      </KeyboardAvoidingView>
    );
  }

  return content;
};
