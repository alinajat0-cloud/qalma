import { Image, Text, View } from "react-native";
import type { GlossaryTerm } from "../../../../packages/learning/glossary";
import { type } from "./type";
import { Body, Kicker, styles } from "./ui";
export function WordMap({ term }: { term: GlossaryTerm }) {
  return (
    <View>
      <View
        style={{
          borderTopLeftRadius: 80,
          borderTopRightRadius: 80,
          borderBottomLeftRadius: 22,
          borderBottomRightRadius: 22,
          backgroundColor: "#0F4D3C",
          padding: 24,
          marginVertical: 18,
        }}
      >
        <Text style={[type.arabic, { color: "#F7F3E9" }]}>{term.arabic}</Text>
        <Text style={[type.concept, { textAlign: "center", color: "#C9A96B" }]}>
          {term.transliteration}
        </Text>
      </View>
      <View
        style={{ borderLeftWidth: 2, borderColor: "#C9A96B", paddingLeft: 20 }}
      >
        <Kicker>THE WORD</Kicker>
        <Text style={styles.heading}>{term.title}</Text>
        <Kicker>LANGUAGE</Kicker>
        <Body>{term.literal}</Body>
        <Kicker>THE IDEA</Kicker>
        <Body>{term.meaning}</Body>
      </View>
    </View>
  );
}
export function ManuscriptFocus() {
  return (
    <View>
      <Kicker>KNOWLEDGE IN MATERIAL FORM</Kicker>
      <Text style={styles.heading}>A page carried forward</Text>
      <Image
        source={require("../../assets/world/hadith-manuscript.jpg")}
        accessibilityLabel="Illuminated Arabic and Persian hadith manuscript"
        resizeMode="contain"
        style={{
          width: "100%",
          height: 280,
          backgroundColor: "#0F4D3C",
          borderRadius: 20,
        }}
      />
      <Body>
        A manuscript copied by Shah Mahmud Nishapuri in 1528, with Persian
        translations by Jami. This later object shows book culture; it does not
        establish the reliability of a report.
      </Body>
      <Text style={styles.note}>
        The Metropolitan Museum of Art · object 756811 · public domain / CC0.
        Binding circa 1575–1600.
      </Text>
    </View>
  );
}
