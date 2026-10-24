import { Image, Text, View } from "react-native";
import type { Fundraiser } from "../../../../packages/giving/model";
import { storyVerification } from "../../../../packages/giving/stories";
import { apiOrigin } from "../api";
import { type } from "./type";
/** No unlicensed portrait or implied beneficiary. Unapproved stories use a typographic location marker. */
export function GiveArt({ campaign }: { campaign: Fundraiser }) {
  const approved = storyVerification(campaign, campaign.storyReview).verified;
  if (
    approved &&
    campaign.coverImage &&
    campaign.imageLicence &&
    apiOrigin?.startsWith("https://")
  )
    return (
      <View>
        <Image
          source={{
            uri: `${apiOrigin.replace(/\/$/, "")}${campaign.coverImage}`,
          }}
          accessibilityLabel={campaign.title}
          style={{ height: 220, width: "100%", borderRadius: 28 }}
        />
        <Text style={type.citation}>{campaign.imageLicence}</Text>
      </View>
    );
  return (
    <View
      style={{
        backgroundColor: "#0F4D3C",
        borderRadius: 28,
        minHeight: 190,
        padding: 26,
        overflow: "hidden",
        justifyContent: "flex-end",
      }}
    >
      <View
        accessible={false}
        style={{
          position: "absolute",
          width: 210,
          height: 210,
          borderRadius: 105,
          borderWidth: 1,
          borderColor: "#C9A96B50",
          right: -35,
          top: -70,
        }}
      />
      <View
        accessible={false}
        style={{
          position: "absolute",
          width: 150,
          height: 150,
          borderRadius: 75,
          borderWidth: 1,
          borderColor: "#C9A96B70",
          right: -5,
          top: -40,
        }}
      />
      <Text style={[type.metadata, { color: "#C9A96B", marginBottom: 14 }]}>
        A PLACE. PEOPLE. POSSIBILITY.
      </Text>
      <Text style={[type.journey, { color: "#F7F3E9" }]}>
        {campaign.location}
      </Text>
      <Text style={[type.citation, { color: "#F7F3E9", marginTop: 12 }]}>
        Location marker · no beneficiary photograph
      </Text>
    </View>
  );
}
