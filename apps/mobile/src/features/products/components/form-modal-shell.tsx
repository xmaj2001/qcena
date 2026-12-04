import type { ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppIcon } from "@/shared/components/app-icon";

type FormModalShellProps = {
  visible: boolean;
  title: string;
  subtitle?: string;
  submitLabel: string;
  isSubmitting: boolean;
  isLoading?: boolean;
  error?: string | null;
  onClose: () => void;
  onSubmit: () => void;
  children: ReactNode;
};

export function FormModalShell({
  visible,
  title,
  subtitle,
  submitLabel,
  isSubmitting,
  isLoading = false,
  error,
  onClose,
  onSubmit,
  children,
}: FormModalShellProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={isSubmitting ? undefined : onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 bg-surface-light dark:bg-surface-dark"
      >
        {/* Header */}
        <View
          style={{
            paddingTop: Math.max(insets.top, Platform.OS === "web" ? 16 : 12),
          }}
          className="flex-row items-center justify-between border-b border-qcena-border bg-white px-4 pb-3 dark:border-qcena-border-dark dark:bg-surface-dark-card"
        >
          <View className="flex-1 pr-3">
            <Text className="text-base font-extrabold text-qcena-foreground dark:text-qcena-foreground-dark">
              {title}
            </Text>
            {subtitle && (
              <Text className="text-xs text-qcena-muted dark:text-qcena-muted-dark">
                {subtitle}
              </Text>
            )}
          </View>

          <Pressable
            onPress={onClose}
            disabled={isSubmitting}
            accessibilityLabel="Fechar formulário"
            className="h-9 w-9 items-center justify-center rounded-xl bg-surface-light-muted active:opacity-75 dark:bg-surface-dark-muted"
          >
            <AppIcon name="close" size={18} color="#F9572A" />
          </Pressable>
        </View>

        {/* Body */}
        {isLoading ? (
          <View className="flex-1 items-center justify-center gap-3 p-6">
            <ActivityIndicator size="large" color="#F9572A" />
            <Text className="text-xs font-medium text-qcena-muted dark:text-qcena-muted-dark">
              A carregar detalhes...
            </Text>
          </View>
        ) : (
          <ScrollView
            className="flex-1"
            contentContainerClassName="mx-auto w-full max-w-2xl gap-4 px-4 py-5 pb-8"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {error && (
              <View className="rounded-2xl border border-red-300 bg-red-50 px-3.5 py-2.5 dark:border-red-800/70 dark:bg-red-950/60">
                <Text className="text-xs font-medium text-red-700 dark:text-red-300">
                  {error}
                </Text>
              </View>
            )}

            {children}
          </ScrollView>
        )}

        {/* Footer */}
        <View
          style={{
            paddingBottom: Math.max(insets.bottom, Platform.OS === "web" ? 16 : 12),
          }}
          className="border-t border-qcena-border bg-white px-4 pt-3 dark:border-qcena-border-dark dark:bg-surface-dark-card"
        >
          <View className="mx-auto w-full max-w-2xl flex-row items-center gap-3">
            <Pressable
              onPress={onClose}
              disabled={isSubmitting}
              className="flex-1 items-center justify-center rounded-2xl border border-qcena-border py-3 active:opacity-75 dark:border-qcena-border-dark"
            >
              <Text className="text-xs font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
                Cancelar
              </Text>
            </Pressable>

            <Pressable
              onPress={onSubmit}
              disabled={isSubmitting || isLoading}
              className="flex-[2] flex-row items-center justify-center gap-2 rounded-2xl bg-brand-500 py-3 active:opacity-85"
            >
              {isSubmitting && (
                <ActivityIndicator size="small" color="#FFFFFF" />
              )}
              <Text className="text-xs font-bold text-white">
                {isSubmitting ? "A guardar..." : submitLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
