import { FundraiserEditor } from "@/components/fundraiser-editor";
export const metadata = { title: "Fundraiser editor" };
export default function Page() {
  return (
    <div className="reading-column">
      <FundraiserEditor />
    </div>
  );
}
