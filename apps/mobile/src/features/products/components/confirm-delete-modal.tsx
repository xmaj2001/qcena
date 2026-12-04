import { ActivityIndicator, Modal, Pressable, Text, View } from "react-native";

import { AppIcon } from "@/shared/components/app-icon";

type ConfirmDeleteModalProps = {
  visible: boolean;
  title: string;
  itemLabel: string;
  description?: string;
  isDeleting: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDeleteModal({
  visible,
  title,
  itemLabel,
  description,
  isDeleting,
  error,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={isDeleting ? undefined : onCancel}
    >
      <View className="flex-1 items-center justify-center bg-black/50 px-5">
        <View className="w-full max-w-md rounded-3xl border border-qcena-border bg-white p-5 shadow-xl dark:border-qcena-border-dark dark:bg-surface-dark-card">
          <View className="flex-row items-center gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-950">
              <AppIcon name="trash" size={20} color="#DC2626" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-qcena-foreground dark:text-qcena-foreground-dark">
                {title}
              </Text>
              <Text
                numberOfLines={1}
                className="text-xs font-medium text-qcena-muted dark:text-qcena-muted-dark"
              >
                {itemLabel}
              </Text>
            </View>
          </View>

          <Text className="mt-3 text-xs leading-5 text-qcena-muted dark:text-qcena-muted-dark">
            {description ??
              "Esta ação remove o registo permanentemente na base de dados."}
          </Text>

          {error && (
            <View className="mt-3 rounded-xl border border-red-300 bg-red-50 px-3 py-2 dark:border-red-800/70 dark:bg-red-950/60">
              <Text className="text-xs text-red-700 dark:text-red-300">
                {error}
              </Text>
            </View>
          )}

          <View className="mt-5 flex-row items-center justify-end gap-2.5">
            <Pressable
              onPress={onCancel}
              disabled={isDeleting}
              className="rounded-2xl border border-qcena-border px-4 py-2.5 active:opacity-75 dark:border-qcena-border-dark"
            >
              <Text className="text-xs font-semibold text-qcena-foreground dark:text-qcena-foreground-dark">
                Cancelar
              </Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              disabled={isDeleting}
              className="flex-row items-center gap-2 rounded-2xl bg-red-600 px-4 py-2.5 active:opacity-85"
            >
              {isDeleting && <ActivityIndicator size="small" color="#FFFFFF" />}
              <Text className="text-xs font-bold text-white">
                {isDeleting ? "A apagar..." : "Apagar"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
