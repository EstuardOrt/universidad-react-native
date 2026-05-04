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

  return (
    <TouchableOpacity
      className={`${baseStyles} ${variants[variant]} ${className}`}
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

export const UDVContainer: React.FC<NativeSafeAreaViewProps> = ({
  children,
  className = "",
  ...props
}) => {
  return (
    <StyledSafeAreaView className={`flex-1 bg-white p-2 ${className}`} {...props}>
      {children}
    </StyledSafeAreaView>
  );
};
