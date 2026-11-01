import { Text, View } from "react-native";
/** Native UI geometry only; not a replacement drawing of approved art or the logo. */
export function NativeFallback({
  kind,
  label,
}: {
  kind: string;
  label: string;
}) {
  const gateway = kind.includes("gateway");
  return (
    <View
      style={{
        alignItems: "center",
        width: "100%",
        justifyContent: "center",
        padding: 16,
        backgroundColor: "#0F4D3C0C",
        borderRadius: 24,
        minHeight: 70,
      }}
    >
      {gateway && (
        <View
          accessible={false}
          style={{
            width: 52,
            height: 62,
            borderWidth: 3,
            borderColor: "#0F4D3C",
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            borderBottomWidth: 0,
          }}
        />
      )}
      {!!label && (
        <Text
          style={{
            color: "#0F4D3C",
            maxWidth: "100%",
            flexShrink: 1,
            fontSize: 17,
            textAlign: "center",
            marginTop: 8,
          }}
        >
          {label}
        </Text>
      )}
    </View>
  );
}
