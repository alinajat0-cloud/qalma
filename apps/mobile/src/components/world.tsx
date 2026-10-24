import { Image, Text, View } from "react-native";
import { type } from "./type";
const artwork = {
  foundations: {
    image: require("../../assets/world/quran-folio.jpg"),
    label: "A page, a beginning",
    credit: "Qur’an folio · The Met · CC0",
    alt: "Early manuscript folio, shown as material culture",
  },
  hadith: {
    image: require("../../assets/world/hadith-manuscript.jpg"),
    label: "Follow the thread",
    credit: "Later hadith manuscript · The Met · CC0",
    alt: "Illuminated manuscript page, a later example of book culture",
  },
  schools: {
    image: require("../../assets/world/astrolabe.jpg"),
    label: "Ways of understanding",
    credit: "17th-century astrolabe · The Met · CC0",
    alt: "Brass astrolabe used as a visual landmark, not evidence for legal reasoning",
  },
  character: {
    image: require("../../assets/world/nasrid-textile.jpg"),
    label: "Ideas woven into life",
    credit: "Nasrid textile · The Met · CC0",
    alt: "Patterned historic textile, shown as a visual landmark",
  },
};
export function WorldLandmark({
  journey,
  compact = false,
}: {
  journey: string;
  compact?: boolean;
}) {
  const art = artwork[journey as keyof typeof artwork] ?? artwork.foundations;
  return (
    <View style={{ marginVertical: 16 }}>
      <View
        style={{
          backgroundColor: "#0F4D3C",
          borderTopLeftRadius: 90,
          borderTopRightRadius: 90,
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "#C9A96B60",
        }}
      >
        <Image
          source={art.image}
          accessibilityLabel={art.alt}
          resizeMode="cover"
          style={{ height: compact ? 110 : 180, width: "100%", opacity: 0.84 }}
        />
        <View style={{ padding: 20 }}>
          <Text style={[type.concept, { color: "#F7F3E9" }]}>{art.label}</Text>
        </View>
      </View>
      <Text style={[type.citation, { color: "#0F4D3C", marginTop: 8 }]}>
        {art.credit}
      </Text>
    </View>
  );
}
