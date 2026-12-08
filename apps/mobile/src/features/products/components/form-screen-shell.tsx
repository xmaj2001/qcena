import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type FormScreenShellProps = {
  title: string;
  subtitle?: string;
  submitLabel: string;
  isSubmitting: boolean;
  isLoading?: boolean;
  loadError?: string | null;
  error?: string | null;
  onBack: () => void;
  onRetry?: () => void;
  onSubmit: () => void;
  children: ReactNode;
};

/**
 * Shell reutilizável para ecrãs de criação e edição de recursos do catálogo.
 * Segue os tokens de tema (`bg-background`, `bg-card`, `text-foreground`, `bg-primary`).
 */
export function FormScreenShell({
  title,
  subtitle,
  submitLabel,
  isSubmitting,
  isLoading = false,
  loadError = null,
  error = null,
  onBack,
  onRetry,
  onSubmit,
  children,
}: FormScreenShellProps) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      {/* Header */}
      <View
        style={{
          paddingTop: Math.max(insets.top, Platform.OS === "web" ? 16 : 12),
        }}
        className="flex-row items-center gap-3 border-b border-border bg-card px-4 pb-3.5"
      >
        <Pressable
          onPress={onBack}
          disabled={isSubmitting}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          className="h-10 w-10 items-center justify-center rounded-full bg-muted active:opacity-75"
        >
          <Ionicons name="arrow-back" size={20} color="#F97015" />
        </Pressable>

        <View className="flex-1">
          <Text
            numberOfLines={1}
            className="font-display text-lg text-foreground"
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={1}
              className="font-sans text-xs text-muted-foreground"
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Body */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <ActivityIndicator size="large" color="#F97015" />
          <Text className="font-sans text-xs text-muted-foreground">
            A carregar detalhes...
          </Text>
        </View>
      ) : loadError ? (
        <View className="flex-1 items-center justify-center gap-4 p-6">
          <View className="w-full max-w-md items-center gap-3 rounded-2xl border border-destructive/30 bg-card p-5">
            <Ionicons name="alert-circle-outline" size={28} color="#E5483F" />
            <Text className="text-center font-sans text-sm text-foreground">
              {loadError}
            </Text>
            {onRetry ? (
              <Pressable
                onPress={onRetry}
                className="rounded-xl bg-primary px-4 py-2.5 active:opacity-85"
              >
                <Text className="font-sans-semibold text-xs text-primary-foreground">
                  Tentar novamente
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerClassName="mx-auto w-full max-w-2xl gap-4 px-4 py-5 pb-10"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {error ? (
            <View className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3">
              <Text className="font-sans-medium text-xs text-destructive">
                {error}
              </Text>
            </View>
          ) : null}

          {children}
        </ScrollView>
      )}

      {/* Footer */}
      {!loadError ? (
        <View
          style={{
            paddingBottom: Math.max(insets.bottom, Platform.OS === "web" ? 16 : 12),
          }}
          className="border-t border-border bg-card px-4 pt-3"
        >
          <View className="mx-auto w-full max-w-2xl flex-row items-center gap-3">
            <Pressable
              onPress={onBack}
              disabled={isSubmitting}
              className="flex-1 items-center justify-center rounded-2xl border border-border bg-background py-3.5 active:opacity-75"
            >
              <Text className="font-sans-bold text-xs text-foreground">
                Cancelar
              </Text>
            </Pressable>

            <Pressable
              onPress={onSubmit}
              disabled={isSubmitting || isLoading}
              className="flex-[2] flex-row items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 active:opacity-85"
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : null}
              <Text className="font-sans-bold text-xs text-primary-foreground">
                {isSubmitting ? "A guardar..." : submitLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}
