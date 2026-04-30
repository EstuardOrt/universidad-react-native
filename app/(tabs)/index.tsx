import {
  UDVButton,
  UDVCard,
  UDVContainer,
  UDVHeading,
  UDVInput,
} from "@/components/ui";
import React, { useState } from "react";

const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    console.log("Logging in with:", email, password);
  };

  return (
    <UDVContainer>
      <UDVHeading>Bienvenido</UDVHeading>

      <UDVCard className="mt-8">
        <UDVInput
          label="Correo Electrónico"
          placeholder="ejemplo@udv.edu.gt"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <UDVInput
          label="Contraseña"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <UDVButton
          label="Iniciar Sesión"
          onPress={handleLogin}
          variant="primary"
          className="mt-4"
        />

        <UDVButton
          label="Crear Cuenta"
          onPress={() => console.log("Go to Register")}
          variant="secondary"
          className="mt-2"
        />

        <UDVButton
          label="¿Olvidaste tu contraseña?"
          onPress={() => console.log("Reset Password")}
          variant="outline"
          className="mt-4"
        />
      </UDVCard>
    </UDVContainer>
  );
};

export default LoginScreen;
